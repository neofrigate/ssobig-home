import {
  type ReviewRecord,
  type PlayroomReviewItem,
  type TemplateReviewModerationStatus,
  type PlayroomReviewSummary,
} from "./detailTypes";

export const QUALITY_SUPABASE_URL = "https://tlyioijsopxeegzfjlqe.supabase.co";

export const QUALITY_SUPABASE_KEY = "sb_publishable_AdEHgXPGJ2gKGVAjb7RYSg_YzUuT6jB";

export const QUALITY_SB_HEADERS = {
  apikey: QUALITY_SUPABASE_KEY,
  Authorization: `Bearer ${QUALITY_SUPABASE_KEY}`,
};

export function buildSupabaseUrl(path: string) {
  return new URL(path, QUALITY_SUPABASE_URL).toString();
}

export function simplifySatisfaction(value?: string | null) {
  const text = String(value || "").trim();
  if (!text) return null;
  if (text.includes("😍") || text.includes("🥰") || text.includes("🤩") || text.includes("최고")) {
    return "excellent" as const;
  }
  if (text.includes("🥲") || text.includes("😢") || text.includes("아쉬")) {
    return "notForMe" as const;
  }
  if (text.includes("🙂") || text.includes("😊") || text.includes("괜찮")) {
    return "okay" as const;
  }
  return null;
}

export function scoreSatisfaction(value?: string | null) {
  const simplified = simplifySatisfaction(value);
  if (simplified === "excellent") return 5;
  if (simplified === "okay") return 3;
  if (simplified === "notForMe") return 1;
  return 0;
}

export function normalizeComment(value?: string | null) {
  const trimmed = String(value || "").trim();
  if (!trimmed || trimmed === ".") return "";
  return trimmed;
}

export function normalizeReviewDistributionValue(
  value: string | null | undefined,
  kind: "recommendation" | "charm",
) {
  const text = String(value || "").trim();
  if (!text) return "";

  if (kind === "recommendation") {
    if (text.includes("입문")) return "입문자";
    if (text.includes("경험")) return "경험자";
    if (text.includes("고인물")) return "고인물";
    return "";
  }

  if (text.includes("몰입") || text.includes("연기") || text.includes("대화")) {
    return "몰입";
  }
  if (text.includes("추리") || text.includes("단서") || text.includes("범인")) {
    return "추리";
  }
  return "";
}

export function buildReviewCountMap(
  rows: ReviewRecord[],
  key: "recommendation_target" | "charm_point",
  kind: "recommendation" | "charm",
) {
  const raw: Record<string, number> = {};
  for (const row of rows) {
    const normalized = normalizeReviewDistributionValue(row[key], kind);
    if (!normalized) continue;
    raw[normalized] = (raw[normalized] || 0) + 1;
  }
  return raw;
}

export function getTopCountLabel(raw: Record<string, number>) {
  const entries = Object.entries(raw).sort((a, b) => b[1] - a[1]);
  return entries.length ? entries[0][0] : null;
}

export function normalizeTemplateReviewModerationStatus(
  value: unknown,
): TemplateReviewModerationStatus {
  const status = String(value || "visible").trim();
  if (
    status === "visible" ||
    status === "spoiler_hidden" ||
    status === "preview_hidden" ||
    status === "archived_abuse_spam"
  ) {
    return status;
  }
  return "visible";
}

export function isTemplateReviewPreviewHidden(review: Pick<ReviewRecord, "moderation_status">) {
  const status = normalizeTemplateReviewModerationStatus(
    review?.moderation_status,
  );
  return status === "preview_hidden" || status === "archived_abuse_spam";
}

export function isTemplateReviewSpoilerHidden(
  review: Pick<PlayroomReviewItem, "moderationStatus">,
) {
  return review.moderationStatus === "spoiler_hidden";
}

