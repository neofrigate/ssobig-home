import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import PlayroomHeroActions from "@/app/playroom/PlayroomHeroActions";
import PlayroomHtmlFrame from "@/app/playroom/PlayroomHtmlFrame";
import PlayroomReviewList, {
  type PlayroomReviewListItem,
} from "@/app/playroom/PlayroomReviewList";
import {
  localeToCanonicalPath,
  normalizePlayroomSiteLocale,
} from "@/app/playroom/playroomSiteLocale";

import { type PageProps } from "./_lib/detailTypes";
import { DETAIL_UI_COPY } from "./_lib/detailCopy";
import {
  fetchPlayroomTemplateDetail,
  fetchPlayroomTemplateSummary,
} from "./_lib/detailApi";
import {
  resolvePlayroomAssetUrl,
  getToolTemplateAssets,
  toolTemplateIsDarkMode,
  pickTemplateString,
  pickTemplateNumber,
  describeThemeColor,
  formatPlayroomPlayerRange,
  formatPlayroomTime,
} from "./_lib/detailTemplate";
import {
  isTemplateReviewSpoilerHidden,
  fetchPlayroomReviewSummary,
} from "./_lib/detailReviews";
import {
  buildPercent,
  getRecommendationCopy,
  buildQuadrantNarrative,
} from "./_lib/detailRecommendation";
import {
  renderTextDescription,
  hexToRgbaString,
  getContrastingTextColor,
  formatReviewDate,
  getSatisfactionMeta,
} from "./_lib/detailFormat";
import {
  RecommendationQuadrantChart,
} from "./_components/RecommendationQuadrantChart";

async function loadDetail(params: PageProps["params"]) {
  const { locale, gameSettingsId: routeGameSettingsId } = await params;
  // Route params retain URL encoding, while the API expects the original work ID.
  let gameSettingsId: string;
  try {
    gameSettingsId = decodeURIComponent(routeGameSettingsId);
  } catch {
    notFound();
  }
  const normalizedLocale = normalizePlayroomSiteLocale(locale);
  if (!normalizedLocale) {
    notFound();
  }

  const item = await fetchPlayroomTemplateDetail(normalizedLocale, gameSettingsId);
  if (!item) {
    notFound();
  }

  return { item, normalizedLocale, gameSettingsId };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { item, normalizedLocale, gameSettingsId } = await loadDetail(params);
  const title = item.title;
  const url = `/playroom/${normalizedLocale}/${encodeURIComponent(gameSettingsId)}`;
  return {
    title: { absolute: `${title} | ssobig` },
    description: item.description,
    alternates: { canonical: url },
    openGraph: { title, description: item.description, url },
  };
}

