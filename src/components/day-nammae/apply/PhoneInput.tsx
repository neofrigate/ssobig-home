import { useApplicationCopy } from "@/utils/sessionCopy";
import { useLayoutEffect, useRef } from "react";
import { formatPhoneNumber, mobileDigits, phoneError } from "@/features/day-nammae/phone";

interface PhoneInputProps {
  name: string;
  value: string;
  onChange: (phone: string) => void;
  showErrors?: boolean;
  editing?: boolean;
  enterKeyHint: "next" | "done";
}

export default function PhoneInput({
  name, value, onChange, showErrors, editing, enterKeyHint,
}: PhoneInputProps) {
  const tr = useApplicationCopy();
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const error = showErrors || mobileDigits(value).length >= 11 ? phoneError(value) : "";

  // Keep the cursor next to the edited digit when the hyphens move.
  useLayoutEffect(() => {
    if (caret.current !== null) {
      input.current?.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  }, [value]);

  return (
    <>
      <input
        ref={input}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        autoFocus={editing}
        enterKeyHint={enterKeyHint}
        name={name}
        aria-label={editing ? tr("수정할 전화번호") : tr("전화번호")}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        placeholder="010-0000-0000"
        value={value}
        onChange={({ currentTarget }) => {
          const raw = currentTarget.value;
          const position = currentTarget.selectionStart ?? raw.length;
          const formatted = formatPhoneNumber(raw);
          const offset = formatPhoneNumber(raw.slice(0, position)).length;
          if (formatted === value) {
            currentTarget.value = value;
            currentTarget.setSelectionRange(offset, offset);
            return;
          }
          caret.current = offset;
          onChange(formatted);
        }}
        className={`mt-2 h-12 w-full rounded-lg border px-4 text-white placeholder:text-white/30 focus:border-[#FF6B9F] ${
          editing ? "bg-[#170d12] text-xl font-bold" : "bg-[#21161a] text-base"
        } ${error ? "border-red-500" : editing ? "border-[#FF6B9F]" : "border-[#2c2024]"}`}
      />
      {error && <p role="alert" id={`${name}-error`} className="mt-1 text-xs text-red-300">{tr(error)}</p>}
    </>
  );
}
