import {
  type PlayroomReviewSummary,
  type RecommendationQuadrantKey,
} from "./detailTypes";

export function buildPercent(count: number, total: number) {
  if (count <= 0 || total <= 0) return 0;
  return Math.round((count / total) * 100);
}

export function previewLocaleGroup(locale: string) {
  const text = String(locale || "").trim();
  if (text === "ja_JP" || /^ja(?:[_-]|$)/i.test(text)) return "ja";
  if (text === "en_US" || /^en(?:[_-]|$)/i.test(text)) return "en";
  if (text === "zh_CN" || /^zh(?:[_-]|$)/i.test(text)) return "zh";
  return "ko";
}

export function getRecommendationCopy(locale: string) {
  const group = previewLocaleGroup(locale);
  const axis = {
    ko: { experienced: "경험자", beginner: "입문자", immersion: "몰입", deduction: "추리" },
    ja: { experienced: "経験者", beginner: "初心者", immersion: "没入", deduction: "推理" },
    en: { experienced: "Experienced", beginner: "Beginner", immersion: "Immersion", deduction: "Deduction" },
    zh: { experienced: "熟练者", beginner: "新手", immersion: "沉浸", deduction: "推理" },
  };
  const response = {
    ko: (count: number) => `${count}명이 응답했어요!`,
    ja: (count: number) => `${count}人が回答しました！`,
    en: (count: number) => `${count} players responded!`,
    zh: (count: number) => `已有${count}人参与回答！`,
  };
  const narratives: Record<string, Record<RecommendationQuadrantKey, { headline: string; lines: string[] }>> = {
    ko: {
      "beginner-immersion": {
        headline: "순수 몰입러에게 추천한대요!",
        lines: ["입문하기 좋은 작품이에요!", "서사에 몰입하기 좋은 작품이에요!"],
      },
      "beginner-deduction": {
        headline: "추리 입문자에게 추천한대요!",
        lines: ["입문하기 좋은 작품이에요!", "단서로 추리하는 재미가 있는 작품이에요!"],
      },
      "experienced-immersion": {
        headline: "몰입 마니아에게 추천한대요!",
        lines: ["경험자가 플레이하기 좋은 작품이에요!", "서사에 몰입하기 좋은 작품이에요!"],
      },
      "experienced-deduction": {
        headline: "추리 경험자에게 추천한대요!",
        lines: ["경험자가 플레이하기 좋은 작품이에요!", "치밀한 추리가 필요한 작품이에요!"],
      },
    },
    ja: {
      "beginner-immersion": {
        headline: "没入好きの初心者に\nおすすめです！",
        lines: ["初めてでも遊びやすい\n作品です！", "物語への没入感を\n楽しみやすい作品です！"],
      },
      "beginner-deduction": {
        headline: "推理好きの初心者に\nおすすめです！",
        lines: ["初めてでも遊びやすい\n作品です！", "手がかりをたどる推理の\n面白さがある作品です！"],
      },
      "experienced-immersion": {
        headline: "没入好きの経験者に\nおすすめです！",
        lines: ["経験者が遊びやすい\n作品です！", "物語への没入感を\n楽しみやすい作品です！"],
      },
      "experienced-deduction": {
        headline: "推理好きの経験者に\nおすすめです！",
        lines: ["経験者が遊びやすい\n作品です！", "緻密な推理を\n楽しめる作品です！"],
      },
    },
    en: {
      "beginner-immersion": {
        headline: "Recommended for beginner immersion fans!",
        lines: ["A great pick for first-time players!", "A great pick if you love immersive storytelling!"],
      },
      "beginner-deduction": {
        headline: "Recommended for beginner sleuths!",
        lines: ["A great pick for first-time players!", "A great pick if you enjoy clue-based deduction!"],
      },
      "experienced-immersion": {
        headline: "Recommended for immersion enthusiasts!",
        lines: ["A strong fit for experienced players!", "A great pick if you love immersive storytelling!"],
      },
      "experienced-deduction": {
        headline: "Recommended for experienced detectives!",
        lines: ["A strong fit for experienced players!", "A great pick if you enjoy intricate deduction!"],
      },
    },
    zh: {
      "beginner-immersion": {
        headline: "推荐给沉浸向新手！",
        lines: ["对新手也很友好！", "很适合享受剧情沉浸感的作品！"],
      },
      "beginner-deduction": {
        headline: "推荐给推理向新手！",
        lines: ["对新手也很友好！", "很适合享受线索推理乐趣的作品！"],
      },
      "experienced-immersion": {
        headline: "推荐给沉浸向老手！",
        lines: ["很适合有经验的玩家！", "很适合享受剧情沉浸感的作品！"],
      },
      "experienced-deduction": {
        headline: "推荐给推理向老手！",
        lines: ["很适合有经验的玩家！", "很适合体验缜密推理乐趣的作品！"],
      },
    },
  };

  return {
    axis: axis[group] || axis.ko,
    response: response[group] || response.ko,
    narratives: narratives[group] || narratives.ko,
  };
}

export function inferAxisFromLabel(label: string | null | undefined, axis: "x" | "y") {
  if (!label) return null;
  if (axis === "x") {
    if (label === "입문자") return 0.25;
    if (label === "경험자" || label === "고인물") return 0.75;
    return null;
  }
  if (label === "몰입") return 0.75;
  if (label === "추리") return 0.25;
  return null;
}

export function resolveQuadrantPoint(quadrant: PlayroomReviewSummary["quadrant"]) {
  const rawX =
    quadrant.hasX && quadrant.x != null
      ? Number(quadrant.x)
      : inferAxisFromLabel(quadrant.recommendationTop, "x");
  const rawY =
    quadrant.hasY && quadrant.y != null
      ? Number(quadrant.y)
      : inferAxisFromLabel(quadrant.charmTop, "y");

  if (rawX == null || rawY == null) {
    return null;
  }

  return {
    x: Math.max(0, Math.min(1, rawX || 0)),
    y: Math.max(0, Math.min(1, rawY || 0)),
  };
}

export function buildQuadrantNarrative(
  quadrant: PlayroomReviewSummary["quadrant"],
  locale: string,
) {
  const copy = getRecommendationCopy(locale);
  const point = resolveQuadrantPoint(quadrant);

  if (!point) {
    return copy.narratives["beginner-deduction"];
  }

  const isExperienced = point.x >= 0.5;
  const isImmersion = point.y >= 0.5;

  if (!isExperienced && isImmersion) {
    return copy.narratives["beginner-immersion"];
  }
  if (!isExperienced && !isImmersion) {
    return copy.narratives["beginner-deduction"];
  }
  if (isExperienced && isImmersion) {
    return copy.narratives["experienced-immersion"];
  }
  return copy.narratives["experienced-deduction"];
}
