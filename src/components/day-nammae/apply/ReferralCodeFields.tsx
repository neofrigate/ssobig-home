import type { Dispatch, SetStateAction } from "react";
import { DayNammeFormValues } from "@/features/day-nammae/types";

type ReferralCheckState = { key: string; status: string; message: string };

// Render helper (called as a function, not as a component) so the React tree is unchanged.
export interface ReferralCodeFieldsParams {
  tr: (key: string) => string;
  formValues: DayNammeFormValues;
  hasReferralCode: boolean;
  setHasReferralCode: Dispatch<SetStateAction<boolean>>;
  setFormError: Dispatch<SetStateAction<string>>;
  referralValid: boolean;
  referralCode: string;
  setReferralCode: Dispatch<SetStateAction<string>>;
  referralMessage: string;
  referralInputError: string;
  setReferralCheck: Dispatch<SetStateAction<ReferralCheckState>>;
  setReferralRetry: Dispatch<SetStateAction<number>>;
}

export function renderReferralCodeFields(params: ReferralCodeFieldsParams) {
  const { tr } = params;
  const {
    formValues,
    hasReferralCode,
    setHasReferralCode,
    setFormError,
    referralValid,
    referralCode,
    setReferralCode,
    referralMessage,
    referralInputError,
    setReferralCheck,
    setReferralRetry,
  } = params;

  return (
    <div className="mt-4 space-y-2">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-white/90">
        <input type="checkbox" checked={hasReferralCode} disabled={formValues.hasCoupon === true || hasReferralCode}
          onChange={e => {
            setHasReferralCode(e.target.checked);
            setFormError("");
          }} className="h-4 w-4 accent-[#FF6B9F]" />
        {tr("지인추천 코드가 있습니다")}
      </label>
      {hasReferralCode && !formValues.hasCoupon && <>
        <label htmlFor="referral-code" className="block text-sm text-white/80">{tr("추천 코드")}</label>
        <input id="referral-code" aria-describedby="referral-feedback" aria-invalid={!referralValid} maxLength={6} value={referralCode}
          onChange={e => setReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,""))}
          placeholder="K7M4XP" className="w-full rounded-lg border border-white/10 bg-white/5 p-3 text-white" />
        <p id="referral-feedback" role="status" aria-live="polite" className={`text-sm leading-relaxed ${referralValid ? "text-emerald-200" : "text-amber-200"}`}>{tr(referralMessage)}</p>
        <p className="text-xs leading-relaxed text-white/60">{tr("추천 할인은 최초 1회 30%이며 쿠폰과 중복 사용할 수 없습니다. 확인에 실패하면 다음 단계로 넘어가지 않습니다.")}</p>
        {!referralInputError && !referralValid && <button type="button" className="min-h-11 rounded-lg border border-white/30 px-4 text-sm text-white" onClick={() => { setReferralCheck({ key: "", status: "idle", message: "" }); setReferralRetry(n => n + 1); }}>{tr("추천 코드 다시 확인")}</button>}
        <button type="button" className="block min-h-11 text-sm text-white/80 underline" onClick={() => { setHasReferralCode(false); setReferralCheck({ key: "", status: "idle", message: "" }); setFormError(""); }}>{tr("추천 할인 해제 · 정상가로 계속")}</button>
      </>}
      {!hasReferralCode && <p className="text-xs leading-relaxed text-white/60">{tr("추천 코드가 없어도 신청할 수 있습니다. 추천 할인은 적용되지 않습니다.")}</p>}
      {formValues.hasCoupon && <p className="text-xs leading-relaxed text-white/60">{tr("쿠폰 적용 중에는 추천 할인을 사용할 수 없습니다. 쿠폰을 먼저 해제해 주세요.")}</p>}
    </div>
  );
}