export default async function PlayroomGameDetailPage({ params }: PageProps) {
  const { item, normalizedLocale, gameSettingsId } = await loadDetail(params);
  const summaryItem = await fetchPlayroomTemplateSummary(
    normalizedLocale,
    gameSettingsId,
    item.ssobig_tool_template_id,
  );
  const reviewSummary = await fetchPlayroomReviewSummary(item.ssobig_tool_template_id);
  const assets = getToolTemplateAssets(summaryItem, item);

  const detailHtml = String(item.detail_description_html || "").trim();
  const detailText = String(
    item.detail_description || item.description || "",
  ).trim();
  const detailFormat = String(item.detail_description_format || "text")
    .trim()
    .toLowerCase();
  const shouldRenderHtml = detailFormat === "html" && detailHtml;
  const backHref = localeToCanonicalPath(normalizedLocale);
  const dt = DETAIL_UI_COPY[normalizedLocale];
  const posterImageUrl = resolvePlayroomAssetUrl(assets.posterImageUrl);
  const backgroundImageUrl = resolvePlayroomAssetUrl(assets.backgroundImageUrl);
  const themeColor = describeThemeColor(assets.themeColor);
  const heroAccentColor = themeColor.hex || "#009788";
  const isDarkMode = toolTemplateIsDarkMode(summaryItem, item);
  const heroTextClass = isDarkMode ? "text-white" : "text-black";
  const heroOverlayColor = isDarkMode
    ? "rgba(0,0,0,0.6)"
    : "rgba(255,255,255,0.6)";
  const heroBackgroundStyle = backgroundImageUrl
    ? {
        backgroundImage: `linear-gradient(180deg, ${heroOverlayColor}, ${heroOverlayColor}), url("${backgroundImageUrl}")`,
      }
    : {
        backgroundImage:
          "linear-gradient(180deg, rgba(201,226,255,0.95), rgba(235,244,255,0.95))",
      };
  const credit = pickTemplateString(
    String(item.credit ?? "").trim(),
    String(summaryItem?.credit ?? "").trim(),
    item.price_label,
    summaryItem?.price_label,
  );
  const heroCreditText = credit === "무료" ? dt.free : credit.replace(/^(\d+)\s*토큰$/, (_, count: string) => dt.tokens(count));
  const players = formatPlayroomPlayerRange(item, summaryItem);
  const minutes = formatPlayroomTime(item, summaryItem);
  const heroPlayerText = players ? dt.players(players) : "-";
  const heroTimeText = minutes ? dt.minutes(minutes) : "-";
  const heroRatingText =
    reviewSummary.rating?.toFixed(1) ||
    (pickTemplateNumber(item.rating_average, summaryItem?.rating_average)
      ? pickTemplateNumber(item.rating_average, summaryItem?.rating_average).toFixed(1)
      : "-");
  const ratedResponseCount =
    reviewSummary.excellentCount +
    reviewSummary.okayCount +
    reviewSummary.notForMeCount;
  const excellentPercent = buildPercent(
    reviewSummary.excellentCount,
    ratedResponseCount,
  );
  const okayPercent = buildPercent(reviewSummary.okayCount, ratedResponseCount);
  const notForMePercent = buildPercent(
    reviewSummary.notForMeCount,
    ratedResponseCount,
  );
  const accentTrackColor = hexToRgbaString(heroAccentColor, 0.14);
  const recommendationCopy = getRecommendationCopy(normalizedLocale);
  const recommendationNarrative = buildQuadrantNarrative(
    reviewSummary.quadrant,
    normalizedLocale,
  );
  const reviewListItems: PlayroomReviewListItem[] = reviewSummary.reviews.map(
    (review) => {
      const meta = getSatisfactionMeta(review.satisfactionLabel, dt);

      return {
        id: review.id,
        nickname: review.nickname || dt.anonymous,
        localeLabel: dt.localeLabel,
        satisfactionText: meta.text,
        satisfactionEmoji: meta.emoji,
        dateLabel: formatReviewDate(review.sentTime),
        comment: review.comment,
        spoilerHidden: isTemplateReviewSpoilerHidden(review),
      };
    },
  );
  const ctaHref =
    pickTemplateString(item.destination_url, summaryItem?.destination_url) ||
    backHref;
  const ctaIsExternal = !ctaHref.startsWith("/");
  const ctaTextColor = getContrastingTextColor(heroAccentColor);

  return (
    <main lang={normalizedLocale === "kr" ? "ko" : normalizedLocale} className="min-h-screen bg-[linear-gradient(180deg,#fffdf8_0%,#ffffff_26%,#f8fafc_100%)] pb-[calc(env(safe-area-inset-bottom)+96px)] md:pb-[calc(env(safe-area-inset-bottom)+112px)]">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 py-6 md:px-6 md:py-10">
        <section className="overflow-hidden rounded-[30px] bg-[#f8f8f8] shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
          <div
            className="flex min-h-[253px] flex-col gap-4 bg-cover bg-center bg-no-repeat p-5"
            style={heroBackgroundStyle}
          >
            <PlayroomHeroActions
              backHref={backHref}
              isDarkMode={isDarkMode}
              shareLabel={dt.share}
              backLabel={dt.backToList}
              title={item.title}
              shareUrl={ctaHref}
            />

            <div className="grid grid-cols-[123px_minmax(0,1fr)] gap-6 px-3">
              <div className="relative h-[173px] w-[123px] overflow-hidden rounded-[12px] bg-white shadow-[0_0_20px_rgba(255,255,255,0.4)]">
                {posterImageUrl ? (
                  <Image
                    src={posterImageUrl}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="123px"
                    unoptimized={posterImageUrl.startsWith("http")}
                    priority
                  />
                ) : null}
              </div>

              <div className="flex min-h-[173px] flex-col">
                <div className="flex flex-1 flex-col gap-[10px] py-3">
                  <h1
                    className={`text-[24px] font-bold leading-[34px] tracking-[-0.025em] ${heroTextClass}`}
                  >
                    {item.title}
                  </h1>

                  <div
                    className={`inline-flex items-center gap-[2.4px] text-[14.4px] font-normal leading-6 tracking-[-0.025em] ${heroTextClass}`}
                  >
                    <span className="inline-flex h-[17px] w-[17px] items-center justify-center">
                      <svg
                        viewBox="0 0 17 17"
                        role="presentation"
                        focusable="false"
                        className="h-[17px] w-[17px] fill-current stroke-current"
                      >
                        <path
                          d="M9.34948 1.57422L8.24546 6.75123H14.9609L7.45692 15.2242L8.5683 10.0348H1.83594L9.34948 1.57422Z"
                          strokeWidth="1.2"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span>{heroCreditText || "-"}</span>
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-3">
                  {[
                    {
                      value: heroRatingText,
                      icon: (
                        <path d="M12 3.6l2.49 5.05 5.58.81-4.03 3.93.95 5.55L12 16.32 7.01 18.94l.95-5.55L3.93 9.46l5.58-.81L12 3.6Z" />
                      ),
                    },
                    {
                      value: heroPlayerText,
                      icon: (
                        <path d="M12 4.75a3.75 3.75 0 1 1 0 7.5 3.75 3.75 0 0 1 0-7.5Zm0 9c4.92 0 8 2.44 8 5.25a1 1 0 1 1-2 0c0-1.33-2.12-3.25-6-3.25s-6 1.92-6 3.25a1 1 0 1 1-2 0c0-2.81 3.08-5.25 8-5.25Z" />
                      ),
                    },
                    {
                      value: heroTimeText,
                      icon: (
                        <path d="M9 2.75a1 1 0 0 1 1 1v.5h4v-.5a1 1 0 1 1 2 0v1.11a8.25 8.25 0 1 1-8 0V3.75a1 1 0 0 1 1-1Zm3 4a6.25 6.25 0 1 0 0 12.5 6.25 6.25 0 0 0 0-12.5Zm0 2.5a1 1 0 0 1 1 1v2.34l1.66 1.66a1 1 0 1 1-1.41 1.41l-1.96-1.95A1 1 0 0 1 11 13v-2.75a1 1 0 0 1 1-1Z" />
                      ),
                    },
                  ].map((metaCard) => (
                    <div
                      key={metaCard.value}
                      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center gap-1 rounded-[12px] px-1 py-2 text-white backdrop-blur-[10px]"
                      style={{ backgroundColor: heroAccentColor }}
                    >
                      <span className="inline-flex h-5 w-5 items-center justify-center">
                        <svg
                          viewBox="0 0 24 24"
                          role="presentation"
                          focusable="false"
                          className="h-5 w-5 fill-current"
                        >
                          {metaCard.icon}
                        </svg>
                      </span>
                      <span className='min-w-full text-center font-["210_OmniGothic_Condensed","Pretendard","Apple_SD_Gothic_Neo",sans-serif] text-[14px] leading-[1.2] tracking-[0.02em]'>
                        {metaCard.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#f8f8f8]">
            <div className="flex flex-col gap-2">
              {reviewSummary.responseCount > 0 ? (
                <section className="bg-white p-5">
                  <p
                    className="mb-3 text-[12px] font-semibold leading-[18px] tracking-[-0.025em]"
                    style={{ color: heroAccentColor }}
                  >
                    {recommendationCopy.response(reviewSummary.responseCount)}
                  </p>
                  <div className="grid grid-cols-[minmax(0,1fr)_142px] gap-[10px]">
                    <div className="flex min-w-0 flex-col justify-center gap-2 text-[#333333]">
                      <h2 className="m-0 whitespace-pre-wrap text-[18px] font-semibold leading-[26px] tracking-[-0.025em]">
                        {recommendationNarrative.headline}
                      </h2>
                      <div className="text-[14px] font-normal leading-[20px] tracking-[-0.025em]">
                        {recommendationNarrative.lines.map((line) => (
                          <p key={line} className="m-0">
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center justify-center">
                      <RecommendationQuadrantChart
                        accentColor={heroAccentColor}
                        quadrant={reviewSummary.quadrant}
                        locale={normalizedLocale}
                      />
                    </div>
                  </div>
                </section>
              ) : null}

              <div className="bg-white p-5">
                {shouldRenderHtml ? (
                  <PlayroomHtmlFrame
                    lang={normalizedLocale === "kr" ? "ko" : normalizedLocale}
                    html={detailHtml}
                    messageKey={`${normalizedLocale}:${gameSettingsId}`}
                    title={`${item.title} ${dt.detailSuffix}`}
                  />
                ) : (
                  renderTextDescription(detailText)
                )}
              </div>

              {(ratedResponseCount > 0 || reviewSummary.reviews.length > 0) ? (
                <section className="bg-white p-5">
                  <div className="flex flex-col gap-8">
                    {ratedResponseCount > 0 ? (
                      <div className="flex items-center justify-center gap-3 py-3">
                        <p className="min-w-0 flex-1 text-center text-[32px] font-bold leading-[42px] tracking-[-0.025em] text-[#333333]">
                          ⭐️ {reviewSummary.rating?.toFixed(1) || "-"}
                        </p>
                        <div className="flex min-w-0 flex-1 flex-col items-start">
                          {[
                            { emoji: "😍", percent: excellentPercent },
                            { emoji: "🙂", percent: okayPercent },
                            { emoji: "🥲", percent: notForMePercent },
                          ].map((item) => (
                            <div
                              key={`${item.emoji}:${item.percent}`}
                              className="flex w-full items-center gap-[10px] px-1 py-[2px]"
                            >
                              <span className="shrink-0 text-[18px] leading-[26px]">
                                {item.emoji}
                              </span>
                              <div
                                className="flex min-w-0 flex-1 items-center overflow-hidden rounded-full"
                                style={{ backgroundColor: accentTrackColor }}
                              >
                                <div
                                  className="h-[6px] shrink-0 rounded-full"
                                  style={{
                                    backgroundColor: heroAccentColor,
                                    width: `${item.percent}%`,
                                  }}
                                />
                                <div className="h-[6px] min-w-0 flex-1" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {reviewSummary.reviews.length > 0 ? (
                      <PlayroomReviewList
                        reviews={reviewListItems}
                        accentColor={heroAccentColor}
                        loadMoreLabel={dt.loadingMoreReviews}
                        spoilerLabel={dt.showSpoiler}
                      />
                    ) : null}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-30 px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4">
        <div className="mx-auto w-full max-w-[720px] md:max-w-[600px]">
          <a
            href={ctaHref}
            target={ctaIsExternal ? "_blank" : undefined}
            rel={ctaIsExternal ? "noopener noreferrer" : undefined}
            className="flex h-[56px] w-full items-center justify-center rounded-[100px] px-6 text-base font-bold transition-[filter,transform] md:text-lg md:hover:brightness-95"
            style={{
              backgroundColor: heroAccentColor,
              color: ctaTextColor,
            }}
          >
            {dt.playNow}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="ml-2 h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </a>
        </div>
      </div>
    </main>
  );
}
