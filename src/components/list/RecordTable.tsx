import { useState } from "react";
import type { ParkingRecord } from "../../types/record";
import { RecordRow } from "./RecordRow";

interface RecordTableProps {
  records: ParkingRecord[];
  totalCount: number;
  updateRecord: (
    id: string,
    updates: Partial<Omit<ParkingRecord, "id">>
  ) => void;
  deleteRecord: (id: string) => void;
}

export function RecordTable({
  records,
  totalCount,
  updateRecord,
  deleteRecord,
}: RecordTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<Omit<ParkingRecord, "id">>>(
    {}
  );
  const [editError, setEditError] = useState("");

  const handleEditStart = (record: ParkingRecord) => {
    setEditingId(record.id);
    setEditDraft({
      이름: record.이름 ?? "",
      성별: record.성별 ?? "",
      주소: record.주소 ?? "",
      연락처: record.연락처 ?? "",
      차량번호: record.차량번호,
      차종: record.차종 ?? "",
      구분: record.구분 ?? "",
      등록일: record.등록일 ?? "",
      등록기간_시작: record.등록기간_시작 ?? "",
      등록기간_종료: record.등록기간_종료 ?? "",
      비고: record.비고 ?? "",
    });
    setEditError("");
  };

  const handleEditChange = (
    key: keyof Omit<ParkingRecord, "id">,
    value: string
  ) => {
    setEditDraft((prev) => ({ ...prev, [key]: value }));
    if (key === "차량번호" && value.trim() !== "") {
      setEditError("");
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditDraft({});
    setEditError("");
  };

  const handleEditSave = (id: string) => {
    const vehicleNumber = (editDraft.차량번호 ?? "").trim();
    if (vehicleNumber === "") {
      setEditError("차량번호는 필수 입력입니다.");
      return;
    }

    const updates: Partial<Omit<ParkingRecord, "id">> = {
      ...editDraft,
      차량번호: vehicleNumber,
    };

    updateRecord(id, updates);
    setEditingId(null);
    setEditDraft({});
    setEditError("");
  };

  if (records.length === 0) {
    return (
      <section className="card table-card">
        <p className="empty-text">
          {totalCount === 0
            ? "등록된 이용자 데이터가 없습니다."
            : "검색 결과가 없습니다"}
        </p>
      </section>
    );
  }

  return (
    <section className="card table-card">
      <table className="record-table">
        <thead>
          <tr>
            <th>순번</th>
            <th>이름</th>
            <th>차량번호</th>
            <th>이용기간</th>
            <th>구분</th>
            <th>관리</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => (
            <RecordRow
              key={record.id}
              index={index + 1}
              record={record}
              isEditing={editingId === record.id}
              editDraft={editDraft}
              editError={editingId === record.id ? editError : ""}
              onEditStart={handleEditStart}
              onEditChange={handleEditChange}
              onEditSave={handleEditSave}
              onEditCancel={handleEditCancel}
              onDelete={deleteRecord}
            />
          ))}
        </tbody>
      </table>
    </section>
  );
}
