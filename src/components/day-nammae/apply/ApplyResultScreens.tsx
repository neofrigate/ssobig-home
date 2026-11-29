import { CouponValidationResult, DayNammeFormValues } from "@/features/day-nammae/types";
import { trackDayNammaeMetaStandardEvent } from "@/utils/metaPixel";
import ApplyStepShell from "./ApplyStepShell";
import { trackEvent } from "./lib/analytics";
import type { SubmitState, ApplyFlowMode, CheckoutState } from "./lib/types";
import { formatPrice } from "./lib/format";

// Render helpers (called as functions, not as components) so the React tree is unchanged.
export interface WaitlistSuccessScreenParams {
  mode: ApplyFlowMode;
  totalSteps: number;
  formValues: DayNammeFormValues;
  submitState: SubmitState;
  resetFlow: () => void;
}

export function renderWaitlistSuccessScreen(params: WaitlistSuccessScreenParams) {
  const {
    mode,
    totalSteps,
    formValues,
    submitState,
    resetFlow,
  } = params;

  return (
    <ApplyStepShell
      mode={mode}
      currentStep={totalSteps}
      totalSteps={totalSteps}
      title="알림신청이 완료되었어요"
      description="지금은 마감된 일정이라 신청 가능한 자리가 생기면 다시 안내드립니다."
      canProceed={true}
      hideNav
      onNext={() => {}}
      onBack={() => {}}
    >
      <div className="rounded-2xl border border-[#F6C66A]/25 bg-[#F6C66A]/10 px-5 py-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#FFE2A4]/80">
          ALERT
        </p>
        <p className="mt-3 text-base font-bold text-white">{formValues.schedule}</p>
        <p className="mt-1 text-sm text-white/70">
          {formValues.name} · {formValues.phone}
        </p>
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-5 py-5 text-left text-sm leading-relaxed text-white/68">
        <p>{submitState.message}</p>
        <p className="mt-3">
          실제 신청과 결제는 이 단계에서 진행되지 않습니다.
        </p>
        <p className="mt-2">
          신청 가능한 자리가 생기면 링크를 다시 보내드리고, 그때 기존 신청 절차를 진행하시면 됩니다.
        </p>
      </div>

      <button
        type="button"
        onClick={resetFlow}
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full border border-white/20 text-sm font-medium text-white/70 transition active:scale-[0.98]"
      >
        다른 일정도 보기
      </button>
    </ApplyStepShell>
  );
}

export interface FreeCouponSuccessScreenParams {
  mode: ApplyFlowMode;
  totalSteps: number;
  formValues: DayNammeFormValues;
  submitState: SubmitState;
  validatedCoupon: CouponValidationResult | null;
  resetFlow: () => void;
}

