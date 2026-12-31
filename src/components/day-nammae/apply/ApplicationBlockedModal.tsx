import { useApplicationCopy } from "@/utils/sessionCopy";
import {
  DAY_NAMMAE_APPLICATION_CLOSED_CODE,
  DAY_NAMMAE_APPLICATION_CLOSED_MESSAGE,
  DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE,
  type DayNammaeApplicationErrorCode,
} from "@/features/day-nammae/applicationCutoff";

export function ApplicationBlockedModal({
  code,
  onClose,
}: {
  code: DayNammaeApplicationErrorCode;
  onClose: () => void;
}) {
  const tr = useApplicationCopy();
  const isClosed = code === DAY_NAMMAE_APPLICATION_CLOSED_CODE;
  const title = isClosed
    ? tr("신청 및 결제가 마감되었습니다")
    : tr("일정을 확인할 수 없습니다");
  const message = isClosed
    ? DAY_NAMMAE_APPLICATION_CLOSED_MESSAGE
    : DAY_NAMMAE_SCHEDULE_INVALID_MESSAGE;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-nammae-application-blocked-title"
        className="relative w-full max-w-[380px] rounded-[28px] bg-[#171113] px-6 py-7 text-center shadow-2xl"
      >
        <div className="inline-flex rounded-full bg-[#FF6B9F]/15 px-4 py-1 text-xs font-semibold tracking-[0.16em] text-[#FFB1D4]">
          CLOSED
        </div>
        <h2
          id="day-nammae-application-blocked-title"
          className="mt-4 text-2xl font-black text-white"
        >
          {title}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-white/75">{tr(message)}</p>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#FF6B9F] text-base font-bold text-white transition active:scale-[0.98]"
        >
          {tr("확인")}
        </button>
      </div>
    </div>
  );
}
