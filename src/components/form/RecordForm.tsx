import { useState, type FormEvent } from "react";
import type { ParkingRecord } from "../../types/record";
import {
  DATE_FIELD_NAMES,
  canSubmitDateValue,
  isDateField,
  processDateBlur,
  processDateChange,
} from "../../utils/dateInput";
import {
  isPhoneField,
  processPhoneBlur,
  processPhoneChange,
} from "../../utils/phoneInput";

type NewRecordInput = Omit<ParkingRecord, "id">;

interface RecordFormProps {
  onSubmitRecord: (input: NewRecordInput) => void;
  onSubmitSuccess: (info: { 차량번호: string; 이름: string }) => void;
}

const initialForm: NewRecordInput = {
  차량번호: "",
  이름: "",
  성별: "",
  주소: "",
  연락처: "",
  차종: "",
  구분: "",
  등록일: "",
  등록기간_시작: "",
  등록기간_종료: "",
  비고: "",
};

const fieldNames: Array<keyof NewRecordInput> = [
  "차량번호",
  "이름",
  "성별",
  "주소",
  "연락처",
  "차종",
  "구분",
  "등록일",
  "등록기간_시작",
  "등록기간_종료",
  "비고",
];

export function RecordForm({ onSubmitRecord, onSubmitSuccess }: RecordFormProps) {
  const [form, setForm] = useState<NewRecordInput>(initialForm);
  const [error, setError] = useState("");
  const [dateErrors, setDateErrors] = useState<
    Partial<Record<keyof NewRecordInput, string>>
  >({});

  const handleChange = (key: keyof NewRecordInput, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === "차량번호" && value.trim() !== "") {
      setError("");
    }
  };

  const handleDateChange = (key: keyof NewRecordInput, raw: string) => {
    const { value, error: dateError } = processDateChange(raw);
    handleChange(key, value);
    setDateErrors((prev) => ({ ...prev, [key]: dateError }));
  };

  const handleDateBlur = (key: keyof NewRecordInput) => {
    const { value, error: dateError } = processDateBlur(form[key] ?? "");
    handleChange(key, value);
    setDateErrors((prev) => ({ ...prev, [key]: dateError }));
  };

  const handlePhoneChange = (raw: string) => {
    handleChange("연락처", processPhoneChange(raw));
  };

  const handlePhoneBlur = () => {
    handleChange("연락처", processPhoneBlur(form.연락처 ?? ""));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.차량번호.trim() === "") {
      setError("차량번호는 필수 입력입니다.");
      return;
    }

    let nextForm = { ...form };
    const nextDateErrors: Partial<Record<keyof NewRecordInput, string>> = {};
    let hasDateError = false;

    for (const field of DATE_FIELD_NAMES) {
      const { value, error: dateError } = processDateBlur(form[field] ?? "");
      nextForm = { ...nextForm, [field]: value };
      nextDateErrors[field] = dateError;
      if (dateError || !canSubmitDateValue(value)) {
        hasDateError = true;
      }
    }

    nextForm = {
      ...nextForm,
      연락처: processPhoneBlur(nextForm.연락처 ?? ""),
    };

    setForm(nextForm);
    setDateErrors(nextDateErrors);

    if (hasDateError) {
      return;
    }

    const vehicleNumber = nextForm.차량번호.trim();

    onSubmitRecord({
      ...nextForm,
      차량번호: vehicleNumber,
    });
    onSubmitSuccess({
      차량번호: vehicleNumber,
      이름: nextForm.이름 ?? "",
    });
    setForm(initialForm);
    setError("");
    setDateErrors({});
  };

  return (
    <section className="card">
      <form onSubmit={handleSubmit} className="record-form">
        <h2 className="card-title">이용자 등록</h2>
        <div className="form-grid">
          {fieldNames.map((field) => (
            <div key={field} className="field-group">
              <label className="field-label">
                {field}
                {field === "차량번호" && (
                  <span className="required-mark"> *필수</span>
                )}
              </label>
              <input
                type="text"
                value={form[field] ?? ""}
                onChange={(e) => {
                  if (isDateField(field)) {
                    handleDateChange(field, e.target.value);
                  } else if (isPhoneField(field)) {
                    handlePhoneChange(e.target.value);
                  } else {
                    handleChange(field, e.target.value);
                  }
                }}
                onBlur={() => {
                  if (isDateField(field)) {
                    handleDateBlur(field);
                  } else if (isPhoneField(field)) {
                    handlePhoneBlur();
                  }
                }}
                placeholder={
                  isDateField(field)
                    ? "20260324"
                    : isPhoneField(field)
                      ? "01012341234"
                      : field === "차량번호"
                        ? "12가 3456"
                        : "선택 입력"
                }
              />
              {dateErrors[field] && (
                <p className="error-text">{dateErrors[field]}</p>
              )}
            </div>
          ))}
        </div>
        {error && <p className="error-text">{error}</p>}
        <button type="submit" className="btn-submit">
          등록
        </button>
      </form>
    </section>
  );
}
