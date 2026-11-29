import type { CSSProperties } from "react";

import { type ReviewThemeStyle } from "./reviewTypes";

export const DEFAULT_REVIEW_ACCENT = "#FF7A59";

export function resolveReviewAssetUrl(value?: string | null) {
  const url = String(value || "").trim();
  if (!url) return "";
  if (url.startsWith("/")) return url;
  if (url.startsWith("ssobig_assets/")) return `/${url}`;
  return url;
}

export function normalizeThemeColorRaw(value: string | number | null | undefined) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value) >>> 0;
  }

  const text = String(value ?? "").trim();
  if (!text) return null;

  if (/^0x[0-9a-fA-F]{6,8}$/.test(text)) {
    const normalized = text.slice(2);
    const hex = normalized.length === 6 ? `ff${normalized}` : normalized;
    return Number.parseInt(hex, 16) >>> 0;
  }

  if (/^#?[0-9a-fA-F]{6,8}$/.test(text)) {
    const normalized = text.startsWith("#") ? text.slice(1) : text;
    const hex = normalized.length === 6 ? `ff${normalized}` : normalized;
    return Number.parseInt(hex, 16) >>> 0;
  }

  if (/^\d+$/.test(text)) {
    return Number.parseInt(text, 10) >>> 0;
  }

  return null;
}

export function resolveReviewAccentColor(value: string | number | null | undefined) {
  const raw = normalizeThemeColorRaw(value);
  if (raw == null) return DEFAULT_REVIEW_ACCENT;

  const r = (raw >>> 16) & 255;
  const g = (raw >>> 8) & 255;
  const b = raw & 255;

  return `#${[r, g, b]
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

export function hexToRgb(hex: string) {
  const value = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(value)) {
    return { r: 255, g: 122, b: 89 };
  }
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

export function relativeLuminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const channels = [r, g, b].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

export function buildReviewThemeStyle(
  value: string | number | null | undefined,
  isDarkMode: boolean
): ReviewThemeStyle {
  const accent = resolveReviewAccentColor(value);
  const accentContrast = relativeLuminance(accent) > 0.42 ? "#0B1110" : "#FFFFFF";
  const modeStyle = isDarkMode
    ? {
        "--review-accent-muted": `color-mix(in srgb, ${accent} 62%, white)`,
        "--review-accent-surface": `color-mix(in srgb, ${accent} 12%, #120C0A)`,
        "--review-text": "#FFFFFF",
        "--review-text-strong": "#FFFFFF",
        "--review-text-muted": "rgb(255 255 255 / 0.72)",
        "--review-text-subtle": "rgb(255 255 255 / 0.55)",
        "--review-panel-bg": "rgb(0 0 0 / 0.50)",
        "--review-panel-border": "rgb(255 255 255 / 0.14)",
        "--review-line": "rgb(255 255 255 / 0.10)",
        "--review-choice-bg": "rgb(255 255 255 / 0.03)",
        "--review-choice-text": "rgb(255 255 255 / 0.78)",
        "--review-choice-hover-bg": "rgb(255 255 255 / 0.06)",
        "--review-choice-hover-border": "rgb(255 255 255 / 0.30)",
        "--review-input-bg": "rgb(0 0 0 / 0.30)",
        "--review-placeholder": "rgb(255 255 255 / 0.28)",
        "--review-page-overlay": "rgb(0 0 0 / 0.72)",
        "--review-modal-overlay": "rgb(0 0 0 / 0.70)",
      }
    : {
        "--review-accent-muted": `color-mix(in srgb, ${accent} 70%, #0B1110)`,
        "--review-accent-surface": `color-mix(in srgb, ${accent} 10%, white)`,
        "--review-text": "#18211F",
        "--review-text-strong": "#07110F",
        "--review-text-muted": "rgb(24 33 31 / 0.72)",
        "--review-text-subtle": "rgb(24 33 31 / 0.52)",
        "--review-panel-bg": "rgb(255 255 255 / 0.50)",
        "--review-panel-border": "rgb(7 17 15 / 0.14)",
        "--review-line": "rgb(7 17 15 / 0.12)",
        "--review-choice-bg": "rgb(255 255 255 / 0.64)",
        "--review-choice-text": "rgb(24 33 31 / 0.84)",
        "--review-choice-hover-bg": "rgb(255 255 255 / 0.86)",
        "--review-choice-hover-border": "rgb(7 17 15 / 0.28)",
        "--review-input-bg": "rgb(255 255 255 / 0.70)",
        "--review-placeholder": "rgb(24 33 31 / 0.38)",
        "--review-page-overlay": "rgb(255 255 255 / 0.42)",
        "--review-modal-overlay": "rgb(0 0 0 / 0.45)",
      };

  return {
    "--review-accent": accent,
    "--review-accent-soft": `color-mix(in srgb, ${accent} 26%, transparent)`,
    "--review-accent-disabled": `color-mix(in srgb, ${accent} 45%, #171717)`,
    "--review-accent-contrast": accentContrast,
    ...modeStyle,
  };
}

export function buildReviewBackgroundStyle(imageUrl: string): CSSProperties | undefined {
  if (!imageUrl) return undefined;
  return {
    backgroundImage: `url("${imageUrl.replace(/"/g, "%22")}")`,
  };
}
