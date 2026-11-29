import type { CSSProperties } from "react";

export type EnvName = "staging" | "production";

export type ReviewContext = {
  env: EnvName;
  gameId: string;
  playerId: string;
  game: {
    id: string;
    title: string;
    templateId: string;
    enterCode: string;
    imageUrl: string;
    posterImageUrl: string;
    backgroundImageUrl: string;
    logoImageUrl: string;
    themeColor: string | number | null;
    isDarkMode: boolean;
  };
  player: {
    id: string;
    recordId: string;
    nickname: string;
    number: number | null;
    isBot: boolean;
    sex: string;
    name: string;
    phoneNumber: string;
    email: string;
    age: string;
  };
  marketingConsent?: {
    found: boolean;
    marketingOptedIn: boolean;
    matchedBy: string | null;
    data: Record<string, unknown> | null;
  } | null;
  existingReview?: ExistingReview | null;
};

export type ExistingReview = {
  id: number | string;
  sentTime: string;
  satisfaction: string;
  satisfactionCode: string;
  playExperience: string;
  inflowSource: string;
  inflowSourceOther: string;
  recommendationTarget: string;
  charmPoint: string;
  charmPointChoice?: string;
  charmPointOther?: string;
  sequelInterest: string;
  additionalComment: string;
  containsSpoilers: boolean;
};

export type RewardResult = {
  status: "rewarded" | "already_rewarded" | "skipped" | "failed";
  campaignId: string | null;
  couponCode: string | null;
  creditCount: number | null;
  previousCredit: number | null;
  remainCredit: number | null;
  delta: number | null;
  message: string | null;
};

export type FormState = {
  satisfaction: string;
  playExperience: string;
  inflowSource: string;
  inflowSourceOther: string;
  recommendationTarget: string;
  charmPoint: string;
  charmPointOther: string;
  sequelInterest: string;
  additionalComment: string;
  containsSpoilers: boolean;
  newsletterConsentOptIn: boolean;
};

export type LoadState =
  | { status: "loading" }
  | { status: "ready"; context: ReviewContext }
  | { status: "error"; message: string };

export type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; reward: RewardResult | null }
  | { status: "error"; message: string };

export type ReviewThemeStyle = CSSProperties & {
  "--review-accent": string;
  "--review-accent-muted": string;
  "--review-accent-soft": string;
  "--review-accent-surface": string;
  "--review-accent-disabled": string;
  "--review-accent-contrast": string;
  "--review-text": string;
  "--review-text-strong": string;
  "--review-text-muted": string;
  "--review-text-subtle": string;
  "--review-panel-bg": string;
  "--review-panel-border": string;
  "--review-line": string;
  "--review-choice-bg": string;
  "--review-choice-text": string;
  "--review-choice-hover-bg": string;
  "--review-choice-hover-border": string;
  "--review-input-bg": string;
  "--review-placeholder": string;
  "--review-page-overlay": string;
  "--review-modal-overlay": string;
};

export type ChoiceGroupProps = {
  questionNumber: string;
  label: string;
  value: string;
  options: ChoiceOption[];
  onChange: (value: string) => void;
};

export type ChoiceOption = {
  value: string;
  label: string;
};

export type ReviewCopy = {
  eyebrow: string;
  title: string;
  introDescription: string;
  loading: string;
  loadingHint: string;
  unavailableEyebrow: string;
  unavailableTitle: string;
  targetLabel: string;
  rewardNotice: string;
  newsletterConsentLabel: string;
  newsletterConsentDescription: string;
  newsletterAlreadyConsented: string;
  satisfactionLabel: (context: ReviewContext) => string;
  playExperienceLabel: string;
  inflowLabel: string;
  inflowOtherLabel: string;
  inflowOtherPlaceholder: string;
  recommendationTargetLabel: string;
  charmPointLabel: string;
  charmPointPlaceholder: string;
  sequelInterestLabel: string;
  additionalCommentLabel: string;
  additionalCommentPlaceholder: string;
  containsSpoilersLabel: string;
  containsSpoilersDescription: string;
  submitIdle: string;
  submitEdit: string;
  submitLoading: string;
  submitProgress: string[];
  submitWaitShort: string;
  submitWaitLong: string;
  submitSuccess: string;
  modalEyebrow: string;
  modalTitle: string;
  modalClose: string;
  rewardOptOutWarningEyebrow: string;
  rewardOptOutWarningTitle: string;
  rewardOptOutWarningMessage: string;
  rewardOptOutWarningConfirm: string;
  rewardOptOutWarningCancel: string;
  optionalQuestionNumber: string;
  rewardSuccess: (previous: number | null, next: number | null, delta: number | null) => string;
  rewardAlready: string;
  rewardSkipped: string;
  rewardFailed: string;
  validationSatisfaction: string;
  missingLink: string;
  contextNotFound: string;
  invalidLink: string;
  contextLoadFailed: string;
  contextLoadFailedShort: string;
  submitFailedRetry: string;
  submitInvalid: string;
  submitFailed: string;
  submitFailedShort: string;
  botBlockedTitle: string;
  botBlockedMessage: string;
  contextTitle: (context: ReviewContext) => string;
};
