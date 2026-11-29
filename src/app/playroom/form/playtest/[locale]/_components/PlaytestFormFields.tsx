"use client";

import Image from "next/image";
import type { PlaytestLocale } from "../../locales";

import { type PlaytestTemplateOption } from "../_lib/playtestTypes";
import { getLocalizedTemplateTitle } from "../_lib/playtestTemplates";

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-medium text-white/80">{children}</label>;
}

export function TextInput({
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      autoComplete={autoComplete}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="mt-2 h-11 w-full rounded-lg border border-white/12 bg-black/30 px-3 text-sm text-white outline-none transition placeholder:text-white/45 focus:border-[#FF7A59] md:h-12 md:rounded-xl md:px-4"
    />
  );
}

export function SelectInput({
  value,
  onChange,
  placeholder,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="mt-2 h-11 w-full rounded-lg border border-white/12 bg-black/30 px-3 text-sm text-white outline-none transition focus:border-[#FF7A59] md:h-12 md:rounded-xl md:px-4"
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {children}
    </select>
  );
}

export function ChoiceChip({
  selected,
  label,
  onClick,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex w-fit max-w-full rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition md:rounded-xl md:px-4 md:py-3 ${
        selected
          ? "border-[#FF7A59] bg-[#FF7A59] text-[#050505] shadow-[0_12px_30px_rgba(255,122,89,0.25)]"
          : "border-white/15 bg-white/[0.03] text-white/78 hover:border-white/30 hover:bg-white/[0.06]"
      }`}
    >
      {label}
    </button>
  );
}

export function TemplateCardButton({
  locale,
  option,
  ratingLabel,
  selected,
  onClick,
}: {
  locale: PlaytestLocale;
  option: PlaytestTemplateOption;
  ratingLabel: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      className={`overflow-hidden rounded-lg border text-left transition md:rounded-xl ${
        selected
          ? "border-[#FF7A59] bg-[#140E0B] shadow-[0_14px_32px_rgba(255,122,89,0.18)]"
          : "border-white/12 bg-white/[0.03] hover:border-white/28 hover:bg-white/[0.05]"
      }`}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        className="block w-full text-left"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-black/20">
          <Image
            src={option.imageUrl}
            alt={getLocalizedTemplateTitle(option, locale)}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover"
            unoptimized={option.imageUrl.startsWith("https://")}
          />
        </div>
        <div className="border-t border-white/8 p-2.5 md:p-3">
          <p className="text-[11px] font-semibold leading-5 text-white md:text-sm">
            {getLocalizedTemplateTitle(option, locale)}
          </p>
          <p className="mt-1 text-[11px] text-white/52 md:text-xs">
            {option.playersLabel} · {ratingLabel} {option.rating}
          </p>
        </div>
      </button>
    </div>
  );
}

export function Section({
  step,
  title,
  description,
  children,
}: {
  step: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-white/10 py-6 last:border-b-0 md:py-8">
      <div className="mb-4 md:mb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-[#FFB38A]">
          {step}
        </p>
        <h2 className="break-keep text-xl font-semibold text-white md:text-2xl">
          {title}
        </h2>
        <p className="mt-2 break-keep text-sm leading-6 text-white/60">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}
