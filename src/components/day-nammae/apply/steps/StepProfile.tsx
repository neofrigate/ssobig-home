import { useApplicationCopy } from "@/utils/sessionCopy";
import PhoneInput from "../PhoneInput";
import { ChangeEvent } from "react";
import { getDefaultDayNammeBirthYears } from "@/features/day-nammae/age";
import { DayNammeFormValues } from "@/features/day-nammae/types";

const ACQUISITION_CHANNEL_OPTIONS = [
  "지인 추천",
  "공식 인스타그램",
  "광고",
  "블로그·카페",
  "재참여",
  "기타",
];

interface StepProfileProps {
  formValues: DayNammeFormValues;
  onValueChange: (
    field:
      | "name"
      | "birthYear"
      | "height"
      | "traits"
      | "acquisitionChannelOther"
  ) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onAcquisitionChannelSelect: (channel: string) => void;
  onBirthYearSelect: (year: string) => void;
  birthYears?: string[];
  ageRangeLabel?: string;
  onPhoneChange: (phone: string) => void;
  showErrors?: boolean;
}

function inputClass(hasError: boolean) {
  return `mt-2 h-12 w-full rounded-lg border bg-[#21161a] px-4 text-base text-white placeholder:text-white/30 outline-none ${
    hasError ? "border-red-500" : "border-[#2c2024]"
  }`;
}

export default function StepProfile({
  formValues,
  onValueChange,
  onPhoneChange,
  onAcquisitionChannelSelect,
  onBirthYearSelect,
  birthYears = getDefaultDayNammeBirthYears(),
  ageRangeLabel = "",
  showErrors,
}: StepProfileProps) {
  const tr = useApplicationCopy();
  const errors = showErrors
    ? {
        name: !formValues.name.trim(),
        birthYear: !formValues.birthYear,
        height: !formValues.height.trim(),
        traits: !formValues.traits.trim(),
        acquisitionChannel: !formValues.acquisitionChannel,
        acquisitionChannelOther:
          formValues.acquisitionChannel === "기타" &&
          !formValues.acquisitionChannelOther.trim(),
      }
    : {
        name: false,
        birthYear: false,
        height: false,
        traits: false,
        acquisitionChannel: false,
        acquisitionChannelOther: false,
      };

  return (
    <div className="space-y-5 rounded-2xl border border-[#2c2024] bg-[#1b1416] p-4">
      <div>
        <div className="text-sm font-semibold text-white/80">{tr("이름")}</div>
        <input
          value={formValues.name}
          onChange={onValueChange("name")}
          placeholder={tr("이름을 입력하세요")}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          name="day_nammae_name"
          className={inputClass(errors.name)}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-400">{tr("이름을 입력해주세요.")}</p>
        )}
      </div>

      <div data-day-nammae-field="birthYear">
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-white/80">{tr("출생연도")}</div>
          {ageRangeLabel && (
            <span className="rounded-full border border-[#8FD8FF]/25 bg-[#8FD8FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#BFEAFF]">
              {tr(ageRangeLabel)}
            </span>
          )}
        </div>
        <div className={`mt-2 grid grid-cols-4 gap-2 rounded-xl ${errors.birthYear ? "ring-1 ring-red-500 p-1" : ""}`}>
          {birthYears.map((year) => {
            const selected = formValues.birthYear === year;
            return (
              <button
                key={year}
                type="button"
                onClick={() => onBirthYearSelect(year)}
                className={`h-10 rounded-lg border text-sm font-medium [touch-action:manipulation] ${
                  selected
                    ? "border-[#FF6B9F] bg-[#351923] text-[#FFB1D4]"
                    : "border-[#2c2024] bg-[#21161a] text-white/60"
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>
        {errors.birthYear && (
          <p className="mt-1 text-xs text-red-400">{tr("출생연도를 선택해주세요.")}</p>
        )}
      </div>

      <div>
        <div className="text-sm font-semibold text-white/80">{tr("키")}</div>
        <input
          value={formValues.height}
          onChange={onValueChange("height")}
          inputMode="numeric"
          placeholder={tr("키를 입력하세요")}
          enterKeyHint="next"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          name="day_nammae_height"
          className={inputClass(errors.height)}
        />
        {errors.height && (
          <p className="mt-1 text-xs text-red-400">{tr("키를 입력해주세요.")}</p>
        )}
      </div>

      <div>
        <div className="text-sm font-semibold text-white/80">{tr("전화번호")}</div>
        <PhoneInput
          name="day_nammae_phone"
          value={formValues.phone}
          onChange={onPhoneChange}
          enterKeyHint="next"
          showErrors={showErrors}
        />
        <p className="mt-2 text-xs text-white/70">{tr("참가 안내를 받을 휴대폰 번호를 입력해 주세요.")}</p>
      </div>

      <div>
        <div className="text-sm font-semibold text-white/80">{tr("특징")}</div>
        <textarea
          value={formValues.traits}
          onChange={onValueChange("traits")}
          placeholder={tr("ex - 웃상, MBTI는 ENFP, 여유로운 편")}
          rows={4}
          enterKeyHint="done"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="sentences"
          spellCheck={false}
          name="day_nammae_traits"
          className={`mt-2 w-full rounded-lg border bg-[#21161a] px-4 py-3 text-base text-white placeholder:text-white/30 outline-none ${
            errors.traits ? "border-red-500" : "border-[#2c2024]"
          }`}
        />
        {errors.traits && (
          <p className="mt-1 text-xs text-red-400">{tr("특징을 작성해주세요.")}</p>
        )}
      </div>

      <div data-day-nammae-field="acquisitionChannel">
        <div className="text-sm font-semibold text-white/80">
          {tr("일일남매를 어디서 보고 신청하게 되셨나요?")}
        </div>
        <div
          className={`mt-2 grid grid-cols-2 gap-2 rounded-xl ${
            errors.acquisitionChannel ? "ring-1 ring-red-500 p-1" : ""
          }`}
        >
          {ACQUISITION_CHANNEL_OPTIONS.map((option) => {
            const selected = formValues.acquisitionChannel === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onAcquisitionChannelSelect(option)}
                className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-medium [touch-action:manipulation] ${
                  selected
                    ? "border-[#FF6B9F] bg-[#351923] text-[#FFB1D4]"
                    : "border-[#2c2024] bg-[#21161a] text-white/60"
                }`}
              >
                {tr(option)}
              </button>
            );
          })}
        </div>
        {errors.acquisitionChannel && (
          <p className="mt-1 text-xs text-red-400">{tr("유입경로를 선택해주세요.")}</p>
        )}
        {formValues.acquisitionChannel === "기타" && (
          <div>
            <input
              value={formValues.acquisitionChannelOther}
              onChange={onValueChange("acquisitionChannelOther")}
              placeholder={tr("어디서 보셨는지 적어주세요")}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="sentences"
              spellCheck={false}
              name="day_nammae_acquisition_channel_other"
              className={inputClass(errors.acquisitionChannelOther)}
            />
            {errors.acquisitionChannelOther && (
              <p className="mt-1 text-xs text-red-400">
                {tr("기타 경로를 입력해주세요.")}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
