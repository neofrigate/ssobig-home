"use client";

import Image from "next/image";
import type { ReactNode } from "react";

import { type ReviewContext, type ChoiceGroupProps } from "../_lib/reviewTypes";
import { resolveReviewAssetUrl } from "../_lib/reviewTheme";

export function ReviewGameLogo({ context }: { context: ReviewContext }) {
  const logoImageUrl = resolveReviewAssetUrl(context.game.logoImageUrl);
  if (!logoImageUrl) return null;

  return (
    <div className="mb-8 flex justify-center">
      <div className="relative h-16 w-full max-w-[260px] md:h-20">
        <Image
          src={logoImageUrl}
          alt={`${context.game.title} logo`}
          fill
          className="object-contain"
          sizes="260px"
          unoptimized={logoImageUrl.startsWith("http")}
          priority
        />
      </div>
    </div>
  );
}

export function QuestionShell({
  questionNumber,
  label,
  children,
}: {
  questionNumber: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-[var(--review-line)] py-7 last:border-b-0">
      <div className="mb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--review-accent-muted)]">
          {questionNumber}
        </p>
        <h3 className="break-keep text-xl font-semibold leading-7 text-[var(--review-text-strong)] md:text-2xl md:leading-8">
          {label}
        </h3>
      </div>
      {children}
    </section>
  );
}

export function ChoiceGroup({
  questionNumber,
  label,
  value,
  options,
  onChange,
}: ChoiceGroupProps) {
  return (
    <QuestionShell questionNumber={questionNumber} label={label}>
      <div className="grid gap-3 md:grid-cols-3">
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium leading-6 transition ${
                selected
                  ? "border-[var(--review-accent)] bg-[var(--review-accent)] text-[var(--review-accent-contrast)] [box-shadow:0_12px_30px_var(--review-accent-soft)]"
                  : "border-[var(--review-line)] bg-[var(--review-choice-bg)] text-[var(--review-choice-text)] hover:border-[var(--review-choice-hover-border)] hover:bg-[var(--review-choice-hover-bg)]"
              }`}
              aria-pressed={selected}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </QuestionShell>
  );
}

export function TextAreaField({
  questionNumber,
  label,
  value,
  placeholder,
  onChange,
  children,
}: {
  questionNumber: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  children?: ReactNode;
}) {
  return (
    <QuestionShell questionNumber={questionNumber} label={label}>
      <textarea
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="min-h-36 w-full resize-y rounded-2xl border border-[var(--review-line)] bg-[var(--review-input-bg)] px-4 py-4 text-sm leading-6 text-[var(--review-text)] outline-none transition placeholder:text-[var(--review-placeholder)] focus:border-[var(--review-accent)]"
      />
      {children}
    </QuestionShell>
  );
}
