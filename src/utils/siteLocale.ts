"use client";

import { usePathname, useRouter } from "next/navigation";
import { normalizePlayroomSiteLocale } from "@/app/playroom/playroomSiteLocale";
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// 사이트 언어 선택 (GNB·푸터 언어 메뉴, 약관 링크)
export type SiteLocale = "ko" | "en" | "ja" | "zh";

export const SITE_LOCALES: {
  code: SiteLocale;
  label: string;
  short: string;
  htmlLang: string;
}[] = [
  { code: "ko", label: "한국어", short: "KO", htmlLang: "ko" },
  { code: "en", label: "English", short: "EN", htmlLang: "en" },
  { code: "ja", label: "日本語", short: "JA", htmlLang: "ja" },
  { code: "zh", label: "简体中文", short: "ZH", htmlLang: "zh-Hans" },
];

const STORAGE_KEY = "ssobig_locale";

export const isSiteLocale = (value: unknown): value is SiteLocale =>
  SITE_LOCALES.some((locale) => locale.code === value);

export const getSiteLocaleInfo = (code: SiteLocale) =>
  SITE_LOCALES.find((locale) => locale.code === code) ?? SITE_LOCALES[0];

export function readStoredLocale(): SiteLocale | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (isSiteLocale(value)) return value;
  } catch { /* Cookies can still be available. */ }
  try {
    const value = document.cookie.split("; ").find(part => part.startsWith(STORAGE_KEY + "="))?.split("=")[1];
    if (isSiteLocale(value)) return value;
  } catch { /* Private browsing may block both stores. */ }
  return null;
}

