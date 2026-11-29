import type { ReviewLanguage } from "../reviewLanguage";

import {
  type ReviewContext,
  type ExistingReview,
  type FormState,
} from "./reviewTypes";

export const INITIAL_FORM: FormState = {
  satisfaction: "",
  playExperience: "",
  inflowSource: "",
  inflowSourceOther: "",
  recommendationTarget: "",
  charmPoint: "",
  charmPointOther: "",
  sequelInterest: "",
  additionalComment: "",
  containsSpoilers: false,
  newsletterConsentOptIn: false,
};

export const SATISFACTION_VALUES = ["excellent", "okay", "poor"] as const;

export const PLAY_EXPERIENCE_VALUES = [
  "2~5회",
  "6회~15회",
  "16~25회",
  "26회 이상",
] as const;

export const INFLOW_VALUES = [
  "온라인 광고",
  "지인 추천",
  "텀블벅 펀딩",
] as const;

export const RECOMMENDATION_TARGET_VALUES = [
  "머더 미스터리가 처음인 '입문자'",
  "몇 번 해본 적 있는 '경험자'",
  "추리에 자신 있는 '고인물'",
] as const;

export const CHARM_POINT_OTHER_VALUE = "기타 답변 작성하기";

export const CHARM_POINT_VALUES = [
  "단서를 모아 범인을 추리하는 과정이 재밌었어요",
  "캐릭터가 되어 연기하고 대화하는 롤플레이가 재밌었어요",
  CHARM_POINT_OTHER_VALUE,
] as const;

export const SEQUEL_VALUES = [
  "네 무조건 플레이하고 싶습니다.",
  "주제나 스토리를 보고 결정할 것 같습니다.",
  "아니요, 이번 경험으로 충분합니다.",
] as const;

export const PREVIEW_GAME_ID = "__preview__";

export const PREVIEW_PLAYER_ID = "__preview__";

export const PREVIEW_LOGO_IMAGE_URL =
  "https://firebasestorage.googleapis.com/v0/b/ssobig.appspot.com/o/game%2Faaa426a0-97d8-11f0-9ae1-619db627eb2d%2Fuser%2FTJ2QsY6yffc0rQzSr5KZnF7kveh1%2F1758562519740_g6AWsgl2_%EB%A1%9C%EA%B3%A0_%EC%9D%B4%EB%AF%B8%EC%A7%80.png?alt=media&token=00149626-83af-4d64-9058-4c78580370f9";

export const PREVIEW_BACKGROUND_IMAGE_URL =
  "https://firebasestorage.googleapis.com/v0/b/ssobig.appspot.com/o/game%2Faaa426a0-97d8-11f0-9ae1-619db627eb2d%2Fuser%2FTJ2QsY6yffc0rQzSr5KZnF7kveh1%2F1758562330740_p6RGmlDn_%ED%95%98%EB%8A%983.jpg?alt=media&token=bcc6ddda-3f36-47c3-873b-fcc8e119bf47";

export function localPreviewContext(language: ReviewLanguage): ReviewContext {
  const copy = {
    ko: {
      title: "기억 속의 너 3447",
      nickname: "미리보기 플레이어",
    },
    en: {
      title: "Memory of You 3447",
      nickname: "Preview Player",
    },
    ja: {
      title: "記憶の中の君 3447",
      nickname: "プレビュープレイヤー",
    },
    zh: {
      title: "记忆中的你 3447",
      nickname: "预览玩家",
    },
  }[language];

  return {
    env: "staging",
    gameId: PREVIEW_GAME_ID,
    playerId: PREVIEW_PLAYER_ID,
    game: {
      id: PREVIEW_GAME_ID,
      title: copy.title,
      templateId: "preview-template",
      enterCode: "3447",
      imageUrl: "",
      posterImageUrl: "",
      backgroundImageUrl: PREVIEW_BACKGROUND_IMAGE_URL,
      logoImageUrl: PREVIEW_LOGO_IMAGE_URL,
      themeColor: 4278228616,
      isDarkMode: false,
    },
    player: {
      id: PREVIEW_PLAYER_ID,
      recordId: "preview-player-record",
      nickname: copy.nickname,
      number: 7,
      isBot: false,
      sex: "",
      name: "",
      phoneNumber: "",
      email: "",
      age: "",
    },
    existingReview: null,
  };
}

export function normalizeExistingSatisfaction(review: ExistingReview) {
  const code = review.satisfactionCode || review.satisfaction;
  const normalized = code.toLowerCase();
  if (normalized.includes("excellent") || review.satisfaction.includes("최고")) {
    return "excellent";
  }
  if (normalized.includes("okay") || review.satisfaction.includes("괜찮")) {
    return "okay";
  }
  if (normalized.includes("poor") || review.satisfaction.includes("아쉬")) {
    return "poor";
  }
  return "";
}

export function normalizeExistingChoice(
  value: string,
  options: readonly string[]
) {
  return options.includes(value) ? value : "";
}

export function normalizeExistingCharmPoint(review: ExistingReview) {
  const savedChoice = review.charmPointChoice || "";
  const savedOther = review.charmPointOther || "";
  const savedValue = review.charmPoint || "";
  if (CHARM_POINT_VALUES.includes(savedChoice as (typeof CHARM_POINT_VALUES)[number])) {
    return {
      charmPoint: savedChoice,
      charmPointOther:
        savedChoice === CHARM_POINT_OTHER_VALUE ? savedOther || savedValue : "",
    };
  }
  if (CHARM_POINT_VALUES.includes(savedValue as (typeof CHARM_POINT_VALUES)[number])) {
    return {
      charmPoint: savedValue,
      charmPointOther: "",
    };
  }
  if (savedValue) {
    return {
      charmPoint: CHARM_POINT_OTHER_VALUE,
      charmPointOther: savedOther || savedValue,
    };
  }
  return {
    charmPoint: "",
    charmPointOther: "",
  };
}

export function formFromExistingReview(review: ExistingReview | null | undefined): FormState {
  if (!review) return INITIAL_FORM;
  const charmPoint = normalizeExistingCharmPoint(review);
  return {
    satisfaction: normalizeExistingSatisfaction(review),
    playExperience: normalizeExistingChoice(review.playExperience, PLAY_EXPERIENCE_VALUES),
    inflowSource: normalizeExistingChoice(review.inflowSource, INFLOW_VALUES),
    inflowSourceOther: review.inflowSourceOther || "",
    recommendationTarget: normalizeExistingChoice(
      review.recommendationTarget,
      RECOMMENDATION_TARGET_VALUES
    ),
    charmPoint: charmPoint.charmPoint,
    charmPointOther: charmPoint.charmPointOther,
    sequelInterest: normalizeExistingChoice(review.sequelInterest, SEQUEL_VALUES),
    additionalComment: review.additionalComment || "",
    containsSpoilers: review.containsSpoilers === true,
    newsletterConsentOptIn: false,
  };
}
