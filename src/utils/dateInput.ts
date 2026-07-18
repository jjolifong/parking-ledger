export const DATE_INPUT_ERROR =
  "올바른 날짜 형식이 아닙니다 (예: 20260324)";

export const DATE_FIELD_NAMES = [
  "등록일",
  "등록기간_시작",
  "등록기간_종료",
] as const;

export type DateFieldName = (typeof DATE_FIELD_NAMES)[number];

export function isDateField(field: string): field is DateFieldName {
  return (DATE_FIELD_NAMES as readonly string[]).includes(field);
}

export function filterDateDigits(input: string): string {
  return input.replace(/\D/g, "").slice(0, 8);
}

export function isHyphenDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isValidDateParts(yyyy: string, mm: string, dd: string): boolean {
  const year = Number(yyyy);
  const month = Number(mm);
  const day = Number(dd);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  // JS Date는 존재하지 않는 날짜를 다음 날로 보정하므로,
  // 생성 결과의 연·월·일이 입력과 일치할 때만 유효한 날짜로 본다.
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function formatDateDigits(digits: string): string | null {
  if (digits.length !== 8) {
    return null;
  }
  const yyyy = digits.slice(0, 4);
  const mm = digits.slice(4, 6);
  const dd = digits.slice(6, 8);
  if (!isValidDateParts(yyyy, mm, dd)) {
    return null;
  }
  return `${yyyy}-${mm}-${dd}`;
}

export function processDateChange(raw: string): { value: string; error: string } {
  const trimmed = raw.trim();

  if (isHyphenDate(trimmed)) {
    const [yyyy, mm, dd] = trimmed.split("-");
    return {
      value: trimmed,
      error: isValidDateParts(yyyy, mm, dd) ? "" : DATE_INPUT_ERROR,
    };
  }

  const digits = filterDateDigits(raw);

  if (digits.length < 8) {
    return { value: digits, error: "" };
  }

  const formatted = formatDateDigits(digits);
  if (formatted) {
    return { value: formatted, error: "" };
  }

  return { value: digits, error: DATE_INPUT_ERROR };
}

export function processDateBlur(value: string): { value: string; error: string } {
  const trimmed = value.trim();

  if (trimmed === "") {
    return { value: "", error: "" };
  }

  if (isHyphenDate(trimmed)) {
    const [yyyy, mm, dd] = trimmed.split("-");
    return {
      value: trimmed,
      error: isValidDateParts(yyyy, mm, dd) ? "" : DATE_INPUT_ERROR,
    };
  }

  const digits = filterDateDigits(trimmed);

  if (digits.length === 0) {
    return { value: "", error: "" };
  }

  if (digits.length === 8) {
    const formatted = formatDateDigits(digits);
    if (formatted) {
      return { value: formatted, error: "" };
    }
    return { value: digits, error: DATE_INPUT_ERROR };
  }

  return { value: digits, error: DATE_INPUT_ERROR };
}

export function canSubmitDateValue(value: string): boolean {
  const trimmed = (value ?? "").trim();
  if (trimmed === "") {
    return true;
  }
  if (!isHyphenDate(trimmed)) {
    return false;
  }
  const [yyyy, mm, dd] = trimmed.split("-");
  return isValidDateParts(yyyy, mm, dd);
}
