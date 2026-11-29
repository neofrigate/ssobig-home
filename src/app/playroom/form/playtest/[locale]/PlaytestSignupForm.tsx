"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { PlaytestLocale } from "../locales";

import {
  type FormState,
  type LocaleOption,
  type SubmitState,
  type CountryOption,
  type PlaytestTemplateOption,
  type StoryOptionSourceItem,
} from "./_lib/playtestTypes";
import {
  normalizeTitle,
  getLocalizedTemplateTitle,
  PLAYTEST_TEMPLATE_META_BY_TITLE,
} from "./_lib/playtestTemplates";
import { getLanguagePromptCopy, content } from "./_lib/playtestCopy";
import {
  INITIAL_FORM,
  COUNTRY_CODES,
  toggleOption,
  isValidEmail,
} from "./_lib/playtestForm";
import {
  FieldLabel,
  TextInput,
  SelectInput,
  ChoiceChip,
  TemplateCardButton,
  Section,
} from "./_components/PlaytestFormFields";

export default function PlaytestSignupForm({
  locale,
}: {
  locale: PlaytestLocale;
}) {
  const router = useRouter();
  const copy = content[locale];
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [submitState, setSubmitState] = useState<SubmitState>({ status: "idle" });
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [showLanguagePrompt, setShowLanguagePrompt] = useState(false);
  const [pendingLocale, setPendingLocale] = useState<PlaytestLocale | null>(null);
  const [storySourceItems, setStorySourceItems] = useState<StoryOptionSourceItem[]>([]);
  const [storyOptionsError, setStoryOptionsError] = useState("");
  const localeOptions: LocaleOption[] = [
    { value: "ko", label: "한국어" },
    { value: "en", label: "English" },
    { value: "ja", label: "日本語" },
    { value: "zh", label: "中文" },
  ];
  const languagePromptCopy = pendingLocale
    ? getLanguagePromptCopy(locale, pendingLocale)
    : null;

  const playtestOptions = useMemo<PlaytestTemplateOption[]>(
    () => {
      const seenSlugs = new Set<string>();

      return storySourceItems.flatMap((item) => {
        const meta = PLAYTEST_TEMPLATE_META_BY_TITLE.get(
          normalizeTitle(item.sourceTitle)
        );
        const fallbackTemplateId = item.templateIds.find(Boolean) ?? "";
        const slug =
          meta?.slug || normalizeTitle(item.sourceTitle).toLowerCase() || item.sourceTitle;

        if (seenSlugs.has(slug)) {
          return [];
        }
        seenSlugs.add(slug);

        return [{
          slug,
          templateId: {
            ko: meta?.templateId.ko ?? fallbackTemplateId,
            en: meta?.templateId.en ?? fallbackTemplateId,
            ja:
              meta?.templateId.ja ??
              meta?.templateId.en ??
              fallbackTemplateId,
            zh:
              meta?.templateId.zh ??
              meta?.templateId.en ??
              fallbackTemplateId,
          },
          titleKo: meta?.titleKo ?? item.sourceTitle,
          titleEn: meta?.titleEn ?? item.sourceTitle,
          titleJa: meta?.titleJa ?? meta?.titleEn ?? item.sourceTitle,
          titleZh: meta?.titleZh ?? meta?.titleEn ?? item.sourceTitle,
          sourceTitle: item.sourceTitle,
          playersLabel: item.playersLabel,
          rating: item.rating,
          imageUrl: item.imageUrl,
          detailUrl: {
            ko: `https://tool.ssobig.com/templates/${meta?.templateId.ko ?? fallbackTemplateId}`,
            en: `https://tool.ssobig.com/templates/${meta?.templateId.en ?? fallbackTemplateId}`,
            ja: `https://tool.ssobig.com/templates/${meta?.templateId.ja ?? meta?.templateId.en ?? fallbackTemplateId}`,
            zh: `https://tool.ssobig.com/templates/${meta?.templateId.zh ?? meta?.templateId.en ?? fallbackTemplateId}`,
          },
        }];
      });
    },
    [storySourceItems]
  );

  const selectedTemplate = useMemo(
    () =>
      playtestOptions.find(
        (option) => option.templateId[locale] === form.selectedTemplateId
      ) ?? null,
    [form.selectedTemplateId, locale, playtestOptions]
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
      })
    );
  }, [locale]);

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
          error instanceof Error ? error.message : copy.storyOptionsError
        );
      }
    }

    loadStoryOptions();

    return () => {
      cancelled = true;
    };
  }, [copy.storyOptionsError]);

  useEffect(() => {
    if (!playtestOptions.length) return;

    setForm((current) => {
      const hasValidSelection = playtestOptions.some(
        (option) => option.templateId[locale] === current.selectedTemplateId
      );
      if (hasValidSelection) return current;
      return {
        ...current,
        selectedTemplateId: playtestOptions[0].templateId[locale],
      };
    });
  }, [locale, playtestOptions]);

  const requiresSourceOther = form.source.includes("Other") || form.source.includes("기타");
  const requiresMotivationOther =
    form.motivation.includes("Other") || form.motivation.includes("기타");

  const validationError = useMemo(() => {
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.country.trim() ||
      !form.selectedTemplateId ||
      !form.experience ||
      form.source.length === 0
    ) {
      return copy.validation.required;
    }
    if (!isValidEmail(form.email)) return copy.validation.email;
    if (requiresSourceOther && !form.sourceOther.trim()) {
      return copy.validation.sourceOther;
    }
    if (requiresMotivationOther && !form.motivationOther.trim()) {
      return copy.validation.motivationOther;
    }
    if (!form.consent) return copy.validation.consent;
    return "";
  }, [copy, form, requiresMotivationOther, requiresSourceOther]);

  const canSubmit = !validationError && submitState.status !== "submitting";

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) {
      setSubmitState({ status: "error", message: validationError });
      return;
    }

    setSubmitState({ status: "submitting" });

    try {
      const motivation = [
        ...form.motivation.filter((value) => value !== "Other" && value !== "기타"),
        form.motivationOther.trim(),
      ]
        .filter(Boolean)
        .join(", ");

      const response = await fetch("/api/playroom/playtest/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          locale,
          ...form,
          groupSize: selectedTemplate?.playersLabel ?? "",
          motivation,
          pageUrl: window.location.href,
          submittedAt: new Date().toISOString(),
          selectedTemplateId: selectedTemplate?.templateId[locale] ?? "",
          selectedTemplateTitle:
            locale === "ko"
              ? selectedTemplate?.sourceTitle ?? selectedTemplate?.titleKo ?? ""
              : getLocalizedTemplateTitle(
                  selectedTemplate ?? {
                    titleKo: "",
                    titleEn: "",
                    titleJa: "",
                    titleZh: "",
                  },
                  locale
                ),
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
        message: error instanceof Error ? error.message : copy.validation.generic,
      });
    }
  };

  if (submitState.status === "success") {
    return (
      <div className="min-h-screen bg-[#050505] px-5 py-16 text-white md:py-24">
        <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center">
          <div className="w-full rounded-[32px] border border-[#FF7A59]/20 bg-[#120C0A] p-8 shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#FFB38A]">
              Playtest Signup
            </p>
            <h1 className="mt-4 break-keep text-3xl font-semibold text-white md:text-5xl">
              {copy.successTitle}
            </h1>
            <p className="mt-4 break-keep text-base leading-7 text-white/72">
              {copy.successBody}
            </p>
            {submitState.dryRun ? (
              <p className="mt-5 rounded-2xl border border-[#FF7A59]/25 bg-black/30 px-4 py-3 text-sm leading-6 text-[#FFD3C4]">
                {copy.dryRunNote}
              </p>
            ) : null}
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
          <div className="mb-4 flex items-center justify-between gap-4 md:mb-5">
            <p className="text-lg font-semibold tracking-[0.28em] text-[#FFB38A] md:text-xl">
              {copy.eyebrow}
            </p>
            <select
              aria-label="Language"
              value={locale}
              onChange={(event) => {
                const nextLocale = event.target.value as PlaytestLocale;
                if (nextLocale === locale) return;
                setPendingLocale(nextLocale);
                setShowLanguagePrompt(true);
              }}
              className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm font-medium text-white/72 outline-none transition hover:border-white/25 hover:text-white md:rounded-xl md:px-4"
            >
              {localeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <h1 className="mt-4 break-keep text-3xl font-semibold tracking-tight text-white md:text-5xl">
            {copy.title}
          </h1>
          <p className="mt-4 break-keep text-base leading-7 text-white/72 md:text-lg">
            {copy.intro}
          </p>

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
              <div>
                <FieldLabel>{copy.labels.name}</FieldLabel>
                <TextInput
                  value={form.name}
                  onChange={(value) => update("name", value)}
                  placeholder={copy.placeholders.name}
                  autoComplete="name"
                />
              </div>
              <div>
                <FieldLabel>{copy.labels.email}</FieldLabel>
                <TextInput
                  value={form.email}
                  onChange={(value) => update("email", value)}
                  placeholder={copy.placeholders.email}
                  type="email"
                  autoComplete="email"
                />
              </div>
              <div>
                <FieldLabel>{copy.labels.country}</FieldLabel>
                <SelectInput
                  value={form.country}
                  onChange={(value) => update("country", value)}
                  placeholder={copy.placeholders.country}
                >
                  {countryOptions.map((option) => (
                    <option key={option.code} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </SelectInput>
              </div>
            </div>
          </Section>

          <Section {...copy.sections.group}>
            {storyOptionsError ? (
              <div className="rounded-lg border border-[#FF7A59]/20 bg-[#120C0A] px-3 py-2.5 text-sm text-[#FFD3C4] md:rounded-xl md:px-4 md:py-3">
                {storyOptionsError}
              </div>
          ) : playtestOptions.length === 0 ? (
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
                {playtestOptions.map((option) => (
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

          <Section {...copy.sections.source}>
            <div className="flex flex-wrap gap-3">
              {copy.sourceOptions.map((option) => (
                <ChoiceChip
                  key={option}
                  label={option}
                  selected={form.source.includes(option)}
                  onClick={() => update("source", toggleOption(form.source, option))}
                />
              ))}
            </div>
            {requiresSourceOther ? (
              <div className="mt-4">
                <FieldLabel>{copy.labels.sourceOther}</FieldLabel>
                <TextInput
                  value={form.sourceOther}
                  onChange={(value) => update("sourceOther", value)}
                  placeholder={copy.placeholders.sourceOther}
                />
              </div>
            ) : null}
          </Section>

          <Section {...copy.sections.motivation}>
            <div className="flex flex-wrap gap-3">
              {copy.motivationOptions.map((option) => (
                <ChoiceChip
                  key={option}
                  label={option}
                  selected={form.motivation.includes(option)}
                  onClick={() =>
                    update("motivation", toggleOption(form.motivation, option))
                  }
                />
              ))}
            </div>
            {requiresMotivationOther ? (
              <div className="mt-4">
                <FieldLabel>{copy.labels.motivationOther}</FieldLabel>
                <TextInput
                  value={form.motivationOther}
                  onChange={(value) => update("motivationOther", value)}
                  placeholder={copy.placeholders.motivationOther}
                />
              </div>
            ) : null}
          </Section>

          <label className="mt-6 flex gap-3 rounded-lg border border-white/10 bg-black/30 p-3 text-sm leading-6 text-white/72 md:mt-7 md:rounded-xl md:p-4">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(event) => update("consent", event.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[#FF7A59]"
            />
            <span>{copy.labels.consent}</span>
          </label>

          {submitState.status === "error" ? (
            <div className="mt-4 rounded-lg border border-[#FF7A59]/25 bg-[#120C0A] px-3 py-2.5 text-sm text-[#FFD3C4] md:rounded-xl md:px-4 md:py-3">
              {submitState.message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-4 flex min-h-12 w-full items-center justify-center rounded-lg bg-[#FF7A59] px-5 text-base font-semibold text-[#050505] transition hover:brightness-105 disabled:cursor-not-allowed disabled:bg-[#7F4A3A] disabled:text-white/55 md:min-h-14 md:rounded-xl md:px-6"
          >
            {submitState.status === "submitting"
              ? copy.labels.submitting
              : copy.labels.submit}
          </button>
        </form>
      </div>

      {showLanguagePrompt ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-5">
          <div className="w-full max-w-md rounded-[28px] border border-white/12 bg-[#111111] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
            <h2 className="break-keep text-xl font-semibold text-white">
              {languagePromptCopy?.title ?? copy.languageSwitch.title}
            </h2>
            <p className="mt-3 break-keep text-sm leading-6 text-white/65">
              {languagePromptCopy?.body ?? copy.languageSwitch.body}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setShowLanguagePrompt(false);
                  setPendingLocale(null);
                }}
                className="min-h-12 rounded-2xl border border-white/12 px-4 text-sm font-semibold text-white/75 transition hover:border-white/25 hover:text-white"
              >
                {languagePromptCopy?.cancel ?? copy.languageSwitch.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!pendingLocale) return;
                  router.push(`/playroom/form/playtest/${pendingLocale}`);
                }}
                className="min-h-12 rounded-2xl bg-[#FF7A59] px-4 text-sm font-semibold text-[#050505] transition hover:brightness-105"
              >
                {languagePromptCopy?.confirm ?? copy.languageSwitch.confirm}
              </button>
            </div>
          </div>
        </div>
      ) : null}

    </div>
  );
}
