"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { ReviewLanguage } from "./reviewLanguage";

import {
  type EnvName,
  type ReviewContext,
  type RewardResult,
  type FormState,
  type LoadState,
  type SubmitState,
} from "./_lib/reviewTypes";
import {
  INITIAL_FORM,
  SATISFACTION_VALUES,
  PLAY_EXPERIENCE_VALUES,
  INFLOW_VALUES,
  RECOMMENDATION_TARGET_VALUES,
  CHARM_POINT_OTHER_VALUE,
  CHARM_POINT_VALUES,
  SEQUEL_VALUES,
  PREVIEW_GAME_ID,
  PREVIEW_PLAYER_ID,
  localPreviewContext,
  formFromExistingReview,
} from "./_lib/reviewFormState";
import {
  REVIEW_COPY,
  buildChoiceOptions,
  rewardMessage,
  contextErrorMessage,
  submitErrorMessage,
} from "./_lib/reviewCopy";
import {
  resolveReviewAssetUrl,
  buildReviewThemeStyle,
  buildReviewBackgroundStyle,
} from "./_lib/reviewTheme";
import {
  ReviewGameLogo,
  ChoiceGroup,
  TextAreaField,
} from "./_components/ReviewFormFields";

export default function PlayroomReviewForm({
  gameId,
  playerId,
  env,
  language,
}: {
  gameId: string;
  playerId: string;
  env: EnvName;
  language: ReviewLanguage;
}) {
  const copy = REVIEW_COPY[language];
  const satisfactionOptions = useMemo(
    () => buildChoiceOptions(SATISFACTION_VALUES, language),
    [language]
  );
  const playExperienceOptions = useMemo(
    () => buildChoiceOptions(PLAY_EXPERIENCE_VALUES, language),
    [language]
  );
  const inflowOptions = useMemo(
    () => buildChoiceOptions(INFLOW_VALUES, language),
    [language]
  );
  const recommendationTargetOptions = useMemo(
    () => buildChoiceOptions(RECOMMENDATION_TARGET_VALUES, language),
    [language]
  );
  const charmPointOptions = useMemo(
    () => buildChoiceOptions(CHARM_POINT_VALUES, language),
    [language]
  );
  const sequelOptions = useMemo(
    () => buildChoiceOptions(SEQUEL_VALUES, language),
    [language]
  );
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [submitState, setSubmitState] = useState<SubmitState>({ status: "idle" });
  const [submitElapsedMs, setSubmitElapsedMs] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [hasExistingReview, setHasExistingReview] = useState(false);
  const [showRewardOptOutWarning, setShowRewardOptOutWarning] = useState(false);
  const isPreview =
    (gameId === PREVIEW_GAME_ID && playerId === PREVIEW_PLAYER_ID) ||
    (process.env.NODE_ENV === "development" && (!gameId || !playerId));

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (gameId) params.set("gameId", gameId);
    if (playerId) params.set("playerId", playerId);
    params.set("env", env);
    return params.toString();
  }, [env, gameId, playerId]);

  useEffect(() => {
    let cancelled = false;

    async function loadContext() {
      if (isPreview) {
        setLoadState({ status: "ready", context: localPreviewContext(language) });
        setHasExistingReview(false);
        setForm(INITIAL_FORM);
        return;
      }

      if (!gameId || !playerId) {
        setLoadState({
          status: "error",
          message: copy.missingLink,
        });
        return;
      }

      setLoadState({ status: "loading" });
      try {
        const response = await fetch(`/api/playroom/review?${query}`, {
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => null)) as
          | { success?: boolean; data?: ReviewContext; error?: string }
          | null;

        if (cancelled) return;
        if (!response.ok || !payload?.success || !payload.data) {
          setLoadState({
            status: "error",
            message: contextErrorMessage(copy, response.status, payload?.error),
          });
          return;
        }
        const existingReview = payload.data.existingReview || null;
        setHasExistingReview(Boolean(existingReview));
        setForm(formFromExistingReview(existingReview));
        setLoadState({ status: "ready", context: payload.data });
      } catch {
        if (!cancelled) {
          setLoadState({
            status: "error",
            message: copy.contextLoadFailedShort,
          });
        }
      }
    }

    loadContext();
    return () => {
      cancelled = true;
    };
  }, [copy, gameId, isPreview, language, playerId, query]);

  useEffect(() => {
    if (submitState.status !== "submitting") {
      setSubmitElapsedMs(0);
      return;
    }
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      setSubmitElapsedMs(Date.now() - startedAt);
    }, 250);
    return () => window.clearInterval(timer);
  }, [submitState.status]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === "inflowSource" && value !== "기타") {
        next.inflowSourceOther = "";
      }
      if (key === "charmPoint" && value !== CHARM_POINT_OTHER_VALUE) {
        next.charmPointOther = "";
      }
      return next;
    });
    if (submitState.status === "error") setSubmitState({ status: "idle" });
  }

  async function submitReview({
    skipRewardOptOutWarning = false,
  }: { skipRewardOptOutWarning?: boolean } = {}) {
    if (loadState.status === "ready" && loadState.context.player.isBot) {
      setSubmitState({
        status: "error",
        message: copy.botBlockedMessage,
      });
      return;
    }
    if (loadState.status !== "ready" || !form.satisfaction) {
      setSubmitState({
        status: "error",
        message: copy.validationSatisfaction,
      });
      return;
    }
    const hasExistingConsent =
      loadState.context.marketingConsent?.marketingOptedIn === true;
    if (
      !skipRewardOptOutWarning &&
      !hasExistingConsent &&
      !form.newsletterConsentOptIn
    ) {
      setShowRewardOptOutWarning(true);
      return;
    }

    const resolvedCharmPoint =
      form.charmPoint === CHARM_POINT_OTHER_VALUE
        ? form.charmPointOther.trim()
        : form.charmPoint;

    setSubmitState({ status: "submitting" });
    if (isPreview) {
      const previewReward: RewardResult = form.newsletterConsentOptIn
        ? {
            status: "rewarded",
            campaignId: "review_preview-template",
            couponCode: "PREV-IEW1",
            creditCount: 30,
            previousCredit: 10,
            remainCredit: 40,
            delta: 30,
            message: null,
          }
        : {
            status: "skipped",
            campaignId: null,
            couponCode: null,
            creditCount: null,
            previousCredit: null,
            remainCredit: null,
            delta: null,
            message: null,
          };
      window.setTimeout(() => {
        setHasExistingReview(true);
        setSubmitState({
          status: "success",
          reward: previewReward,
        });
      }, 1800);
      return;
    }

    try {
      const response = await fetch("/api/playroom/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gameId,
          playerId,
          env,
          ...form,
          charmPoint: resolvedCharmPoint,
          charmPointChoice: form.charmPoint,
          charmPointOther: form.charmPointOther,
          newsletterConsentOptIn: form.newsletterConsentOptIn,
          marketingConsent: readyContext?.marketingConsent
            ? {
                found: readyContext.marketingConsent.found,
                marketingOptedIn: readyContext.marketingConsent.marketingOptedIn,
                matchedBy: readyContext.marketingConsent.matchedBy,
              }
            : null,
          pageUrl: window.location.href,
        }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { success?: boolean; data?: { reward?: RewardResult | null }; error?: string }
        | null;

      if (!response.ok || !payload?.success) {
        setSubmitState({
          status: "error",
          message: submitErrorMessage(copy, response.status, payload?.error),
        });
        return;
      }
      setHasExistingReview(true);
      setSubmitState({ status: "success", reward: payload.data?.reward || null });
    } catch {
      setSubmitState({
        status: "error",
        message: copy.submitFailedShort,
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitReview();
  }

  const submitProgressIndex = Math.min(
    Math.floor(submitElapsedMs / 1600),
    copy.submitProgress.length - 1
  );
  const readyContext = loadState.status === "ready" ? loadState.context : null;
  const canSubmitReview = Boolean(readyContext && !readyContext.player.isBot);
  const hasExistingMarketingConsent =
    readyContext?.marketingConsent?.marketingOptedIn === true;
  const isDarkMode = readyContext?.game.isDarkMode ?? true;
  const themeStyle = buildReviewThemeStyle(
    readyContext?.game.themeColor,
    isDarkMode
  );
  const backgroundImageUrl = resolveReviewAssetUrl(
    readyContext?.game.backgroundImageUrl
  );
  const backgroundStyle = buildReviewBackgroundStyle(backgroundImageUrl);

  return (
    <main
      className="relative min-h-screen overflow-hidden bg-[#050505] px-5 py-14 text-[var(--review-text)] sm:px-8 md:py-20"
      style={themeStyle}
    >
      {backgroundStyle ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-cover bg-center bg-no-repeat"
          style={backgroundStyle}
        />
      ) : null}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-[var(--review-page-overlay)] backdrop-blur-[2px]"
      />
      <div className="relative z-10 mx-auto max-w-3xl">
        <section className="rounded-[32px] border border-[var(--review-panel-border)] bg-[var(--review-panel-bg)] p-6 shadow-[0_24px_90px_rgba(0,0,0,0.34)] backdrop-blur-[20px] md:p-8">
          {canSubmitReview && readyContext ? (
            <ReviewGameLogo context={readyContext} />
          ) : null}

          <header>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--review-accent-muted)]">
              {copy.eyebrow}
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--review-text-strong)] md:text-5xl">
              {copy.title}
            </h1>
            <p className="mt-4 break-keep text-base leading-7 text-[var(--review-text-muted)] md:text-lg">
              {copy.introDescription}
            </p>
            {canSubmitReview && readyContext ? (
              <div className="mt-6 border-t border-[var(--review-line)] pt-6">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--review-accent-muted)]">
                  {copy.targetLabel}
                </p>
                <h2 className="mt-3 break-keep text-2xl font-semibold leading-8 text-[var(--review-text-strong)] md:text-3xl">
                  {copy.contextTitle(readyContext)}
                </h2>
                <p className="mt-5 break-keep text-base font-medium leading-7 text-[var(--review-accent-muted)] md:text-lg md:leading-8">
                  {copy.rewardNotice}
                </p>
              </div>
            ) : null}
          </header>

          {loadState.status === "loading" && (
            <div className="border-t border-[var(--review-line)] py-10 text-center">
              <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-2 border-[var(--review-line)] border-t-[var(--review-accent)]" />
              <p className="text-lg font-medium text-[var(--review-text-strong)]">{copy.loading}</p>
              <p className="mt-2 text-sm text-[var(--review-text-subtle)]">{copy.loadingHint}</p>
            </div>
          )}

          {loadState.status === "error" && (
            <div className="mt-8 border-t border-[var(--review-accent-soft)] pt-7">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--review-accent-muted)]">
                {copy.unavailableEyebrow}
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-[var(--review-text-strong)]">
                {copy.unavailableTitle}
              </h2>
              <p className="mt-4 whitespace-pre-line text-base leading-7 text-[var(--review-text-muted)]">
                {loadState.message}
              </p>
            </div>
          )}

          {readyContext?.player.isBot && (
            <div className="mt-8 border-t border-[var(--review-accent-soft)] pt-7">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--review-accent-muted)]">
                {copy.targetLabel}
              </p>
              <h2 className="mt-3 break-keep text-2xl font-semibold leading-8 text-[var(--review-text-strong)] md:text-3xl">
                {copy.contextTitle(readyContext)}
              </h2>
              <div className="mt-5 rounded-2xl border border-[var(--review-accent-soft)] bg-[var(--review-input-bg)] px-4 py-3">
                <h3 className="text-base font-semibold text-[var(--review-accent-muted)]">
                  {copy.botBlockedTitle}
                </h3>
                <p className="mt-2 text-sm font-medium leading-6 text-[var(--review-text-muted)]">
                  {copy.botBlockedMessage}
                </p>
              </div>
            </div>
          )}

          {canSubmitReview && readyContext ? (
            <form onSubmit={handleSubmit} className="mt-8 border-t border-[var(--review-line)]">
              <fieldset
                disabled={submitState.status === "submitting"}
                className="disabled:opacity-80"
              >
                <ChoiceGroup
                  questionNumber="Q1"
                  label={copy.satisfactionLabel(readyContext)}
                  value={form.satisfaction}
                  options={satisfactionOptions}
                  onChange={(value) => update("satisfaction", value)}
                />
                <ChoiceGroup
                  questionNumber="Q2"
                  label={copy.playExperienceLabel}
                  value={form.playExperience}
                  options={playExperienceOptions}
                  onChange={(value) => update("playExperience", value)}
                />
                <ChoiceGroup
                  questionNumber="Q3"
                  label={copy.inflowLabel}
                  value={form.inflowSource}
                  options={inflowOptions}
                  onChange={(value) => update("inflowSource", value)}
                />
                {form.inflowSource === "기타" ? (
                  <TextAreaField
                    questionNumber="Q3"
                    label={copy.inflowOtherLabel}
                    value={form.inflowSourceOther}
                    placeholder={copy.inflowOtherPlaceholder}
                    onChange={(value) => update("inflowSourceOther", value)}
                  />
                ) : null}
                <ChoiceGroup
                  questionNumber="Q4"
                  label={copy.recommendationTargetLabel}
                  value={form.recommendationTarget}
                  options={recommendationTargetOptions}
                  onChange={(value) => update("recommendationTarget", value)}
                />
                <ChoiceGroup
                  questionNumber="Q5"
                  label={copy.charmPointLabel}
                  value={form.charmPoint}
                  options={charmPointOptions}
                  onChange={(value) => update("charmPoint", value)}
                />
                {form.charmPoint === CHARM_POINT_OTHER_VALUE ? (
                  <TextAreaField
                    questionNumber="Q5"
                    label={copy.charmPointPlaceholder}
                    value={form.charmPointOther}
                    placeholder={copy.charmPointPlaceholder}
                    onChange={(value) => update("charmPointOther", value)}
                  />
                ) : null}
                <ChoiceGroup
                  questionNumber="Q6"
                  label={copy.sequelInterestLabel}
                  value={form.sequelInterest}
                  options={sequelOptions}
                  onChange={(value) => update("sequelInterest", value)}
                />
                <TextAreaField
                  questionNumber={copy.optionalQuestionNumber}
                  label={copy.additionalCommentLabel}
                  value={form.additionalComment}
                  placeholder={copy.additionalCommentPlaceholder}
                  onChange={(value) => update("additionalComment", value)}
                >
                  <label className="mt-5 flex gap-3 text-left">
                    <input
                      type="checkbox"
                      checked={form.containsSpoilers}
                      onChange={(event) =>
                        update("containsSpoilers", event.target.checked)
                      }
                      className="mt-1 h-5 w-5 shrink-0 accent-[var(--review-accent)]"
                    />
                    <span className="grid gap-1">
                      <span className="text-base font-semibold leading-6 text-[var(--review-text-strong)]">
                        {copy.containsSpoilersLabel}
                      </span>
                      <span className="text-sm font-medium leading-6 text-[var(--review-text-muted)]">
                        {copy.containsSpoilersDescription}
                      </span>
                    </span>
                  </label>
                </TextAreaField>
                {hasExistingMarketingConsent ? (
                  <div className="border-b border-[var(--review-line)] py-6">
                    <p className="rounded-2xl border border-[var(--review-accent-soft)] bg-[var(--review-accent-surface)] px-4 py-3 text-sm font-medium leading-6 text-[var(--review-accent-muted)]">
                      {copy.newsletterAlreadyConsented}
                    </p>
                  </div>
                ) : (
                  <label className="flex gap-3 border-b border-[var(--review-line)] py-6 text-left">
                    <input
                      type="checkbox"
                      checked={form.newsletterConsentOptIn}
                      onChange={(event) =>
                        update("newsletterConsentOptIn", event.target.checked)
                      }
                      className="mt-1 h-5 w-5 shrink-0 accent-[var(--review-accent)]"
                    />
                    <span className="grid gap-1">
                      <span className="text-base font-semibold leading-6 text-[var(--review-text-strong)]">
                        {copy.newsletterConsentLabel}
                      </span>
                      <span className="text-sm font-medium leading-6 text-[var(--review-text-muted)]">
                        {copy.newsletterConsentDescription}
                      </span>
                    </span>
                  </label>
                )}
              </fieldset>

              <div className="flex flex-col gap-3 border-t border-[var(--review-line)] pt-6">
                <button
                  type="submit"
                  disabled={submitState.status === "submitting"}
                  className="flex min-h-14 w-full items-center justify-center rounded-2xl bg-[var(--review-accent)] px-6 text-base font-semibold text-[var(--review-accent-contrast)] transition hover:brightness-105 disabled:cursor-wait disabled:bg-[var(--review-accent-disabled)] disabled:text-white/70"
                >
                  {submitState.status === "submitting"
                    ? copy.submitLoading
                    : hasExistingReview
                      ? copy.submitEdit
                      : copy.submitIdle}
                </button>
                {submitState.status === "submitting" && (
                  <div className="rounded-2xl border border-[var(--review-line)] bg-[var(--review-choice-bg)] px-4 py-3 text-sm leading-6 text-[var(--review-text-muted)]">
                    <div className="mb-3 h-2 overflow-hidden rounded-full bg-[var(--review-line)]">
                      <div
                        className="h-full rounded-full bg-[var(--review-accent)] transition-all duration-300"
                        style={{
                          width: `${Math.min(92, 18 + submitProgressIndex * 24)}%`,
                        }}
                      />
                    </div>
                    <p className="font-semibold text-[var(--review-text-strong)]">
                      {copy.submitProgress[submitProgressIndex]}
                    </p>
                    {submitElapsedMs >= 2200 && (
                      <p className="mt-1 text-xs font-medium text-[var(--review-text-subtle)]">
                        {copy.submitWaitShort}
                      </p>
                    )}
                    {submitElapsedMs >= 7000 && (
                      <p className="mt-1 text-xs font-medium text-[var(--review-accent-muted)]">
                        {copy.submitWaitLong}
                      </p>
                    )}
                  </div>
                )}
                {submitState.status === "error" && (
                  <p className="whitespace-pre-line rounded-2xl border border-[var(--review-accent-soft)] bg-[var(--review-accent-surface)] px-4 py-3 text-sm font-medium leading-6 text-[var(--review-accent-muted)]">
                    {submitState.message}
                  </p>
                )}
              </div>
            </form>
          ) : null}
        </section>
      </div>
      {showRewardOptOutWarning && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--review-modal-overlay)] px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-reward-opt-out-title"
        >
          <section className="w-full max-w-md rounded-[32px] border border-[var(--review-accent-soft)] bg-[var(--review-accent-surface)] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--review-accent-muted)]">
              {copy.rewardOptOutWarningEyebrow}
            </p>
            <h2
              id="review-reward-opt-out-title"
              className="mt-3 text-2xl font-semibold leading-8 text-[var(--review-text-strong)]"
            >
              {copy.rewardOptOutWarningTitle}
            </h2>
            <p className="mt-3 break-keep text-sm leading-6 text-[var(--review-text-muted)]">
              {copy.rewardOptOutWarningMessage}
            </p>
            <div className="mt-6 grid gap-3">
              <button
                type="button"
                disabled={submitState.status === "submitting"}
                onClick={() => {
                  setShowRewardOptOutWarning(false);
                  void submitReview({ skipRewardOptOutWarning: true });
                }}
                className="min-h-12 w-full rounded-2xl bg-[var(--review-accent)] px-4 py-3 text-center text-sm font-semibold leading-5 text-[var(--review-accent-contrast)] transition hover:brightness-105 disabled:cursor-wait disabled:bg-[var(--review-accent-disabled)] disabled:text-white/70"
              >
                {copy.rewardOptOutWarningConfirm}
              </button>
              <button
                type="button"
                disabled={submitState.status === "submitting"}
                onClick={() => setShowRewardOptOutWarning(false)}
                className="min-h-12 w-full rounded-2xl border border-[var(--review-line)] bg-[var(--review-choice-bg)] px-4 py-3 text-center text-sm font-semibold leading-5 text-[var(--review-text-strong)] transition hover:border-[var(--review-choice-hover-border)] hover:bg-[var(--review-choice-hover-bg)] disabled:cursor-wait disabled:opacity-70"
              >
                {copy.rewardOptOutWarningCancel}
              </button>
            </div>
          </section>
        </div>
      )}
      {submitState.status === "success" && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--review-modal-overlay)] px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-success-title"
        >
          <section className="w-full max-w-md rounded-[32px] border border-[var(--review-accent-soft)] bg-[var(--review-accent-surface)] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[var(--review-accent-muted)]">
              {copy.modalEyebrow}
            </p>
            <h2
              id="review-success-title"
              className="mt-3 text-2xl font-semibold leading-8 text-[var(--review-text-strong)]"
            >
              {copy.modalTitle}
            </h2>
            <p className="mt-3 text-sm font-semibold leading-6 text-[var(--review-accent-muted)]">
              {copy.submitSuccess}
            </p>
            <p className="mt-3 text-sm leading-6 text-[var(--review-text-muted)]">
              {rewardMessage(copy, submitState.reward)}
            </p>
            <button
              type="button"
              onClick={() => setSubmitState({ status: "idle" })}
              className="mt-6 min-h-12 w-full rounded-2xl bg-[var(--review-accent)] px-4 py-3 text-sm font-semibold text-[var(--review-accent-contrast)] transition hover:brightness-105"
            >
              {copy.modalClose}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