export async function fetchPlayroomReviewSummary(
  templateId: string,
): Promise<PlayroomReviewSummary> {
  if (!templateId) {
    return {
      rating: null,
      responseCount: 0,
      excellentCount: 0,
      okayCount: 0,
      notForMeCount: 0,
      reviews: [],
      quadrant: {
        x: null,
        y: null,
        hasX: false,
        hasY: false,
        recommendationTop: null,
        charmTop: null,
      },
    };
  }

  const response = await fetch(
    buildSupabaseUrl(
      `/rest/v1/reviews?template_id=eq.${encodeURIComponent(templateId)}&select=id,satisfaction,sent_time,nickname,additional_comment,recommendation_target,charm_point,moderation_status&order=sent_time.desc`
    ),
    {
      headers: QUALITY_SB_HEADERS,
      next: { revalidate: 30 },
    },
  );

  if (!response.ok) {
    return {
      rating: null,
      responseCount: 0,
      excellentCount: 0,
      okayCount: 0,
      notForMeCount: 0,
      reviews: [],
      quadrant: {
        x: null,
        y: null,
        hasX: false,
        hasY: false,
        recommendationTop: null,
        charmTop: null,
      },
    };
  }

  const records = (await response.json()) as ReviewRecord[];
  const validScores = records
    .map((record) => scoreSatisfaction(record.satisfaction))
    .filter((score) => score > 0);

  const excellentCount = records.filter(
    (record) => simplifySatisfaction(record.satisfaction) === "excellent",
  ).length;
  const okayCount = records.filter(
    (record) => simplifySatisfaction(record.satisfaction) === "okay",
  ).length;
  const notForMeCount = records.filter(
    (record) => simplifySatisfaction(record.satisfaction) === "notForMe",
  ).length;

  const reviews = records
    .filter((record) => !isTemplateReviewPreviewHidden(record))
    .map((record) => ({
      id: String(record.id || `${record.nickname || "익명"}:${record.sent_time || ""}`),
      nickname: String(record.nickname || "").trim(),
      comment: normalizeComment(record.additional_comment),
      satisfactionLabel: simplifySatisfaction(record.satisfaction),
      sentTime: String(record.sent_time || "").trim(),
      moderationStatus: normalizeTemplateReviewModerationStatus(
        record.moderation_status,
      ),
    }))
    .filter((record) => record.comment);

  const recommendationRaw = buildReviewCountMap(
    records,
    "recommendation_target",
    "recommendation",
  );
  const charmRaw = buildReviewCountMap(records, "charm_point", "charm");
  const beginnerCount = recommendationRaw["입문자"] || 0;
  const experiencedCount = recommendationRaw["경험자"] || 0;
  const veteranCount = recommendationRaw["고인물"] || 0;
  const recommendationTotal = beginnerCount + experiencedCount + veteranCount;
  const recommendationScore = recommendationTotal
    ? (beginnerCount * 0 + experiencedCount * 3 + veteranCount * 5) /
      recommendationTotal
    : null;
  const immersiveCount = charmRaw["몰입"] || 0;
  const mysteryCount = charmRaw["추리"] || 0;
  const charmTotal = immersiveCount + mysteryCount;
  const charmRatio = charmTotal ? immersiveCount / charmTotal : null;

  const rating = validScores.length
    ? Number(
        (
          validScores.reduce<number>((sum, score) => sum + score, 0) /
          validScores.length
        ).toFixed(1),
      )
    : null;

  return {
    rating,
    responseCount: records.length,
    excellentCount,
    okayCount,
    notForMeCount,
    reviews,
    quadrant: {
      x:
        recommendationScore == null
          ? null
          : Number((recommendationScore / 5).toFixed(3)),
      y: charmRatio == null ? null : Number(charmRatio.toFixed(3)),
      hasX: recommendationScore != null,
      hasY: charmRatio != null,
      recommendationTop: getTopCountLabel(recommendationRaw),
      charmTop: getTopCountLabel(charmRaw),
    },
  };
}
