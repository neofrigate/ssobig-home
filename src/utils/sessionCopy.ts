"use client";

import { useMessages, useSiteLocale, type SiteLocale } from "./siteLocale";
import application from "@/messages/apply";
import feedback from "@/messages/feedback";

const messages = { ...application, ...feedback };

const weekdays = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  ja: ["日", "月", "火", "水", "木", "金", "土"],
  zh: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
};

// Schedule labels double as booking identifiers. Format only the rendered text.
export function formatSession(source: string, locale: SiteLocale) {
  if (locale === "ko" || !source) return source;
  const word = (en: string, ja: string, zh: string) => ({ en, ja, zh })[locale];
  return source
    .replace(/\(([일월화수목금토])(?:요일)?\)/g, (_, day) => "(" + weekdays[locale]["일월화수목금토".indexOf(day)] + ")")
    .replace(/일일남매/g, word("Siblings for a Day", "一日きょうだい", "一日兄妹"))
    .replace(/불면증\s*마피아/g, word("Insomnia Mafia", "不眠症マフィア", "失眠黑手党"))
    .replace(/(?:알파\s*)?마니또/g, word("Alpha Manito", "アルファマニト", "阿尔法秘密好友"))
    .replace(/(\d+)~(\d+)세/g, word("Ages $1–$2", "$1〜$2歳", "$1至$2岁"))
    .replace(/참가가능/g, word("eligible", "参加可能", "可参加"))
    .replace(/한정/g, word("only", "限定", "限定"))
    .replace(/여자/g, word("Women", "女性", "女性"))
    .replace(/남자/g, word("Men", "男性", "男性"))
    .replace(/마감임박/g, word("Almost full", "残りわずか", "即将满员"))
    .replace(/전체\s*마감/g, word("Full", "満席", "已满"))
    .replace(/\s*마감/g, word(" full", "満席", "已满"))
    .replace(/신청가능/g, word("Open", "受付中", "可报名"))
    .replace(/잔여 (\d+)/g, word("$1 left", "残り$1", "余$1"))
    .replace(/현재 ([\d/]+)명 신청/g, word("$1 registered", "$1人申込済み", "已报名 $1 人"))
    .replace(/(\d)명/g, word("$1", "$1人", "$1人"))
    .replace(/(\d)원/g, word("$1 KRW", "$1ウォン", "$1 韩元"))
    .replace(/까지$/, "")
    .replace(/결제하기|구매하기/g, word("· Pay", "を支払う", "支付"))
    .replace(/할인/g, word("off", "割引", "优惠"));
}

export function useApplicationCopy() {
  const [locale] = useSiteLocale();
  const translate = useMessages(messages);
  return (text: string) => {
    if (!text || locale === "ko") return text;
    const exact = translate(text);
    if (exact !== text) return exact;
    const word = (en: string, ja: string, zh: string) => ({ en, ja, zh })[locale];
    if (/^숫자가 \d+자리/.test(text)) return translate("휴대폰 번호 11자리를 입력해 주세요.");
    const referral = text.match(/^추천 링크로.*코드 ([A-Z0-9]{6})/);
    if (referral) return word(
      "Your entries are saved. Choose Friend referral and enter " + referral[1],
      "入力は保持されています。知人の紹介を選びコードを入力してください " + referral[1],
      "原有内容已保留。请选择朋友推荐并输入 " + referral[1]
    );
    const photo = text.match(/^(?:HEIC|사진 용량이).*?([\d.]+\s*[KMG]?B -> [\d.]+\s*[KMG]?B)/i);
    if (photo) return word("Photo prepared", "写真を最適化しました", "照片已优化") + " · " + photo[1];
    if (text.startsWith("사진 용량은")) return word("File too large. Reduce its size and retry.", "画像の容量を小さくして再試行してください。", "图片过大，请压缩后重试。");
    const [message, code] = text.split(" 문의 코드: ");
    const reason = message.replace(/ [^.]*앱 안 브라우저에서는.*/, "");
    return formatSession(translate(reason), locale) + (code ? " · " + code : "");
  };
}
