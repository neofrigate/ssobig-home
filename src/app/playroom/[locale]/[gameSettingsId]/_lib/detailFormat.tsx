import { type PlayroomSiteLocale } from "@/app/playroom/playroomSiteLocale";

import { type PlayroomReviewItem } from "./detailTypes";
import { DETAIL_UI_COPY } from "./detailCopy";

export function renderTextDescription(text: string) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6 text-[17px] leading-8 text-slate-700 md:text-[18px]">
      {blocks.map((block, index) => (
        <p key={index} className="whitespace-pre-wrap">
          {block}
        </p>
      ))}
    </div>
  );
}

export function hexToRgbaString(hex: string, alpha = 1) {
  const text = String(hex || "").trim();
  const normalized = text.startsWith("#") ? text.slice(1) : text;
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return `rgba(0, 151, 136, ${alpha})`;
  }

  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getContrastingTextColor(hex: string) {
  const text = String(hex || "").trim();
  const normalized = text.startsWith("#") ? text.slice(1) : text;
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return "#FFFFFF";
  }

  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 160 ? "#111111" : "#FFFFFF";
}

export function formatReviewDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}.${month}.${day}`;
}

export function getSatisfactionMeta(
  label: PlayroomReviewItem["satisfactionLabel"],
  dt: (typeof DETAIL_UI_COPY)[PlayroomSiteLocale],
) {
  if (label === "excellent") return { emoji: "😍", text: dt.excellent };
  if (label === "notForMe") return { emoji: "🥲", text: dt.notForMe };
  return { emoji: "🙂", text: dt.okay };
}
