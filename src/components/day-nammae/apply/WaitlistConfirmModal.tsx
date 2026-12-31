import { useApplicationCopy } from "@/utils/sessionCopy";
export interface WaitlistConfirmModalProps {
  scheduleLabel: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function WaitlistConfirmModal({
  scheduleLabel,
  onClose,
  onConfirm,
}: WaitlistConfirmModalProps) {
  const tr = useApplicationCopy();
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        aria-label={tr("알림신청 안내 닫기")}
      />
      <div className="relative w-full max-w-[380px] rounded-[28px] bg-[#171113] px-6 py-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-white/60"
          aria-label={tr("알림신청 안내 닫기")}
        >
          ×
        </button>
        <div className="inline-flex rounded-full bg-[#F6C66A]/15 px-4 py-1 text-xs font-semibold tracking-[0.16em] text-[#FFE2A4]">
          ALERT
        </div>
        <h2 className="mt-4 text-2xl font-black text-white">
          {tr("알림신청으로 접수할게요")}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-white/75">
          {tr("선택하신 일정은 지금 마감된 회차입니다.")}
        </p>
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-4 text-left">
          <p className="text-sm font-semibold text-white">{tr(scheduleLabel)}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/68">
            {tr("이름과 전화번호만 먼저 남겨두시면, 다른 분 취소로 신청 가능한 자리가 생겼을 때 신청 링크를 다시 보내드립니다.")}
          </p>
        </div>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-white/15 text-sm font-semibold text-white/65"
          >
            {tr("다른 일정 보기")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-[#F6C66A] text-sm font-bold text-[#1E1405]"
          >
            {tr("알림신청 진행")}
          </button>
        </div>
      </div>
    </div>
  );
}
