import { useEffect, useRef, useState } from "react";
import { RecordForm } from "../components/form/RecordForm";
import { RecordTable } from "../components/list/RecordTable";
import { useRecords } from "../hooks/useRecords";
import { exportRecordsToExcel } from "../utils/exportExcel";

const TOAST_VISIBLE_MS = 2000;
const TOAST_FADE_MS = 300;

export default function App() {
  const { records, addRecord, updateRecord, deleteRecord } = useRecords();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [toastFading, setToastFading] = useState(false);
  const hideTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const clearToastTimers = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const showToast = (message: string) => {
    clearToastTimers();
    setToastMessage(message);
    setToastFading(false);
    setToastVisible(true);

    hideTimerRef.current = window.setTimeout(() => {
      setToastFading(true);
      fadeTimerRef.current = window.setTimeout(() => {
        setToastVisible(false);
        setToastFading(false);
        fadeTimerRef.current = null;
      }, TOAST_FADE_MS);
      hideTimerRef.current = null;
    }, TOAST_VISIBLE_MS);
  };

  useEffect(() => {
    return () => {
      clearToastTimers();
    };
  }, []);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredRecords =
    trimmedQuery === ""
      ? records
      : records.filter((record) => {
          const name = (record.이름 ?? "").trim().toLowerCase();
          const vehicle = (record.차량번호 ?? "").trim().toLowerCase();
          return name.includes(trimmedQuery) || vehicle.includes(trimmedQuery);
        });

  const countText =
    trimmedQuery === ""
      ? `전체 ${records.length}건`
      : `전체 ${records.length}건 · 검색결과 ${filteredRecords.length}건`;

  const handleExportExcel = () => {
    if (records.length === 0) {
      window.alert("다운로드할 데이터가 없습니다.");
      return;
    }
    exportRecordsToExcel(records);
  };

  const handleSubmitSuccess = (info: { 차량번호: string; 이름: string }) => {
    setIsFormOpen(false);

    const name = info.이름.trim();
    const message = name
      ? `✅ 등록 완료 — ${name} (${info.차량번호})`
      : `✅ 등록 완료 — ${info.차량번호}`;
    showToast(message);
  };

  return (
    <main className="app-container">
      <header className="app-header">
        <span className="app-header-logo">P</span>
        <div className="app-header-text">
          <h1 className="app-title">공유주차장 이용자 대장 관리</h1>
          <p className="app-subtitle">공공기관 주차관리팀</p>
        </div>
      </header>
      <div className="app-content">
        <section className="card action-card">
          <input
            type="text"
            className="search-input"
            placeholder="검색어를 입력하세요"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <p className="record-count">{countText}</p>
          <div className="action-card-actions">
            <button
              type="button"
              className="btn-outline btn-outline-edit"
              onClick={handleExportExcel}
            >
              엑셀 다운로드
            </button>
            <button
              type="button"
              className="btn-new"
              onClick={() => setIsFormOpen((prev) => !prev)}
            >
              + 신규 등록
            </button>
          </div>
        </section>

        {isFormOpen && (
          <RecordForm
            onSubmitRecord={addRecord}
            onSubmitSuccess={handleSubmitSuccess}
          />
        )}

        <RecordTable
          records={filteredRecords}
          totalCount={records.length}
          updateRecord={updateRecord}
          deleteRecord={deleteRecord}
        />
      </div>

      {toastVisible && (
        <div
          className={`toast${toastFading ? " toast-fading" : ""}`}
          role="status"
          aria-live="polite"
        >
          {toastMessage}
        </div>
      )}
    </main>
  );
}