export function renderFreeCouponSuccessScreen(params: FreeCouponSuccessScreenParams) {
  const {
    mode,
    totalSteps,
    formValues,
    submitState,
    validatedCoupon,
    resetFlow,
  } = params;

  return (
    <ApplyStepShell
      mode={mode}
      currentStep={totalSteps}
      totalSteps={totalSteps}
      title="무료초대 신청이 접수되었어요"
      description="운영진 확인 후 참가확정 알림톡을 보내드립니다."
      canProceed={true}
      hideNav
      onNext={() => {}}
      onBack={() => {}}
    >
      <div className="rounded-2xl border border-emerald-300/25 bg-emerald-400/10 px-5 py-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100/70">
          RECEIVED
        </p>
        <p className="mt-3 text-base font-bold text-white">{formValues.schedule}</p>
        <p className="mt-1 text-sm text-white/70">
          {formValues.name} · {formValues.phone}
        </p>
        {validatedCoupon?.discount_label && (
          <div className="mt-4 inline-flex rounded-full border border-emerald-300/35 bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-100">
            {validatedCoupon.discount_label}
          </div>
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-5 py-5 text-left text-sm leading-relaxed text-white/68">
        <p>{submitState.message}</p>
        <p className="mt-3">
          최종 확정 후 모임 입장에 필요한 티켓과 웹앱 링크는 모임일 하루 전 알림톡으로 안내됩니다.
        </p>
        <p className="mt-2">
          참석이 어려우신 경우, 모임 하루 전까지 우측 하단 상담 버튼으로 꼭 알려주세요.
        </p>
      </div>

      <button
        type="button"
        onClick={resetFlow}
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full border border-white/20 text-sm font-medium text-white/70 transition active:scale-[0.98]"
      >
        다른 일정도 보기
      </button>
    </ApplyStepShell>
  );
}

export interface CheckoutScreenParams {
  mode: ApplyFlowMode;
  totalSteps: number;
  formValues: DayNammeFormValues;
  trackApplyAnalyticsEvent: (eventName: string, params?: Record<string, unknown>) => void;
  resetFlow: () => void;
  checkout: CheckoutState;
}

export function renderCheckoutScreen(params: CheckoutScreenParams) {
  const {
    mode,
    totalSteps,
    formValues,
    trackApplyAnalyticsEvent,
    resetFlow,
    checkout,
  } = params;

  return (
    <ApplyStepShell
      mode={mode}
      currentStep={totalSteps}
      totalSteps={totalSteps}
      title="결제를 진행해주세요"
      description="결제까지 진행해주셔야 신청이 완료됩니다."
      canProceed={true}
      hideNav
      onNext={() => {}}
      onBack={() => {}}
    >
      <div className="rounded-2xl border border-white/15 bg-white/5 px-5 py-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/40">
          신청 내역
        </p>
        <p className="mt-3 text-base font-bold text-white">{formValues.schedule}</p>
        <p className="mt-1 text-sm text-white/70">
          {formValues.name} · {formValues.phone}
        </p>
        {checkout.isDiscounted && checkout.couponLabel && (
          <div className="mt-4 inline-flex rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
            {checkout.couponLabel}
          </div>
        )}
      </div>

      <div className="mt-5 px-1 text-left text-sm leading-relaxed text-white/60">
        <p>• 결제가 완료된 순서대로 참가자를 승인해드립니다.</p>
        <p className="mt-1">
          • 결제 완료 후 &apos;참가 확정 메세지&apos;를 받으셔야 최종 확정입니다.
        </p>
        <p className="mt-1">• 승인/확정 처리까지 최대 24시간이 소요될 수 있습니다.</p>
      </div>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 px-5 py-5 text-center">
        {checkout.isDiscounted ? (
          <>
            <p className="text-sm font-medium text-white/45 line-through">
              {formatPrice(checkout.originalPrice)}
            </p>
            <p className="mt-2 text-3xl font-black text-[#FFB1D4]">
              {formatPrice(checkout.finalPrice)}
            </p>
          </>
        ) : (
          <p className="text-3xl font-black text-white">
            {formatPrice(checkout.finalPrice)}
          </p>
        )}
      </div>

      <a
        href={checkout.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          trackApplyAnalyticsEvent("dn_checkout_click", {
            result: "success",
            payment_required: "true",
            coupon_applied: checkout.isDiscounted ? "true" : "false",
            checkout_value: checkout.value,
          });
          trackEvent("DN_InitiateCheckout", {
            schedule: formValues.schedule,
            coupon_applied: checkout.isDiscounted,
            coupon_label: checkout.couponLabel,
          });
          trackDayNammaeMetaStandardEvent("InitiateCheckout", {
            value: checkout.value,
            eventId: checkout.metaCheckoutEventId,
            schedule: formValues.schedule,
            couponApplied: checkout.isDiscounted,
            couponLabel: checkout.couponLabel,
          });
        }}
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-[#FF6B9F] text-base font-bold text-white transition active:scale-[0.98]"
      >
        {checkout.buttonLabel}
      </a>

      <button
        type="button"
        onClick={resetFlow}
        className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-full border border-white/20 text-sm font-medium text-white/60 transition active:scale-[0.98]"
      >
        신청서 다시 작성하기
      </button>
    </ApplyStepShell>
  );
}
