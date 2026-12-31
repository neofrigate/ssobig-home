"use client";

import { useEffect, useState } from "react";
import { getSiteLocaleInfo, isSiteLocale, readStoredLocale, type SiteLocale } from "@/utils/siteLocale";

export default function GlobalError({
}: {
  error: Error & { digest?: string };
}) {
  const [locale, setLocale] = useState<SiteLocale>("ko");
  useEffect(() => {
    const saved = readStoredLocale();
    if (saved) {
      setLocale(saved);
      return;
    }
    fetch("/api/site-locale", { cache: "no-store" })
      .then(response => response.json())
      .then(({ locale }) => { if (isSiteLocale(locale)) setLocale(locale); })
      .catch(() => { /* Keep the fallback usable if the server is down. */ });
  }, []);
  const [title, message, retry] = {
    ko: ["문제가 발생했습니다", "페이지를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.", "새로고침"],
    en: ["Something went wrong", "We couldn’t load this page. Please try again later.", "Reload"],
    ja: ["エラーが発生しました", "ページを読み込めませんでした。しばらくしてからお試しください。", "再読み込み"],
    zh: ["出现错误", "页面加载失败，请稍后重试。", "刷新"],
  }[locale];
  return (
    <html lang={getSiteLocaleInfo(locale).htmlLang}>
      <body>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            backgroundColor: "#ffffff",
            color: "#111827",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div style={{ maxWidth: "420px", textAlign: "center" }}>
            <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "12px" }}>
              {title}
            </h1>
            <p style={{ fontSize: "15px", lineHeight: 1.6, marginBottom: "20px" }}>
              {message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                border: "none",
                borderRadius: "8px",
                backgroundColor: "#111827",
                color: "#ffffff",
                padding: "10px 16px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              {retry}
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
