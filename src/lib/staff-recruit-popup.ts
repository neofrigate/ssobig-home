// 오프라인 페이지(/offline, /offline/11namme) "일일남매 스태프 모집" 팝업 설정과 표시 판단 로직.
// React/Next 의존 없이 테스트(node --experimental-strip-types)에서 바로 불러 쓴다.

export const STAFF_RECRUIT_POPUP_CONFIG = {
  // 2026-12-08 지원자가 충분히 모여 모집 광고를 내림(수린님 지시). 다시 띄우려면 true로 바꾼다.
  enabled: false,
  // 이 시각이 지나면 팝업을 띄우지 않는다. null이면 무기한.
  endAt: "2026-12-31T23:59:59+09:00" as string | null,
  imageSrc: "/images/popup/day-nammae-staff-recruit.png",
  storageKey: "staffRecruitPopupHiddenDate",
};

export const STAFF_RECRUIT_CHANNEL_MESSAGE = `일일남매 스태프 지원

① 간단 소개(이름/나이/성별/거주지):
② 지원 이유:`;

export const STAFF_RECRUIT_POPUP_IMAGE_ALT =
  '일일남매 스태프 모집. 쏘빅과 함께할 스태프를 모집합니다. 시간대: 평일조 19:00~22:30, 주말조 14:30~18:00 또는 18:30~22:00. 담당 업무: 참가자 응대, 간단한 현장 세팅, 현장 분위기 촬영. 급여: 회당 3시간 30분 40,000원. 지원 자격: 성실하고 사람들과 소통을 즐기는 분, 현장에서 순발력 있게 움직일 수 있는 분, 일일남매 참가해본 분 우대, 행사장 인근 거주자 우대. 지원 방법: 아래 지원하기 버튼을 누르고, 연결된 링크에서 제목 "일일남매 스태프 지원", 내용 ① 간단 소개(이름/나이/성별/거주지) ② 지원 이유를 채워서 지원.';

type StaffRecruitPopupConfig = {
  enabled: boolean;
  endAt: string | null;
};

export function isStaffRecruitPopupActive(
  now: Date,
  config: StaffRecruitPopupConfig = STAFF_RECRUIT_POPUP_CONFIG
): boolean {
  if (!config.enabled) return false;
  if (config.endAt === null) return true;

  const endTime = new Date(config.endAt).getTime();
  if (Number.isNaN(endTime)) return false;
  return now.getTime() <= endTime;
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

// 한국 시간(Asia/Seoul, UTC+9, 서머타임 없음) 기준 YYYY-MM-DD
export function getKstDateKey(now: Date): string {
  return new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}

export function shouldShowStaffRecruitPopup({
  now,
  hiddenDate,
  config = STAFF_RECRUIT_POPUP_CONFIG,
}: {
  now: Date;
  hiddenDate: string | null | undefined;
  config?: StaffRecruitPopupConfig;
}): boolean {
  if (!isStaffRecruitPopupActive(now, config)) return false;
  return hiddenDate !== getKstDateKey(now);
}
