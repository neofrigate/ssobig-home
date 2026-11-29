export type PageProps = {
  params: Promise<{
    locale: string;
    gameSettingsId: string;
  }>;
};

export type ReviewRecord = {
  id?: number | string | null;
  satisfaction?: string | null;
  sent_time?: string | null;
  nickname?: string | null;
  additional_comment?: string | null;
  recommendation_target?: string | null;
  charm_point?: string | null;
  moderation_status?: string | null;
};

export type PlayroomReviewItem = {
  id: string;
  nickname: string;
  comment: string;
  satisfactionLabel: "excellent" | "okay" | "notForMe" | null;
  sentTime: string;
  moderationStatus: TemplateReviewModerationStatus;
};

export type TemplateReviewModerationStatus =
  | "visible"
  | "spoiler_hidden"
  | "preview_hidden"
  | "archived_abuse_spam";

export type PlayroomReviewSummary = {
  rating: number | null;
  responseCount: number;
  excellentCount: number;
  okayCount: number;
  notForMeCount: number;
  reviews: PlayroomReviewItem[];
  quadrant: {
    x: number | null;
    y: number | null;
    hasX: boolean;
    hasY: boolean;
    recommendationTop: string | null;
    charmTop: string | null;
  };
};

export type RecommendationQuadrantKey =
  | "beginner-immersion"
  | "beginner-deduction"
  | "experienced-immersion"
  | "experienced-deduction";

export type PlayroomTemplateAssets = {
  posterImageUrl: string;
  backgroundImageUrl: string;
  logoImageUrl: string;
  themeColor: string | number | null;
};
