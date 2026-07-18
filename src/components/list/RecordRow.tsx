import { useState, type FocusEvent, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import type { ParkingRecord } from "../../types/record";
import {
  DATE_FIELD_NAMES,
  DATE_INPUT_ERROR,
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

interface RecordRowProps {
  index: number;
  record: ParkingRecord;
  isEditing: boolean;
  editDraft: Partial<Omit<ParkingRecord, "id">>;
  editError: string;
  onEditStart: (record: ParkingRecord) => void;
  onEditChange: (key: keyof Omit<ParkingRecord, "id">, value: string) => void;
  onEditSave: (id: string) => void;
  onEditCancel: () => void;
  onDelete: (id: string) => void;
}

const editableFields: Array<keyof Omit<ParkingRecord, "id">> = [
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

function formatPeriod(record: ParkingRecord): string {
  const start = (record.등록기간_시작 ?? "").trim();
  const end = (record.등록기간_종료 ?? "").trim();
  if (!start && !end) {
    return "-";
  }
  return `${start} ~ ${end}`;
}

export function RecordRow({
  index,
  record,
  isEditing,
  editDraft,
  editError,
  onEditStart,
  onEditChange,
  onEditSave,
  onEditCancel,
  onDelete,
}: RecordRowProps) {
  const [dateErrors, setDateErrors] = useState<
    Partial<Record<keyof Omit<ParkingRecord, "id">, string>>
  >({});

  const handleDateChange = (
    key: keyof Omit<ParkingRecord, "id">,
    raw: string
  ) => {
    const { value, error } = processDateChange(raw);
    onEditChange(key, value);
    setDateErrors((prev) => ({ ...prev, [key]: error }));
  };

  const handleDateBlur = (key: keyof Omit<ParkingRecord, "id">) => {
    const { value, error } = processDateBlur(editDraft[key] ?? "");
    onEditChange(key, value);
    setDateErrors((prev) => ({ ...prev, [key]: error }));
  };

  const handlePhoneChange = (raw: string) => {
    onEditChange("연락처", processPhoneChange(raw));
  };

  const handlePhoneBlur = () => {
    onEditChange("연락처", processPhoneBlur(editDraft.연락처 ?? ""));
  };

  const handleSaveClick = () => {
    const nextDateErrors: Partial<
      Record<keyof Omit<ParkingRecord, "id">, string>
    > = {};
    let hasDateError = false;

    for (const field of DATE_FIELD_NAMES) {
      const current = editDraft[field] ?? "";
      if (!canSubmitDateValue(current)) {
        const { error } = processDateBlur(current);
        nextDateErrors[field] = error || DATE_INPUT_ERROR;
        hasDateError = true;
      } else {
        nextDateErrors[field] = "";
      }
    }

    setDateErrors(nextDateErrors);
    if (hasDateError) {
      return;
    }

    const phoneValue = processPhoneBlur(editDraft.연락처 ?? "");
    if (phoneValue !== (editDraft.연락처 ?? "")) {
      flushSync(() => {
        onEditChange("연락처", phoneValue);
      });
    }

    onEditSave(record.id);
  };

  const handleFieldFocus = (event: FocusEvent<HTMLInputElement>) => {
    event.target.select();
  };

  const handleFieldKeyDown = (
    field: keyof Omit<ParkingRecord, "id">,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key !== "Escape") {
      return;
    }

    event.preventDefault();
    const originalValue = record[field] ?? "";
    onEditChange(field, originalValue);

    if (isDateField(field)) {
      setDateErrors((prev) => ({ ...prev, [field]: "" }));
    }

    const input = event.currentTarget;
    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  };

  if (isEditing) {
    return (
      <tr className="row-editing">
        <td colSpan={6} className="row-editing-cell">
          <div className="edit-grid">
            {editableFields.map((field) => (
              <label key={field} className="edit-field">
                <span>{field}</span>
                <input
                  type="text"
                  value={editDraft[field] ?? ""}
                  onChange={(e) => {
                    if (isDateField(field)) {
                      handleDateChange(field, e.target.value);
                    } else if (isPhoneField(field)) {
                      handlePhoneChange(e.target.value);
                    } else {
                      onEditChange(field, e.target.value);
                    }
                  }}
                  onFocus={handleFieldFocus}
                  onKeyDown={(e) => handleFieldKeyDown(field, e)}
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
                          ? "필수 입력"
                          : "선택 입력"
                  }
                />
                {dateErrors[field] && (
                  <p className="error-text">{dateErrors[field]}</p>
                )}
              </label>
            ))}
          </div>
          {editError && <p className="error-text">{editError}</p>}
          <div className="edit-actions">
            <button
              type="button"
              className="btn-save"
              onClick={handleSaveClick}
            >
              저장
            </button>
            <button type="button" className="btn-cancel" onClick={onEditCancel}>
              취소
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="data-row">
      <td className="cell-center">{index}</td>
      <td className="cell-center">{record.이름 ?? "-"}</td>
      <td className="cell-center">
        <span className="vehicle-pill">{record.차량번호}</span>
      </td>
      <td className="cell-center">{formatPeriod(record)}</td>
      <td className="cell-center">{record.구분 ?? "-"}</td>
      <td className="table-actions">
        <button
          type="button"
          className="btn-outline btn-outline-edit"
          onClick={() => {
            setDateErrors({});
            onEditStart(record);
          }}
        >
          수정
        </button>
        <button
          type="button"
          className="btn-outline btn-outline-delete"
          onClick={() => {
            const ok = window.confirm("정말 삭제하시겠습니까?");
            if (ok) {
              onDelete(record.id);
            }
          }}
        >
          삭제
        </button>
      </td>
    </tr>
  );
}
