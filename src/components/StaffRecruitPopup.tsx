"use client";

import { useMessages, useSiteLocale } from "@/utils/siteLocale";
import messages from "@/messages/offline";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { event as trackEvent } from "@/utils/gtag";
import {
  STAFF_RECRUIT_CHANNEL_MESSAGE,
  STAFF_RECRUIT_POPUP_CONFIG,
  STAFF_RECRUIT_POPUP_IMAGE_ALT,
  getKstDateKey,
  shouldShowStaffRecruitPopup,
} from "@/lib/staff-recruit-popup";

function readHiddenDate(): string | null {
  try {
    return window.localStorage.getItem(STAFF_RECRUIT_POPUP_CONFIG.storageKey);
  } catch {
    return null;
  }
}

function saveHiddenToday() {
  try {
    window.localStorage.setItem(
      STAFF_RECRUIT_POPUP_CONFIG.storageKey,
      getKstDateKey(new Date())
    );
  } catch {
    // 사파리 프라이빗 모드 등 저장 불가 환경은 무시
  }
}

export default function StaffRecruitPopup() {
  const [locale] = useSiteLocale();
  const tr = useMessages(messages);
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const applyButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // 하이드레이션 불일치를 막기 위해 마운트 후에만 표시 여부를 판단한다
  useEffect(() => {
    if (
      shouldShowStaffRecruitPopup({
        now: new Date(),
        hiddenDate: readHiddenDate(),
      })
    ) {
      setIsOpen(true);
    }
  }, []);

  // 닫기·바깥 클릭·Esc는 이번만 닫는다. "오늘 하루 보지 않기"와 "지원하기"만 오늘 숨김을 저장한다.
  const close = useCallback((label: "apply" | "close" | "hide_today") => {
    if (label !== "close") saveHiddenToday();
    trackEvent({
      action: "click",
      category: "staff_recruit_popup",
      label,
    });
    setIsOpen(false);
  }, []);

  const handleApply = () => {
    window.ChannelIO?.("openChat", undefined, STAFF_RECRUIT_CHANNEL_MESSAGE);
    close("apply");
  };

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    applyButtonRef.current?.focus();

    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    // 모바일에서 채널톡 버튼이 "지원하기" 버튼을 가리지 않게 열려 있는 동안 숨긴다
    window.ChannelIO?.("hideChannelButton");

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close("close");
        return;
      }
      if (e.key === "Tab") {
        const buttons = Array.from(
          dialogRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []
        );
        if (buttons.length === 0) return;
        const index = buttons.indexOf(
          document.activeElement as HTMLButtonElement
        );
        const step = e.shiftKey ? -1 : 1;
        const next =
          index === -1
            ? 0
            : (index + step + buttons.length) % buttons.length;
        e.preventDefault();
        buttons[next].focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      body.style.overflow = previousOverflow;
      window.ChannelIO?.("showChannelButton");
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center">
      <div
        className="staff-popup-overlay absolute inset-0 bg-black/70"
        onClick={() => close("close")}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={tr("일일남매 스태프 모집")}
        className="staff-popup-card relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="staff-popup-image overflow-y-auto overscroll-contain">
          <div className="relative w-full aspect-[3/4]">
            <Image
              src={STAFF_RECRUIT_POPUP_CONFIG.imageSrc}
              alt={locale === "ko" ? STAFF_RECRUIT_POPUP_IMAGE_ALT : tr("일일남매 스태프 모집")}
              fill
              priority
              sizes="420px"
              className="object-contain"
            />
          </div>
        </div>

        <div className="flex shrink-0 gap-2 px-3 pt-3">
          <button
            type="button"
            onClick={() => close("close")}
            className="h-12 flex-1 rounded-xl bg-gray-100 text-base font-semibold text-gray-700 transition-colors hover:bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            {tr("닫기")}
          </button>
          <button
            ref={applyButtonRef}
            type="button"
            onClick={handleApply}
            className="h-12 flex-1 rounded-xl bg-[#6CC4FF] text-base font-bold text-[#0B1A2B] transition-colors hover:bg-[#55B8FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            {tr("지원하기")}
          </button>
        </div>

        <button
          type="button"
          onClick={() => close("hide_today")}
          className="h-11 shrink-0 text-sm text-gray-500 underline underline-offset-2 transition-colors hover:text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gray-900"
        >
          {tr("오늘 하루 보지 않기")}
        </button>
      </div>

      <style jsx>{`
        /* 버튼 영역(위 여백 12px + 버튼 48px + 오늘 하루 보지 않기 44px) 104px + 화면 상하 여백 40px */
        .staff-popup-card {
          width: min(
            420px,
            calc(100vw - 40px),
            max(260px, calc((100vh - 144px) * 0.75))
          );
          width: min(
            420px,
            calc(100vw - 40px),
            max(260px, calc((100dvh - 144px) * 0.75))
          );
          max-height: calc(100vh - 40px);
          max-height: calc(100dvh - 40px);
        }
        /* 화면이 아주 낮으면 이미지 영역만 스크롤, 버튼은 항상 보인다 */
        .staff-popup-image {
          min-height: 0;
          flex: 1 1 auto;
        }
        .staff-popup-overlay {
          animation: staffPopupFadeIn 0.25s ease-out;
        }
        .staff-popup-card {
          animation: staffPopupScaleIn 0.25s ease-out;
        }
        @keyframes staffPopupFadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes staffPopupScaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .staff-popup-overlay,
          .staff-popup-card {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
