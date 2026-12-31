export type SiteLocale = "ko" | "en" | "ja" | "zh";
export const STORAGE_KEY = "ssobig_locale";

export const isSiteLocale = (value: unknown): value is SiteLocale =>
  value === "ko" || value === "en" || value === "ja" || value === "zh";

function browserLocale(acceptLanguage: string | null): SiteLocale {
  let best: SiteLocale = "en";
  let bestWeight = 0;
  for (const item of (acceptLanguage ?? "").toLowerCase().split(",")) {
    const [tag, quality] = item.trim().split(/\s*;\s*q\s*=\s*/);
    const code = tag.split(/[-_]/)[0];
    const weight = quality === undefined ? 1 : Number(quality);
    if (isSiteLocale(code) && weight > bestWeight && weight <= 1) {
      best = code;
      bestWeight = weight;
    }
  }
  return best;
}

// Only a user's selection belongs in storage. Re-evaluate the country on each visit.
export function resolveSiteLocale(
  preference: string | undefined,
  headers: Pick<Headers, "get">,
): SiteLocale {
  if (isSiteLocale(preference)) return preference;

  for (const key of ["x-vercel-ip-country", "cf-ipcountry", "x-country-code"]) {
    const country = headers.get(key)?.trim().toUpperCase();
    if (!country || !/^[A-Z]{2}$/.test(country) || country === "XX" || country === "ZZ") continue;
    if (country === "KR") return "ko";
    if (country === "JP") return "ja";
    if (["CN", "TW", "HK", "MO"].includes(country)) return "zh";
    return "en";
  }
  return browserLocale(headers.get("accept-language"));
}
