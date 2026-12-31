import { useApplicationCopy } from "@/utils/sessionCopy";
import { phoneError } from "@/features/day-nammae/phone";
import PhoneInput from "./PhoneInput";

interface PhoneConfirmationProps {
  phone: string;
  draft: string | null;
  setDraft: (value: string | null) => void;
  onSave: (value: string) => void;
  locked: boolean;
}

export default function PhoneConfirmation({
  phone, draft, setDraft, onSave, locked,
}: PhoneConfirmationProps) {
  const tr = useApplicationCopy();
  return (
    <section className="mt-4 rounded-2xl border border-[#813850] bg-[#26131c] px-4 pb-4 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-x-2 text-[13px] font-semibold">
        <h2 className="text-[#ffe0ed]">{tr("참가 안내를 받을 전화번호")}</h2>
        {draft === null ? (
          <button
            type="button"
            disabled={locked}
            onClick={() => setDraft(phone)}
            className="flex min-h-11 items-center gap-1.5 text-[#FFB1D4] disabled:opacity-50"
          >
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
              <path d="m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4" />
            </svg>
            {tr("번호 수정")}
          </button>
        ) : (
          <button type="button" onClick={() => setDraft(null)} className="min-h-11 text-[#FFB1D4]">{tr("취소")}</button>
        )}
      </div>
      {draft === null ? (
        <p aria-live="polite" className="text-[clamp(1.5rem,7.5vw,1.875rem)] font-extrabold leading-tight tabular-nums text-white">
          {phone}
        </p>
      ) : (
        <>
          <PhoneInput
            name="day_nammae_phone_edit"
            value={draft}
            onChange={setDraft}
            enterKeyHint="done"
            editing
            showErrors
          />
          <button
            type="button"
            disabled={!!phoneError(draft)}
            onClick={() => onSave(draft)}
            className="mt-2.5 min-h-11 w-full rounded-full bg-[#552138] text-sm font-semibold text-[#ffcee2] disabled:opacity-45"
          >
            {tr("수정 완료")}
          </button>
        </>
      )}
      <p className="mt-2.5 break-keep text-[13px] leading-relaxed tracking-tight text-[#e4cdd7]">
        {tr("이 번호로 참가 확정 알림톡과 입장 티켓을 보내드려요.")}<br />
        {tr("전화번호가 정확한지 확인해 주세요.")}
      </p>
    </section>
  );
}
