import { type PlayroomTemplateApiItem } from "@/app/playroom/playroomApi";
import { getPlayroomTemplateAssetOverride } from "@/app/playroom/playroomTemplateAssets";

import { type PlayroomTemplateAssets } from "./detailTypes";

export function resolvePlayroomAssetUrl(value?: string | null) {
  const url = String(value || "").trim();
  if (!url) return "";
  if (url.startsWith("/")) return url;
  if (url.startsWith("ssobig_assets/")) return `/${url}`;
  return url;
}

export function getTemplateGame(item?: PlayroomTemplateApiItem | null) {
  return item?.game && typeof item.game === "object" ? item.game : {};
}

export function getToolTemplateAssets(
  summary: PlayroomTemplateApiItem | null = null,
  item: PlayroomTemplateApiItem | null = null,
): PlayroomTemplateAssets {
  const game = getTemplateGame(item);
  const summaryGame = getTemplateGame(summary);
  const override = getPlayroomTemplateAssetOverride(item?.title, summary?.title);

  return {
    posterImageUrl: pickTemplateString(
      game.imageUrl,
      item?.imageUrl,
      summaryGame.imageUrl,
      summary?.imageUrl,
      item?.card_image_url,
      summary?.card_image_url,
      override?.posterImageUrl,
    ),
    backgroundImageUrl: pickTemplateString(
      game.backgroundImageUrl,
      item?.backgroundImageUrl,
      summaryGame.backgroundImageUrl,
      summary?.backgroundImageUrl,
      override?.backgroundImageUrl,
    ),
    logoImageUrl: pickTemplateString(
      game.logoImageUrl,
      item?.logoImageUrl,
      summaryGame.logoImageUrl,
      summary?.logoImageUrl,
      override?.logoImageUrl,
    ),
    themeColor:
      game.themeColor ??
      item?.themeColor ??
      summaryGame.themeColor ??
      summary?.themeColor ??
      override?.themeColor ??
      null,
  };
}

export function toolTemplateIsDarkMode(
  summary: PlayroomTemplateApiItem | null = null,
  item: PlayroomTemplateApiItem | null = null,
) {
  const game = getTemplateGame(item);
  const summaryGame = getTemplateGame(summary);
  const override = getPlayroomTemplateAssetOverride(item?.title, summary?.title);

  return (
    item?.isDarkMode === true ||
    game.isDarkMode === true ||
    summary?.isDarkMode === true ||
    summaryGame.isDarkMode === true ||
    override?.isDarkMode === true
  );
}

export function pickTemplateString(...values: Array<string | null | undefined>) {
  for (const value of values) {
    const text = String(value || "").trim();
    if (text) return text;
  }
  return "";
}

export function pickTemplateNumber(
  ...values: Array<string | number | null | undefined>
) {
  for (const value of values) {
    const num = Number(value);
    if (Number.isFinite(num) && num > 0) return num;
  }
  return 0;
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

export function describeThemeColor(value: string | number | null | undefined) {
  const raw = normalizeThemeColorRaw(value);
  if (raw == null) {
    return {
      hex: "",
      alpha: null,
    };
  }

  const a = (raw >>> 24) & 255;
  const r = (raw >>> 16) & 255;
  const g = (raw >>> 8) & 255;
  const b = raw & 255;

  return {
    hex: `#${[r, g, b]
      .map((channel) => channel.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()}`,
    alpha: +(a / 255).toFixed(3),
  };
}

export function extractPlayerCountFromLabel(label: string | null | undefined) {
  const text = String(label || "").trim();
  if (!text) return "";

  const rangeMatch = text.match(/(\d+)\s*[~\-]\s*(\d+)\s*인/);
  if (rangeMatch) {
    return `${rangeMatch[1]}~${rangeMatch[2]}`;
  }

  const singleMatch = text.match(/(\d+)\s*인/);
  if (singleMatch) {
    return `${singleMatch[1]}`;
  }

  return "";
}

export function extractMinutesFromLabel(label: string | null | undefined) {
  const text = String(label || "").trim();
  if (!text) return "";

  const rangeMatch = text.match(/(\d+)\s*[~\-]\s*(\d+)\s*분/);
  if (rangeMatch) {
    return `${rangeMatch[2]}`;
  }

  const singleMatch = text.match(/(\d+)\s*분/);
  if (singleMatch) {
    return `${singleMatch[1]}`;
  }

  return "";
}

export function formatPlayroomPlayerRange(
  detailItem: PlayroomTemplateApiItem,
  summaryItem: PlayroomTemplateApiItem | null,
) {
  const minPlayerCount = pickTemplateNumber(
    detailItem.minPlayerCount,
    summaryItem?.minPlayerCount,
    detailItem.minPlayers,
    summaryItem?.minPlayers,
  );
  const maxPlayerCount = pickTemplateNumber(
    detailItem.maxPlayerCount,
    summaryItem?.maxPlayerCount,
    detailItem.maxPlayers,
    summaryItem?.maxPlayers,
  );

  if (minPlayerCount && maxPlayerCount) {
    return minPlayerCount === maxPlayerCount
      ? `${minPlayerCount}`
      : `${minPlayerCount}~${maxPlayerCount}`;
  }

  const playerCount = minPlayerCount || maxPlayerCount;
  if (playerCount) {
    return `${playerCount}`;
  }

  return (
    extractPlayerCountFromLabel(detailItem.players_label) ||
    extractPlayerCountFromLabel(summaryItem?.players_label) ||
    ""
  );
}

export function formatPlayroomTime(detailItem: PlayroomTemplateApiItem, summaryItem: PlayroomTemplateApiItem | null) {
  const minTimeMinutes = pickTemplateNumber(
    detailItem.minTimeMinutes,
    summaryItem?.minTimeMinutes,
  );
  const maxTimeMinutes = pickTemplateNumber(
    detailItem.maxTimeMinutes,
    summaryItem?.maxTimeMinutes,
  );
  const minutes = maxTimeMinutes || minTimeMinutes;
  if (minutes) {
    return `${minutes}`;
  }

  return (
    extractMinutesFromLabel(detailItem.players_label) ||
    extractMinutesFromLabel(summaryItem?.players_label) ||
    ""
  );
}
