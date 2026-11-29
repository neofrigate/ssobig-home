import type { PlayroomTemplateApiItem } from "../playroomApi";

export interface TrackedLinkProps {
  href: string;
  title: string;
  sourceArea: string;
  price?: string;
  templateId?: string;
  className?: string;
  children: React.ReactNode;
}

// 컨텐츠 카드 컴포넌트
export interface ContentCardProps {
  image: string;
  title: string;
  description: string;
  rating?: number;
  players?: string;
  duration?: string;
  price?: string;
  link: string;
  templateId?: string;
  cardSize?: "large" | "small";
  imageFit?: "cover" | "contain";
}

// 컨텐츠 로우 컴포넌트
export interface ContentRowProps {
  title: string;
  description?: string;
  items: ContentCardProps[];
  cardSize?: "large" | "small";
  mobileGap?: number;
  imageFit?: "cover" | "contain";
}

// 배너 데이터 타입
export interface BannerData {
  title1: string;
  title2: string;
  subtitle: string;
  bgImage: string;
  mobileImage?: string;
  bgGradient: string;
  link: string;
}

export interface PlayroomCampaignBannerApiItem {
  locale: string;
  title_line_1: string;
  title_line_2: string;
  subtitle: string;
  destination_url: string;
  desktop_image_url: string;
  mobile_image_url?: string | null;
}

export type PlayroomTemplateGroups = Record<
  PlayroomTemplateApiItem["category"],
  ContentCardProps[]
>;
