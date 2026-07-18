import { STORAGE_KEYS } from "../constants/storageKeys";
import { useLocalStorage } from "./useLocalStorage";
import type { ParkingRecord } from "../types/record";
import { loadRecords } from "../services/storage";

const mockRecords: ParkingRecord[] = [
  {
    id: crypto.randomUUID(),
    이름: "김민수",
    차량번호: "12가3456",
    구분: "거주자",
    등록일: "2026-07-01",
  },
  {
    id: crypto.randomUUID(),
    이름: "이서연",
    차량번호: "34나7890",
    구분: "회사원",
    등록일: "2026-07-02",
  },
];

type NewRecordInput = Omit<ParkingRecord, "id">;
type UpdateRecordInput = Partial<Omit<ParkingRecord, "id">>;

export function useRecords() {
  const [records, setRecords] = useLocalStorage<ParkingRecord[]>(
    STORAGE_KEYS.RECORDS,
    () => {
      const raw = localStorage.getItem(STORAGE_KEYS.RECORDS);
      if (raw === null) {
        return mockRecords;
      }
      return loadRecords(STORAGE_KEYS.RECORDS);
    }
  );

  const addRecord = (input: NewRecordInput) => {
    const newRecord: ParkingRecord = {
      id: crypto.randomUUID(),
      ...input,
    };
    setRecords((prev) => [...prev, newRecord]);
  };

  const updateRecord = (id: string, updates: UpdateRecordInput) => {
    setRecords((prev) =>
      prev.map((record) =>
        record.id === id ? { ...record, ...updates, id: record.id } : record
      )
    );
  };

  const deleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((record) => record.id !== id));
  };

  return {
    records,
    addRecord,
    updateRecord,
    deleteRecord,
  };
}
