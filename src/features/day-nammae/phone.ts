export function mobileDigits(value: string) {
  const digits = value.replace(/\D/g, "");
  // Phone autofill may include the country code, with or without the trunk zero.
  return digits.replace(/^82(?:0)?10/, "010");
}

export function formatPhoneNumber(value: string) {
  const digits = mobileDigits(value);
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)]
    .filter(Boolean)
    .join("-");
}

export function phoneError(value: string) {
  const digits = mobileDigits(value);
  if (digits.length > 11) {
    return `숫자가 ${digits.length}자리예요. 11자리로 수정해 주세요.`;
  }
  if (digits.length >= 3 && !digits.startsWith("010")) {
    return "010으로 시작하는 휴대폰 번호를 입력해 주세요.";
  }
  return digits.length === 11 ? "" : "휴대폰 번호 11자리를 입력해 주세요.";
}
