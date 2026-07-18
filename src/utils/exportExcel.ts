import * as XLSX from "xlsx";
import type { ParkingRecord } from "../types/record";

function formatToday(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function exportRecordsToExcel(records: ParkingRecord[]): void {
  const rows = records.map((record, index) => ({
    연번: index + 1,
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
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "이용자대장");

  const filename = `공유주차장_이용자대장_${formatToday()}.xlsx`;
  XLSX.writeFile(workbook, filename);
}
