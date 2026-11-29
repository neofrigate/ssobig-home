"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import type { PlayroomTemplateApiItem } from "./playroomApi";
import {
  localeToTemplateLocale,
  type PlayroomSiteLocale,
} from "./playroomSiteLocale";

import {
  type BannerData,
  type PlayroomCampaignBannerApiItem,
  type PlayroomTemplateGroups,
} from "./_lib/playroomPageTypes";
import { PLAYROOM_UI_COPY, PROMO_VIDEO_ID } from "./_lib/playroomPageCopy";
import {
  PLAYROOM_CAMPAIGN_API_URL,
  PLAYROOM_TEMPLATE_API_URL,
  FALLBACK_BANNERS,
  mapCampaignBanner,
  emptyTemplateGroups,
  groupPlayroomTemplates,
} from "./_lib/playroomPageData";
import { TrackedLink } from "./_components/PlayroomTrackedLink";
import {
  ContentRow,
  TemplateRowLoading,
} from "./_components/PlayroomContentRow";

export default function PlayroomPage({
  locale = "kr",
}: {
  locale?: PlayroomSiteLocale;
}) {
  const t = PLAYROOM_UI_COPY[locale];
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [isFooterOpen, setIsFooterOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<{ locale: PlayroomSiteLocale; banners: BannerData[] }>();
  const banners = campaigns?.locale === locale ? campaigns.banners : locale === "kr" ? FALLBACK_BANNERS : [];
  const [templateGroups, setTemplateGroups] =
    useState<PlayroomTemplateGroups>(emptyTemplateGroups);
  const [isTemplateLoading, setIsTemplateLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCampaignBanners() {
      try {
        const response = await fetch(
          `${PLAYROOM_CAMPAIGN_API_URL}?locale=${encodeURIComponent(locale)}`,
          { cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(`Playroom campaign API failed: ${response.status}`);
        }
        const data = (await response.json()) as {
          items?: PlayroomCampaignBannerApiItem[];
        };
        const nextBanners = (data.items || [])
          .filter((item) => item.locale === localeToTemplateLocale(locale))
          .map(mapCampaignBanner);
        if (isMounted) {
          setCampaigns({ locale, banners: nextBanners });
          setCurrentBannerIndex(0);
        }
      } catch (error) {
        console.error("플레이룸 캠페인 배너 로드 실패:", error);
      }
    }

    async function loadPlayroomTemplates() {
      try {
        const response = await fetch(
          `${PLAYROOM_TEMPLATE_API_URL}?locale=${encodeURIComponent(locale)}`,
          {
            cache: "no-store",
          }
        );
        if (!response.ok) {
          throw new Error(`Playroom template API failed: ${response.status}`);
        }
        const data = (await response.json()) as {
          items?: PlayroomTemplateApiItem[];
        };
        const nextGroups = groupPlayroomTemplates(data.items || [], locale);
        if (isMounted) {
          setTemplateGroups(nextGroups);
          setIsTemplateLoading(false);
        }
      } catch (error) {
        console.error("플레이룸 노출 템플릿 로드 실패:", error);
        if (isMounted) {
          setTemplateGroups(emptyTemplateGroups());
          setIsTemplateLoading(false);
        }
      }
    }

    loadCampaignBanners();
    loadPlayroomTemplates();
    return () => {
      isMounted = false;
    };
  }, [locale]);

  useEffect(() => {
    if (currentBannerIndex >= banners.length) {
      setCurrentBannerIndex(0);
    }
  }, [banners.length, currentBannerIndex]);

  // 스와이프 핸들러
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 50) {
      // 왼쪽으로 스와이프 (다음)
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }

    if (touchStart - touchEnd < -50) {
      // 오른쪽으로 스와이프 (이전)
      setCurrentBannerIndex((prev) =>
        prev === 0 ? banners.length - 1 : prev - 1
      );
    }
  };

  // 자동 슬라이드
  useEffect(() => {
    if (banners.length < 2) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [banners.length]);

  return (
    <div className="min-h-screen bg-white">
      {/* 배너 섹션 - 슬라이드 */}
      {banners.length > 0 && <section className="pt-4 md:pt-6 pb-8 md:pb-12">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
          <div
            className="relative h-[350px] sm:h-[375px] md:h-[400px] lg:h-[450px] rounded-2xl md:rounded-3xl overflow-hidden"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {banners.map((banner, index) => (
              <TrackedLink
                key={index}
                href={banner.link}
                title={`${banner.title1} ${banner.title2}`}
                price={banner.subtitle}
                sourceArea="banner"
                className={`absolute inset-0 transition-opacity duration-700 cursor-pointer ${
                  index === currentBannerIndex
                    ? "opacity-100"
                    : "opacity-0 pointer-events-none"
                }`}
              >
                <div className="relative h-full">
                  {/* 배경 이미지 */}
                  <div className="absolute inset-0 z-0">
                    {/* 모바일 전용 이미지 */}
                    {banner.mobileImage && (
                      <Image
                        src={banner.mobileImage}
                        alt={banner.title1}
                        fill
                        className="object-cover sm:hidden"
                        priority={index === 0}
                        sizes="100vw"
                        unoptimized
                      />
                    )}
                    {/* 태블릿 이상 데스크톱 이미지 */}
                    <Image
                      src={banner.bgImage}
                      alt={banner.title1}
                      fill
                      className={`object-cover ${
                        banner.mobileImage ? "hidden sm:block" : ""
                      }`}
                      priority={index === 0}
                      sizes="100vw"
                      unoptimized
                    />
                  </div>

                  {/* 배너 콘텐츠 - 텍스트 애니메이션 */}
                  <div className="relative z-10 h-full flex flex-col justify-end p-6 md:p-12">
                    <div
                      className={`max-w-2xl mb-2 md:mb-0 transition-all duration-700 ${
                        index === currentBannerIndex
                          ? "opacity-100 translate-y-0 delay-200"
                          : "opacity-0 translate-y-4"
                      }`}
                    >
                      <h2 className="text-[24px] sm:text-[28px] md:text-[32px] lg:text-[36px] font-bold text-white leading-tight">
                        {banner.title1}
                      </h2>
                      <h2 className="text-[24px] sm:text-[28px] md:text-[32px] lg:text-[36px] font-bold text-white mb-3 md:mb-4 leading-tight">
                        {banner.title2}
                      </h2>
                      <p className="text-[14px] sm:text-[15px] md:text-base lg:text-lg text-white/80">
                        {banner.subtitle}
                      </p>
                    </div>
                  </div>
                </div>
              </TrackedLink>
            ))}

            {banners.length > 1 && [-1, 1].map((step) => (
              <button
                key={step}
                type="button"
                aria-label={step < 0 ? t.previousBanner : t.nextBanner}
                onClick={() => setCurrentBannerIndex((index) => (index + step + banners.length) % banners.length)}
                className={`absolute top-1/2 z-20 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:pointer-fine:flex ${step < 0 ? "left-4" : "right-4"}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-6">
                  <path d={step < 0 ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
                </svg>
              </button>
            ))}

            {/* 인디케이터 */}
            <div className="absolute bottom-4 md:bottom-6 right-6 md:right-12 z-20 flex gap-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentBannerIndex(index);
                  }}
                  className={`h-2 rounded-full transition-all ${
                    index === currentBannerIndex
                      ? "bg-white w-8"
                      : "bg-white/50 w-2"
                  }`}
                  aria-label={t.bannerIndicator(index + 1)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>}

      {isTemplateLoading && <TemplateRowLoading locale={locale} />}

      {!isTemplateLoading && templateGroups.story_mystery.length > 0 && (
        <ContentRow
          title={t.storyMystery}
          items={templateGroups.story_mystery}
        />
      )}

      {!isTemplateLoading && templateGroups.friends.length > 0 && (
        <ContentRow
          title={t.playWithFriends}
          cardSize="small"
          mobileGap={12}
          imageFit="cover"
          items={templateGroups.friends}
        />
      )}

      {/* 소개 영상 */}
      {PROMO_VIDEO_ID[locale] && (
        <section className="py-8 md:py-12">
          <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/${PROMO_VIDEO_ID[locale]}`}
                title="SSOBIG PLAYROOM"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </div>
        </section>
      )}

      {/* 푸터 */}
      <footer className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6">
          <div className="text-gray-500 text-xs leading-relaxed">
            {/* 상단: 회사명 + SNS 버튼들 */}
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-gray-700 text-base">
                {t.companyName}
              </p>
              <div className="flex items-center gap-2">
                {/* 인스타그램 */}
                <a
                  href="https://www.instagram.com/ssobig_official/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors flex items-center justify-center"
                  aria-label={t.instagram}
                >
                  <svg
                    className="w-5 h-5 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                {/* 유튜브 */}
                <a
                  href="https://www.youtube.com/@ssobig"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 transition-colors flex items-center justify-center"
                  aria-label={t.youtube}
                >
                  <svg
                    className="w-5 h-5 text-gray-600"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* 사업자 정보 토글 */}
            <button
              onClick={() => setIsFooterOpen(!isFooterOpen)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-2"
            >
              <span className="text-xs font-medium">{t.businessInfo}</span>
              <svg
                className={`w-4 h-4 transition-transform duration-300 ${
                  isFooterOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* 펼쳐지는 상세 정보 */}
            <div
              className={`overflow-hidden transition-all duration-300 ${
                isFooterOpen ? "max-h-[300px] mb-4" : "max-h-0"
              }`}
            >
              <div className="pt-2 pb-3">
                <p className="mb-1">{t.ceo}</p>
                <p className="mb-1">{t.businessNumber}</p>
                <p className="mb-1">{t.phone}</p>
                <p className="mb-1">E-mail : ssobigstudio@gmail.com</p>
                <p className="mb-1">{t.salesRegistration}</p>
                <p>{t.address}</p>
              </div>
            </div>

            {/* 약관 링크 - 항상 표시 */}
            <p className="text-gray-400 pt-3">
              <Link
                href={locale === "kr" ? "/privacy_policy.html" : `/legal/${locale}/privacy_policy.html`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-600 underline"
              >
                {t.privacyPolicy}
              </Link>
              <span className="mx-2">|</span>
              <Link
                href={locale === "kr" ? "/terms_of_service.html" : `/legal/${locale}/terms_of_service.html`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-600 underline"
              >
                {t.termsOfService}
              </Link>
              <span className="mx-2">|</span>
              <Link
                href={locale === "kr" ? "/refund_policy.html" : `/legal/${locale}/refund_policy.html`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-600 underline"
              >
                {t.refundPolicy}
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