function storeLocale(locale: SiteLocale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch { /* Keep the in-memory selection. */ }
  try {
    document.cookie = `${STORAGE_KEY}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
  } catch { /* Keep the in-memory selection. */ }
}

const titles: Record<string, Record<Exclude<SiteLocale, "ko">, string>> = {
  "/": { en: "Mystery games and social events", ja: "推理ゲームと交流イベント", zh: "推理游戏与社交活动" },
  "/offline": { en: "In-person events", ja: "交流イベント", zh: "线下活动" },
  "/offline/11namme": { en: "Siblings for a Day", ja: "一日きょうだい", zh: "一日兄妹" },
  "/offline/manito": { en: "Alpha Manito", ja: "アルファマニト", zh: "阿尔法秘密好友" },
  "/offline/mafia": { en: "Insomnia Mafia", ja: "不眠症マフィア", zh: "失眠黑手党" },
  "/project": { en: "Projects", ja: "事例紹介", zh: "项目案例" },
  "/creator": { en: "Author guide", ja: "作家ガイド", zh: "作者指南" },
  "/contact": { en: "Partnership inquiries", ja: "協業のご相談", zh: "合作咨询" },
};

type Selection = [SiteLocale, (locale: SiteLocale) => void];
const LocaleContext = createContext<Selection | null>(null);
const PlayroomLinkContext = createContext("/playroom");

export function SiteLocaleProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const form = useMemo(() => pathname.match(/^\/playroom\/form\/(marketing|playtest)\/([^/]+)/), [pathname]);
  const route = normalizePlayroomSiteLocale(form?.[2] ?? pathname.match(/^\/playroom\/([^/]+)/)?.[1]);
  const routeLocale = route === "kr" ? "ko" : route;
  const [initialRoute] = useState<SiteLocale | null>(routeLocale);
  const [stored, setStored] = useState<SiteLocale | null>(null);
  const locale = routeLocale ?? stored ?? "ko";

  useEffect(() => {
    const saved = readStoredLocale();
    // Carry the language of an initial Playroom visit over to non-localized URLs.
    if (!saved && initialRoute) storeLocale(initialRoute);
    setStored(saved ?? initialRoute);
    const sync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && isSiteLocale(event.newValue)) setStored(event.newValue);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [initialRoute]);

  useEffect(() => {
    document.documentElement.lang = getSiteLocaleInfo(locale).htmlLang;
    const title = titles[pathname] ?? (pathname.startsWith("/project/") ? titles["/project"]
      : pathname.startsWith("/offline/11namme/") ? titles["/offline/11namme"] : undefined);
    if (!title || locale === "ko") return;
    const original = document.title;
    const translated = title[locale] + " | SsoBig";
    document.title = translated;
    return () => {
      if (document.title === translated) document.title = original;
    };
  }, [locale, pathname]);

  const select = useCallback((next: SiteLocale) => {
    storeLocale(next);
    setStored(next);
    if (routeLocale && routeLocale !== next) {
      const target = form
        ? `/playroom/form/${form[1]}/${next}`
        : `/playroom/${next === "ko" ? "kr" : next}`;
      router.push(target + window.location.search + window.location.hash);
    }
  }, [routeLocale, form, router]);

  const selection = useMemo<Selection>(() => [locale, select], [locale, select]);
  // Keep automatic country detection for first-time visitors. An explicit
  // choice must bypass any prefetched /playroom redirect for a previous locale.
  const link = stored || routeLocale ? `/playroom/${locale === "ko" ? "kr" : locale}` : "/playroom";
  return createElement(LocaleContext.Provider, { value: selection },
    createElement(PlayroomLinkContext.Provider, { value: link }, children));
}

export function useSiteLocale(): Selection {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("SiteLocaleProvider is missing");
  return value;
}

export const usePlayroomHref = () => useContext(PlayroomLinkContext);

export type Messages = Record<string, Record<Exclude<SiteLocale, "ko">, string>>;

export function useMessages(messages: Messages) {
  const [locale] = useSiteLocale();
  return useCallback((source: string) =>
    locale === "ko" ? source : messages[source]?.[locale] ?? source, [locale, messages]);
}

export const MENU = {
  ko: ["HOME", "PLAYROOM", "OFFLINE", "PROJECT"],
  en: ["HOME", "PLAYROOM", "OFFLINE", "PROJECTS"],
  ja: ["ホーム", "プレイルーム", "イベント", "事例"],
  zh: ["首页", "游戏大厅", "线下活动", "项目案例"],
} satisfies Record<SiteLocale, string[]>;

export type LegalDoc = "privacy_policy" | "terms_of_service" | "refund_policy";

// 번역본은 scripts/generate-legal-pages.mjs가 public/legal/{locale}/에 만든다.
// 한국어 주소는 구글 OAuth·결제사에 등록돼 있어 그대로 둔다
export const getLegalUrl = (doc: LegalDoc, locale: SiteLocale) =>
  locale === "ko"
    ? `https://www.ssobig.com/${doc}.html`
    : `https://www.ssobig.com/legal/${locale}/${doc}.html`;

export const FOOTER_COPY: Record<
  SiteLocale,
  {
    company: string;
    toolIntro: string;
    privacy: string;
    terms: string;
    refund: string;
    appDownload: string;
    businessInfoToggle: string;
  }
> = {
  ko: {
    company: "주식회사 쏘빅",
    toolIntro: "쏘빅툴 소개",
    privacy: "개인정보 처리방침",
    terms: "이용약관",
    refund: "환불 정책",
    appDownload: "앱 다운로드",
    businessInfoToggle: "사업자 정보 토글",
  },
  en: {
    company: "ssobig Corp.",
    toolIntro: "About SsoBig Tool",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    refund: "Refund Policy",
    appDownload: "Download App",
    businessInfoToggle: "Toggle business information",
  },
  ja: {
    company: "株式会社SsoBig",
    toolIntro: "SsoBig Toolについて",
    privacy: "プライバシーポリシー",
    terms: "利用規約",
    refund: "返金ポリシー",
    appDownload: "アプリをダウンロード",
    businessInfoToggle: "事業者情報を表示",
  },
  zh: {
    company: "SsoBig股份有限公司",
    toolIntro: "关于SsoBig Tool",
    privacy: "隐私政策",
    terms: "服务条款",
    refund: "退款政策",
    appDownload: "下载应用",
    businessInfoToggle: "显示企业信息",
  },
};


export const NAV_COPY = {
  ko: { open: "메뉴 열기", close: "메뉴 닫기", tool: "쏘빅툴 바로가기", android: "Google Play에서 다운로드", ios: "App Store에서 다운로드" },
  ja: { open: "メニューを開く", close: "メニューを閉じる", tool: "ssobig toolを開く", android: "Google Playでダウンロード", ios: "App Storeでダウンロード" },
  en: { open: "Open menu", close: "Close menu", tool: "Open ssobig tool", android: "Get it on Google Play", ios: "Download on the App Store" },
  zh: { open: "打开菜单", close: "关闭菜单", tool: "打开 ssobig tool", android: "在 Google Play 下载", ios: "在 App Store 下载" },
} satisfies Record<SiteLocale, Record<string, string>>;
