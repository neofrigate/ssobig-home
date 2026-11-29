import type { PlaytestLocale } from "../../../playtest/locales";

import { type MarketingTemplateOption } from "./marketingTypes";

export const MARKETING_TEMPLATE_META: Array<
  Pick<
    MarketingTemplateOption,
    "slug" | "templateId" | "titleKo" | "titleEn" | "titleJa" | "titleZh"
  > & {
    sourceAliases: string[];
  }
> = [
  {
    slug: "snow-white-poison-apple",
    templateId: {
      ko: "c2439b65-325a-4420-ad22-fa7e415b6cde",
      en: "7d5476dd-776e-49eb-9722-f254a66c268b",
      ja: "7d5476dd-776e-49eb-9722-f254a66c268b",
      zh: "7d5476dd-776e-49eb-9722-f254a66c268b",
    },
    titleKo: "백설공주의 독사과",
    titleEn: "Snow White and the Poisoned Apple",
    titleJa: "白雪姫と毒りんご",
    titleZh: "白雪公主与毒苹果",
    sourceAliases: ["백설공주의 독사과", "백설공주와 독사과"],
  },
  {
    slug: "memory-of-you",
    templateId: {
      ko: "0bb6fcf7-20f8-4651-8652-fda5852657b0",
      en: "3716e34f-69f3-4e0d-aa0a-9c5235ca0f44",
      ja: "3716e34f-69f3-4e0d-aa0a-9c5235ca0f44",
      zh: "3716e34f-69f3-4e0d-aa0a-9c5235ca0f44",
    },
    titleKo: "기억 속의 너",
    titleEn: "You in My Memory",
    titleJa: "記憶の中の君",
    titleZh: "记忆中的你",
    sourceAliases: ["기억 속의 너"],
  },
  {
    slug: "night-island",
    templateId: {
      ko: "1ac66ad7-014d-451b-b800-b4ca072f7737",
      en: "a116adab-50ae-47d4-b5af-f77fd803e2f5",
      ja: "a116adab-50ae-47d4-b5af-f77fd803e2f5",
      zh: "a116adab-50ae-47d4-b5af-f77fd803e2f5",
    },
    titleKo: "밤 아일랜드",
    titleEn: "Night Island",
    titleJa: "ナイトアイランド",
    titleZh: "夜之岛",
    sourceAliases: ["밤 아일랜드"],
  },
  {
    slug: "sugar-village",
    templateId: {
      ko: "d9ffa689-f3fc-4b37-ac80-e2bfa8438c2c",
      en: "de60e4a2-9a08-4327-9f08-d3abccc141f8",
      ja: "de60e4a2-9a08-4327-9f08-d3abccc141f8",
      zh: "de60e4a2-9a08-4327-9f08-d3abccc141f8",
    },
    titleKo: "슈가빌리지",
    titleEn: "Sugar Village",
    titleJa: "シュガービレッジ",
    titleZh: "糖果村",
    sourceAliases: ["슈가빌리지"],
  },
  {
    slug: "empress-murder",
    templateId: {
      ko: "d20f00fd-f9bf-4fff-8478-887fad5637f3",
      en: "fa858e0b-a33a-432c-aa67-2a80c5e4efb9",
      ja: "fa858e0b-a33a-432c-aa67-2a80c5e4efb9",
      zh: "fa858e0b-a33a-432c-aa67-2a80c5e4efb9",
    },
    titleKo: "황후마마 살인사건",
    titleEn: "Her Majesty the Empress Murder Case",
    titleJa: "皇后様殺人事件",
    titleZh: "皇后陛下杀人事件",
    sourceAliases: ["황후마마 살인사건"],
  },
  {
    slug: "my-happy-story",
    templateId: {
      ko: "c5770c78-9fd9-447a-b9a7-41eabe2a5adf",
      en: "9162c042-2fe3-4835-a609-fe3495777bb5",
      ja: "9162c042-2fe3-4835-a609-fe3495777bb5",
      zh: "9162c042-2fe3-4835-a609-fe3495777bb5",
    },
    titleKo: "마이 해피 스토리",
    titleEn: "My Happy Story",
    titleJa: "マイ・ハッピーストーリー",
    titleZh: "我的快乐故事",
    sourceAliases: ["마이 해피 스토리"],
  },
  {
    slug: "doppelganger",
    templateId: {
      ko: "3e7a2f6e-52a9-4f4d-9650-ab87f1e64172",
      en: "3b231691-450e-11f1-95ac-b1113dae1ca1",
      ja: "3b231691-450e-11f1-95ac-b1113dae1ca1",
      zh: "3b231691-450e-11f1-95ac-b1113dae1ca1",
    },
    titleKo: "도플갱어",
    titleEn: "Doppelganger",
    titleJa: "ドッペルゲンガー",
    titleZh: "替身",
    sourceAliases: ["도플갱어"],
  },
];

export function normalizeTitle(value: string) {
  return value.replace(/\s+/g, "").trim();
}

export function getLocalizedTemplateTitle(
  option: Pick<
    MarketingTemplateOption,
    "titleKo" | "titleEn" | "titleJa" | "titleZh"
  >,
  locale: PlaytestLocale,
) {
  if (locale === "ko") return option.titleKo;
  if (locale === "ja") return option.titleJa;
  if (locale === "zh") return option.titleZh;
  return option.titleEn;
}

export const MARKETING_TEMPLATE_META_BY_TITLE = new Map(
  MARKETING_TEMPLATE_META.flatMap((item) =>
    item.sourceAliases.map((alias) => [normalizeTitle(alias), item] as const),
  ),
);

export function selectedTemplateOption(
  options: MarketingTemplateOption[],
  locale: PlaytestLocale,
  id: string,
) {
  return options.find((option) => option.templateId[locale] === id) ?? null;
}
