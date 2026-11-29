"use client";

import Image from "next/image";
import { type PlayroomSiteLocale } from "../playroomSiteLocale";

import {
  type ContentCardProps,
  type ContentRowProps,
} from "../_lib/playroomPageTypes";
import { PLAYROOM_UI_COPY } from "../_lib/playroomPageCopy";
import { TrackedLink } from "./PlayroomTrackedLink";

export function formatRatingLabel(rating: number | undefined) {
  if (!rating) return "";
  return `⭐️${rating.toFixed(1)}`;
}

export function ContentCard({
  image,
  title,
  description,
  rating,
  players,
  duration,
  price,
  link,
  templateId,
  cardSize = "large",
  imageFit = "cover",
}: ContentCardProps) {
  const metadata = [formatRatingLabel(rating), players, duration].filter(
    (value): value is string => Boolean(value),
  );
  // 모바일/태블릿 너비 계산 (< md)
  // Large: 2.5개 (gap 16px 기준) -> 모바일: calc(40vw - 22px), 태블릿: calc(32vw - 14px)
  // Small: 3.2개 (gap 12px 기준) -> 모바일: calc(31.25vw - 18px), 태블릿: calc(24vw - 10px)
  const mobileClass =
    cardSize === "large"
      ? "w-[calc(40vw-22px)] sm:w-[calc(32vw-14px)]"
      : "w-[calc(31.25vw-18px)] sm:w-[calc(24vw-10px)]";

  // 데스크톱 너비 계산 (>= md)
  // Large: 4개 (gap 20px/24px) -> MD: calc(25% - 15px), LG: calc(25% - 18px)
  // Small: 5개 (gap 18px/22px) -> MD: calc(20% - 14px), LG: calc(20% - 17px)
  const desktopClass =
    cardSize === "large"
      ? "md:w-[calc(25%-15px)] lg:w-[calc(25%-18px)]"
      : "md:w-[calc(20%-14px)] lg:w-[calc(20%-17px)]";

  return (
    <>
      {/* 모바일 버전 - 오프라인 스타일 */}
      <TrackedLink
        href={link}
        title={title}
        price={price}
        templateId={templateId}
        sourceArea="card"
        className={`md:hidden flex flex-col items-center flex-shrink-0 group ${mobileClass}`}
      >
        <div className="relative w-full aspect-[3/4] mb-4 rounded-lg overflow-hidden transition-opacity group-hover:opacity-90 bg-gray-100">
          <Image
            src={image}
            alt={title}
            fill
            unoptimized
            style={{ objectFit: imageFit }}
            sizes="(max-width: 640px) 40vw, 30vw"
            className="rounded-lg"
          />
        </div>
        {metadata.length > 0 && (
          <div className="mb-2 w-full text-left flex flex-wrap gap-1">
            {metadata.map((label) => (
              <span
                key={label}
                className="inline-block px-2 sm:px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-[10px] sm:text-xs font-medium"
              >
                {label}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-gray-900 text-base sm:text-lg font-bold mb-1 w-full text-left group-hover:underline">
          {title}
        </h3>
        <p className="text-gray-600 text-xs sm:text-sm text-left w-full whitespace-pre-wrap mb-2 line-clamp-2">
          {description}
        </p>
      </TrackedLink>

      {/* 태블릿/데스크톱 버전 - 기존 스타일 */}
      <TrackedLink
        href={link}
        title={title}
        price={price}
        templateId={templateId}
        sourceArea="card"
        className={`hidden md:block group flex-shrink-0 cursor-pointer ${desktopClass}`}
      >
        <div className="relative aspect-[3/4] rounded-lg overflow-hidden mb-3 bg-gray-100">
          <Image
            src={image}
            alt={title}
            fill
            unoptimized
            style={{ objectFit: imageFit }}
            className="transition-transform duration-300 group-hover:scale-110"
            sizes={
              cardSize === "large"
                ? "(min-width: 1024px) 25vw, 33vw"
                : "(min-width: 1024px) 20vw, 25vw"
            }
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        </div>
        {metadata.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1">
            {metadata.map((label) => (
              <span
                key={label}
                className="inline-block px-2 md:px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-[10px] md:text-xs font-medium"
              >
                {label}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-gray-900 font-bold text-base md:text-lg lg:text-xl mb-1 truncate">
          {title}
        </h3>
        <div className="text-xs md:text-sm lg:text-base">
          <p className="text-gray-600 line-clamp-2 whitespace-pre-wrap">
            {description}
          </p>
        </div>
      </TrackedLink>
    </>
  );
}

export function ContentRow({
  title,
  description,
  items,
  cardSize = "large",
  mobileGap = 16,
  imageFit = "cover",
}: ContentRowProps) {
  return (
    <section className="py-6 md:py-8">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <h2 className="text-gray-900 text-[18px] sm:text-[22px] md:text-[26px] lg:text-[28px] font-bold mb-4 md:mb-6">
          {title}
        </h2>
        {description && (
          <p className="text-gray-600 text-sm md:text-base lg:text-lg mb-4 md:mb-6">
            {description}
          </p>
        )}
        {/* 모바일: 항목이 많으면 다음 줄로 내려가는 wrap 뷰 */}
        <div className="md:hidden pb-4">
          <div className="flex flex-wrap" style={{ gap: `${mobileGap}px` }}>
            {items.map((item, index) => (
              <ContentCard
                key={index}
                image={item.image}
                title={item.title}
                description={item.description}
                rating={item.rating}
                players={item.players}
                duration={item.duration}
                price={item.price}
                link={item.link}
                templateId={item.templateId}
                cardSize={cardSize}
                imageFit={imageFit}
              />
            ))}
          </div>
        </div>
        {/* 태블릿/데스크톱: 항목이 많으면 다음 줄로 내려가는 wrap 뷰 */}
        <div className="hidden md:block pb-4">
          <div
            className={`flex flex-wrap w-full ${
              cardSize === "small"
                ? "gap-[18px] lg:gap-[22px]"
                : "gap-5 lg:gap-6"
            }`}
          >
            {items.map((item, index) => (
              <ContentCard
                key={index}
                image={item.image}
                title={item.title}
                description={item.description}
                rating={item.rating}
                players={item.players}
                duration={item.duration}
                price={item.price}
                link={item.link}
                templateId={item.templateId}
                cardSize={cardSize}
                imageFit={imageFit}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function TemplateRowLoading({ locale = "kr" }: { locale?: PlayroomSiteLocale }) {
  const t = PLAYROOM_UI_COPY[locale];
  const mobileSkeletons = Array.from({ length: 3 });
  const desktopSkeletons = Array.from({ length: 4 });

  return (
    <section className="py-6 md:py-8" aria-busy="true">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8">
        <div className="mb-4 md:mb-6">
          <h2 className="text-gray-900 text-[18px] sm:text-[22px] md:text-[26px] lg:text-[28px] font-bold">
            {t.loadingTemplates}
          </h2>
        </div>
        <div className="md:hidden pb-4">
          <div className="flex flex-wrap gap-4">
            {mobileSkeletons.map((_, index) => (
              <div
                key={index}
                className="w-[calc(40vw-22px)] sm:w-[calc(32vw-14px)] flex-shrink-0 animate-pulse"
              >
                <div className="w-full aspect-[3/4] mb-4 rounded-lg bg-gray-100" />
                <div className="flex gap-1 mb-2">
                  <div className="h-5 w-14 rounded-full bg-gray-100" />
                  <div className="h-5 w-16 rounded-full bg-gray-100" />
                </div>
                <div className="h-5 w-4/5 rounded bg-gray-100 mb-2" />
                <div className="h-4 w-full rounded bg-gray-100" />
              </div>
            ))}
          </div>
        </div>
        <div className="hidden md:block pb-4">
          <div className="flex flex-wrap w-full gap-5 lg:gap-6">
            {desktopSkeletons.map((_, index) => (
              <div
                key={index}
                className="md:w-[calc(25%-15px)] lg:w-[calc(25%-18px)] flex-shrink-0 animate-pulse"
              >
                <div className="aspect-[3/4] rounded-lg bg-gray-100 mb-3" />
                <div className="flex gap-1 mb-2">
                  <div className="h-6 w-16 rounded-full bg-gray-100" />
                  <div className="h-6 w-20 rounded-full bg-gray-100" />
                </div>
                <div className="h-6 w-4/5 rounded bg-gray-100 mb-2" />
                <div className="h-5 w-full rounded bg-gray-100" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
