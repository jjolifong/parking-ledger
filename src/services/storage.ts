import type { ParkingRecord } from "../types/record";

export function loadRecords(key: string): ParkingRecord[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is ParkingRecord => {
      return (
        typeof item === "object" &&
        item !== null &&
        typeof (item as ParkingRecord).id === "string" &&
        typeof (item as ParkingRecord).차량번호 === "string"
      );
    });
  } catch {
    return [];
  }
}

export function saveRecords(key: string, records: ParkingRecord[]): void {
  localStorage.setItem(key, JSON.stringify(records));
}
