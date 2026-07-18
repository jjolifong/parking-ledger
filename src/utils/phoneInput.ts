export const PHONE_FIELD_NAME = "연락처" as const;

export type PhoneFieldName = typeof PHONE_FIELD_NAME;

export function isPhoneField(field: string): field is PhoneFieldName {
  return field === PHONE_FIELD_NAME;
}

export function filterPhoneDigits(input: string): string {
  return input.replace(/\D/g, "").slice(0, 11);
}

/** 이미 하이픈이 들어간 일반 연락처 형식인지 */
export function isHyphenPhone(value: string): boolean {
  return /^\d{2,3}-\d{3,4}-\d{4}$/.test(value.trim());
}

export function formatPhoneDigits(digits: string): string {
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }

  if (digits.length === 10) {
    if (digits.startsWith("02")) {
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  return digits;
}

export function processPhoneChange(raw: string): string {
  const trimmed = raw.trim();

  if (isHyphenPhone(trimmed)) {
    return trimmed;
  }

  const digits = filterPhoneDigits(raw);

  if (digits.length === 11) {
    return formatPhoneDigits(digits);
  }

  return digits;
}

export function processPhoneBlur(value: string): string {
  const trimmed = value.trim();

  if (trimmed === "") {
    return "";
  }

  if (isHyphenPhone(trimmed)) {
    return trimmed;
  }

  const digits = filterPhoneDigits(trimmed);

  if (digits.length === 0) {
    return "";
  }

  if (digits.length === 10 || digits.length === 11) {
    return formatPhoneDigits(digits);
  }

  return digits;
}
