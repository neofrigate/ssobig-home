"use client";

import { useEffect, useMemo, useState } from "react";
import type { PlaytestLocale } from "../../playtest/locales";

import {
  type FormState,
  type Attribution,
  type StoryOptionSourceItem,
  type CountryOption,
  type MarketingTemplateOption,
} from "./_lib/marketingTypes";
import {
  normalizeTitle,
  getLocalizedTemplateTitle,
  MARKETING_TEMPLATE_META_BY_TITLE,
  selectedTemplateOption,
} from "./_lib/marketingTemplates";
import { COPY } from "./_lib/marketingCopy";
import {
  PUBLIC_INFLUENCER_API,
  INITIAL_FORM,
  DEFAULT_ATTRIBUTION,
  COUNTRY_CODES,
  isValidEmail,
  fieldClass,
} from "./_lib/marketingForm";
import {
  ChoiceChip,
  TemplateCardButton,
  Section,
} from "./_components/MarketingFormFields";

export default function MarketingSignupForm({
  locale,
}: {
  locale: PlaytestLocale;
}) {
  const copy = COPY[locale];
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [attribution, setAttribution] =
    useState<Attribution>(DEFAULT_ATTRIBUTION);
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [storySourceItems, setStorySourceItems] = useState<
    StoryOptionSourceItem[]
  >([]);
  const [storyOptionsError, setStoryOptionsError] = useState("");
  const [submitState, setSubmitState] = useState<
    | { status: "idle" }
    | { status: "submitting" }
    | { status: "success"; dryRun?: boolean }
    | { status: "error"; message: string }
  >({ status: "idle" });

  const marketingOptions = useMemo<MarketingTemplateOption[]>(() => {
    const seenSlugs = new Set<string>();

    return storySourceItems.flatMap((item) => {
      const meta = MARKETING_TEMPLATE_META_BY_TITLE.get(
        normalizeTitle(item.sourceTitle),
      );
      const fallbackTemplateId = item.templateIds.find(Boolean) ?? "";
      const slug =
        meta?.slug ||
        normalizeTitle(item.sourceTitle).toLowerCase() ||
        item.sourceTitle;

      if (seenSlugs.has(slug)) {
        return [];
      }
      seenSlugs.add(slug);

      return [
        {
          slug,
          templateId: {
            ko: meta?.templateId.ko ?? fallbackTemplateId,
            en: meta?.templateId.en ?? fallbackTemplateId,
            ja:
              meta?.templateId.ja ?? meta?.templateId.en ?? fallbackTemplateId,
            zh:
              meta?.templateId.zh ?? meta?.templateId.en ?? fallbackTemplateId,
          },
          titleKo: meta?.titleKo ?? item.sourceTitle,
          titleEn: meta?.titleEn ?? item.sourceTitle,
          titleJa: meta?.titleJa ?? meta?.titleEn ?? item.sourceTitle,
          titleZh: meta?.titleZh ?? meta?.titleEn ?? item.sourceTitle,
          sourceTitle: item.sourceTitle,
          playersLabel: item.playersLabel,
          rating: item.rating,
          imageUrl: item.imageUrl,
        },
      ];
    });
  }, [storySourceItems]);

  const product = useMemo(
    () => selectedTemplateOption(marketingOptions, locale, form.selectedTemplateId),
    [form.selectedTemplateId, locale, marketingOptions],
  );

  useEffect(() => {
    const displayLocale =
      locale === "ko" ? "ko" : locale === "ja" ? "ja" : locale === "zh" ? "zh-CN" : "en";
    const displayNames = new Intl.DisplayNames([displayLocale], {
      type: "region",
    });
    const englishNames = new Intl.DisplayNames(["en"], {
      type: "region",
    });

    setCountryOptions(
      COUNTRY_CODES.map((code) => ({
        code,
        label: displayNames.of(code) ?? code,
        value: englishNames.of(code) ?? code,
      })).sort((a, b) => {
        if (a.code === "KR") return -1;
        if (b.code === "KR") return 1;
        return a.label.localeCompare(b.label, displayLocale);
      }),
    );
  }, [locale]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const influencerSlug = params.get("influencer") || params.get("i") || "";
    const sourceType =
      params.get("sourceType") === "influencer"
        ? "influencer"
        : "overseas_beta";
    const nextAttribution: Attribution = {
      sourceType,
      campaignSlug:
        params.get("campaign") || params.get("campaignSlug") || "marketing-direct",
      sourcePlatform:
        params.get("platform") || params.get("sourcePlatform") || "direct",
      influencerId: params.get("influencerId") || "",
      influencerSlug,
      displayName: params.get("name") || "",
      couponCampaignId: params.get("couponCampaignId") || "marketing_direct",
      customMessage: "",
    };
    setAttribution(nextAttribution);

    if (!influencerSlug) return;
    fetch(`${PUBLIC_INFLUENCER_API}/${encodeURIComponent(influencerSlug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const item = data?.item;
        if (!item) return;
        setAttribution({
          sourceType:
            item.source_type === "influencer" ? "influencer" : "overseas_beta",
          campaignSlug: item.campaign_slug || nextAttribution.campaignSlug,
          sourcePlatform: item.platform || nextAttribution.sourcePlatform,
          influencerId: String(item.id || ""),
          influencerSlug: item.slug || influencerSlug,
          displayName: item.display_name || nextAttribution.displayName,
          couponCampaignId:
            item.coupon_campaign_id || nextAttribution.couponCampaignId,
          customMessage: item.custom_message || "",
        });
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadStoryOptions() {
      try {
        setStoryOptionsError("");
        const response = await fetch("/api/playroom/playtest/story-options", {
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => null)) as
          | { items?: StoryOptionSourceItem[]; error?: string }
          | null;

        if (!response.ok || !payload?.items) {
          throw new Error(payload?.error || copy.storyOptionsError);
        }

        if (cancelled) return;
        setStorySourceItems(payload.items);
      } catch (error) {
        if (cancelled) return;
        setStorySourceItems([]);
        setStoryOptionsError(
          error instanceof Error ? error.message : copy.storyOptionsError,
        );
      }
    }

    loadStoryOptions();

    return () => {
      cancelled = true;
    };
  }, [copy.storyOptionsError]);

  useEffect(() => {
    if (!marketingOptions.length) return;

    setForm((current) => {
      const hasValidSelection = marketingOptions.some(
        (option) => option.templateId[locale] === current.selectedTemplateId,
      );
      if (hasValidSelection) return current;

      return {
        ...current,
        selectedTemplateId: marketingOptions[0].templateId[locale],
      };
    });
  }, [locale, marketingOptions]);

  const validationError = useMemo(() => {
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      (locale === "ko" && !form.phone.trim()) ||
      !form.country.trim() ||
      !form.experience ||
      !form.selectedTemplateId
    ) {
      return copy.validation.required;
    }
    if (!isValidEmail(form.email)) return copy.validation.email;
    if (!form.consent) return copy.validation.consent;
    return "";
  }, [copy, form, locale]);

  const canSubmit = !validationError && submitState.status !== "submitting";

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || !product) {
      setSubmitState({
        status: "error",
        message: validationError || copy.validation.generic,
      });
      return;
    }

    setSubmitState({ status: "submitting" });
    try {
      const sourceLabel =
        attribution.displayName ||
        attribution.influencerSlug ||
        attribution.sourcePlatform;
      const response = await fetch("/api/playroom/playtest/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale,
          name: form.name,
          email: form.email,
          phone: form.phone,
          country: form.country,
          groupSize: product.playersLabel,
          experience: form.experience,
          source: [sourceLabel],
          sourceOther: attribution.campaignSlug,
          motivation: form.motivation,
          consent: form.consent,
          pageUrl: window.location.href,
          submittedAt: new Date().toISOString(),
          sourceType: attribution.sourceType,
          campaignSlug: attribution.campaignSlug,
          sourcePlatform: attribution.sourcePlatform,
          influencerId: attribution.influencerId,
          influencerSlug: attribution.influencerSlug,
          selectedTemplateId: product.templateId[locale],
          selectedTemplateTitle: getLocalizedTemplateTitle(product, locale),
          requestedCouponStatus: "pending",
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { success?: boolean; dryRun?: boolean; error?: string }
        | null;
      if (!response.ok || !payload?.success) {
        throw new Error(payload?.error || copy.validation.generic);
      }
      setSubmitState({ status: "success", dryRun: payload.dryRun });
    } catch (error) {
      setSubmitState({
        status: "error",
        message:
          error instanceof Error ? error.message : copy.validation.generic,
      });
    }
  };

  if (submitState.status === "success") {
    return (
      <div className="min-h-screen bg-[#050505] px-5 py-16 text-white md:py-24">
        <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center">
          <div className="w-full rounded-[32px] border border-[#FF7A59]/20 bg-[#120C0A] p-8 shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
            <p className="text-xs font-semibold tracking-[0.24em] text-[#FFB38A]">
              ssobig
            </p>
            <h1 className="mt-4 break-keep text-3xl font-semibold text-white md:text-5xl">
              {copy.successTitle}
            </h1>
            <p className="mt-4 break-keep text-base leading-7 text-white/72">
              {copy.successBody}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050505] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8%] top-0 h-[420px] w-[420px] rounded-full bg-[#FF7A59]/12 blur-3xl" />
        <div className="absolute bottom-[-120px] right-[-10%] h-[360px] w-[360px] rounded-full bg-[#FFD15C]/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-3xl px-4 py-10 md:px-5 md:py-20">
        <header className="mb-2 border-b border-white/10 pb-7 md:pb-10">
          <p className="text-lg font-semibold tracking-[0.28em] text-[#FFB38A] md:text-xl">
            {copy.eyebrow}
          </p>
          <h1 className="mt-4 break-keep text-3xl font-semibold tracking-tight text-white md:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 break-keep text-base leading-7 text-white/72 md:text-lg">
            {attribution.customMessage || copy.intro}
          </p>

          {attribution.displayName ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#FF7A59]/25 bg-[#FF7A59]/10 px-3 py-1 text-xs font-semibold text-[#FFD3C4]">
                {attribution.displayName}
              </span>
            </div>
          ) : null}

          <div className="mt-7 border-t border-white/10 pt-4 md:mt-8 md:pt-5">
            <p className="text-sm font-semibold text-white">
              {copy.howItWorks.title}
            </p>
            <ol className="mt-3 text-sm leading-6 text-white/65">
              {copy.howItWorks.items.map((item, index) => (
                <li
                  key={item}
                  className="flex gap-3 border-t border-white/8 py-3 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-[#FFB38A]">
                    {index + 1}
                  </span>
                  <span className="break-keep">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </header>

        <form onSubmit={handleSubmit}>
          <Section {...copy.sections.profile}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-medium text-white/80">
                {copy.labels.name}
                <input
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  className={fieldClass()}
                  autoComplete="name"
                />
              </label>
              <label className="text-sm font-medium text-white/80">
                {copy.labels.email}
                <input
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  className={fieldClass()}
                  type="email"
                  autoComplete="email"
                />
              </label>
              {locale === "ko" ? (
                <label className="text-sm font-medium text-white/80">
                  {copy.labels.phone}
                  <input
                    value={form.phone}
                    onChange={(event) => update("phone", event.target.value)}
                    className={fieldClass()}
                    type="tel"
                    autoComplete="tel"
                    placeholder="010-0000-0000"
                  />
                </label>
              ) : null}
              <label className="text-sm font-medium text-white/80">
                {copy.labels.country}
                <select
                  value={form.country}
                  onChange={(event) => update("country", event.target.value)}
                  className={fieldClass()}
                >
                  <option value="" disabled>
                    {copy.labels.country}
                  </option>
                  {countryOptions.map((option) => (
                    <option key={option.code} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </Section>

          <Section {...copy.sections.experience}>
            <div className="flex flex-wrap gap-3">
              {copy.experienceOptions.map((option) => (
                <ChoiceChip
                  key={option}
                  label={option}
                  selected={form.experience === option}
                  onClick={() => update("experience", option)}
                />
              ))}
            </div>
          </Section>

          <Section {...copy.sections.product}>
            {storyOptionsError ? (
              <div className="rounded-lg border border-[#FF7A59]/20 bg-[#120C0A] px-3 py-2.5 text-sm text-[#FFD3C4] md:rounded-xl md:px-4 md:py-3">
                {storyOptionsError}
              </div>
            ) : marketingOptions.length === 0 ? (
              <div className="rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white/65 md:rounded-xl md:px-4 md:py-3">
                {copy.storyOptionsLoading}
              </div>
            ) : (
              <div>
                <a
                  href="https://www.ssobig.com/playroom"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-3 inline-flex text-sm font-medium text-white/62 underline underline-offset-4 transition hover:text-white md:mb-4"
                >
                  {copy.storyInfoLinkLabel}
                </a>
                <div className="grid grid-cols-4 gap-2 md:gap-3">
                  {marketingOptions.map((option) => (
                    <TemplateCardButton
                      key={option.slug}
                      locale={locale}
                      option={option}
                      ratingLabel={copy.labels.rating}
                      selected={form.selectedTemplateId === option.templateId[locale]}
                      onClick={() =>
                        update("selectedTemplateId", option.templateId[locale])
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </Section>

          <Section {...copy.sections.note}>
            <label className="text-sm font-medium text-white/80">
              {copy.labels.note}
              <textarea
                value={form.motivation}
                onChange={(event) => update("motivation", event.target.value)}
                placeholder={copy.fields.note}
                className="mt-2 min-h-28 w-full rounded-lg border border-white/12 bg-black/30 px-3 py-3 text-sm text-white outline-none transition placeholder:text-white/45 focus:border-[#FF7A59] md:rounded-xl md:px-4"
              />
            </label>
          </Section>

          <div className="pt-6 md:pt-8">
            <label className="flex gap-3 rounded-xl border border-white/10 bg-black/30 p-4 text-sm leading-6 text-white/72">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(event) => update("consent", event.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#FF7A59]"
              />
              <span>{copy.labels.consent}</span>
            </label>

            {submitState.status === "error" ? (
              <div className="mt-4 rounded-xl border border-[#FF7A59]/25 bg-[#120C0A] px-4 py-3 text-sm text-[#FFD3C4]">
                {submitState.message}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={!canSubmit}
              className="mt-4 flex min-h-14 w-full items-center justify-center rounded-xl bg-[#FF7A59] px-6 text-base font-semibold text-[#050505] transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-[#7F4A3A] disabled:text-white/55"
            >
              {submitState.status === "submitting"
                ? copy.labels.submitting
                : copy.labels.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
