import type { PlaytestLocale } from "../../locales";

export type FormState = {
  name: string;
  email: string;
  country: string;
  selectedTemplateId: string;
  experience: string;
  source: string[];
  sourceOther: string;
  motivation: string[];
  motivationOther: string;
  consent: boolean;
};

export type LocaleOption = {
  value: PlaytestLocale;
  label: string;
};

export type LanguagePromptCopy = {
  title: string;
  body: string;
  cancel: string;
  confirm: string;
};

export type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; dryRun?: boolean }
  | { status: "error"; message: string };

export type CountryOption = {
  code: string;
  label: string;
  value: string;
};

export type PlaytestTemplateOption = {
  slug: string;
  templateId: Record<PlaytestLocale, string>;
  titleKo: string;
  titleEn: string;
  titleJa: string;
  titleZh: string;
  sourceTitle: string;
  playersLabel: string;
  rating: string;
  imageUrl: string;
  detailUrl: Record<PlaytestLocale, string>;
};

export type StoryOptionSourceItem = {
  sourceTitle: string;
  imageUrl: string;
  playersLabel: string;
  rating: string;
  templateIds: string[];
};
