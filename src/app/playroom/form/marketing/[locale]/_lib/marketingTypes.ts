import type { PlaytestLocale } from "../../../playtest/locales";

export type FormState = {
  name: string;
  email: string;
  phone: string;
  country: string;
  experience: string;
  selectedTemplateId: string;
  motivation: string;
  consent: boolean;
};

export type Attribution = {
  sourceType: "influencer" | "overseas_beta";
  campaignSlug: string;
  sourcePlatform: string;
  influencerId: string;
  influencerSlug: string;
  displayName: string;
  couponCampaignId: string;
  customMessage: string;
};

export type StoryOptionSourceItem = {
  sourceTitle: string;
  imageUrl: string;
  playersLabel: string;
  rating: string;
  templateIds: string[];
};

export type CountryOption = {
  code: string;
  label: string;
  value: string;
};

export type MarketingTemplateOption = {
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
};
