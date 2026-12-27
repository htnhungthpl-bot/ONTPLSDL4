import React, { useEffect, useState } from 'react';
import {
  fetchLeaderboardFromSheets,
  getScriptUrl,
  LeaderboardRow,
  saveScriptUrl,
} from '../utils/sheets';
import { ORIGINAL_PDF_URL } from '../data/questionBank';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (url: string) => void;
}

const GAS_CODE_TEMPLATE = `const SHEET_NAME = 'KetQua_LSDL4';
const HEADERS = [
  'Thời điểm',
  'Họ và tên',
  'Lớp',
  'Chế độ',
  'Điểm',
  'Số câu đúng',
  'Tổng số câu',
  'Thời gian',
  'Phần 1',
  'Phần 2',
  'Phần 3',
  'Chi tiết'
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0D9488')
      .setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const sheet = getOrCreateSheet_();
    const nowStr = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');

    sheet.appendRow([
      nowStr,
      data.hoTen || '',
      data.lop || '',
      data.cheDo || '',
      Number(data.diem || 0),
      Number(data.soCauDung || 0),
      Number(data.tongSoCau || 0),
      data.thoiGian || '',
      data.phan1 || '',
      data.phan2 || '',
      data.phan3 || '',
      data.chiTiet || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  try {
    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'ok', data: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    const rows = values
      .filter((r) => String(r[1] || '').trim() !== '')
      .map((r) => ({
        thoiDiem: String(r[0] || ''),
        hoTen: String(r[1] || ''),
        lop: String(r[2] || ''),
        cheDo: String(r[3] || ''),
        diem: Number(r[4] || 0),
        soCauDung: Number(r[5] || 0),
        tongSoCau: Number(r[6] || 0),
        thoiGian: String(r[7] || ''),
        phan1: String(r[8] || ''),
        phan2: String(r[9] || ''),
        phan3: String(r[10] || '')
      }));

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', data: rows }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err), data: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  onSaved,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [testState, setTestState] = useState<{
    kind: 'idle' | 'loading' | 'warn' | 'ok' | 'error';
    text: string;
  }>({ kind: 'idle', text: '' });

  useEffect(() => {
    if (open) {
      setUrlInput(getScriptUrl());
      setTestState({ kind: 'idle', text: '' });
      setCopiedCode(false);
    }
  }, [open]);

  if (!open) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(GAS_CODE_TEMPLATE);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      setShowScriptCode(true);
    }
  };

  const handleTest = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setTestState({
        kind: 'warn',
        text: '⚠️ Vui lòng nhập URL Web App trước khi kiểm tra.',
      });
      return;
    }
    setTestState({ kind: 'loading', text: '⏳ Đang kiểm tra kết nối...' });
    try {
      await fetch(`${trimmed}${trimmed.includes('?') ? '&' : '?'}action=leaderboard`);
      setTestState({
        kind: 'ok',
        text: '✅ Kết nối tới Apps Script thành công!',
      });
    } catch {
      setTestState({
        kind: 'error',
        text: '❌ Không kết nối được. Kiểm tra lại URL hoặc quyền "Bất kỳ ai".',
      });
    }
  };

  const handleSave = () => {
    const trimmed = urlInput.trim();
    saveScriptUrl(trimmed);
    onSaved(getScriptUrl());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cài đặt kết nối Google Apps Script"
    >
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 border-2 border-teal-100 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-[#0D9488]">
            ⚙️ Cài đặt kết nối Google Apps Script
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-black text-slate-600 cursor-pointer"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        <p className="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed">
          Giáo viên dán đường link <b>Web App URL</b> (kết thúc bằng{' '}
          <code className="bg-slate-100 px-1 rounded">/exec</code>) sau khi triển khai
          Apps Script trên Google Sheets. Link sẽ được lưu tự động trên trình duyệt.
        </p>

        <div>
          <label
            htmlFor="input-script-url"
            className="block text-xs font-black text-teal-800 uppercase mb-1"
          >
            Google Apps Script Web App URL
          </label>
          <input
            id="input-script-url"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://script.google.com/macros/s/.../exec"
            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-teal-200 focus:border-[#0D9488] outline-none font-bold text-xs sm:text-sm text-slate-800"
          />
        </div>

        {testState.kind !== 'idle' && (
          <div
            className={`text-xs font-extrabold px-3 py-2 rounded-xl ${
              testState.kind === 'ok'
                ? 'bg-emerald-50 text-emerald-800'
                : testState.kind === 'error'
                ? 'bg-rose-50 text-rose-800'
                : testState.kind === 'loading'
                ? 'bg-teal-50 text-teal-800'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {testState.text}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowScriptCode((prev) => !prev)}
              className="btn-pop bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-black cursor-pointer"
            >
              {showScriptCode ? 'Ẩn mã Apps Script' : '📋 Xem mã Apps Script'}
            </button>
            <button
              type="button"
              onClick={handleCopyCode}
              className="btn-pop bg-teal-50 hover:bg-teal-100 border-2 border-teal-200 text-teal-800 px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer"
            >
              {copiedCode ? '✅ Đã sao chép' : 'Sao chép mã'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTest}
              className="btn-pop bg-orange-50 hover:bg-orange-100 border-2 border-orange-200 text-[#F97316] px-4 py-2 rounded-xl text-xs font-black cursor-pointer"
            >
              🔌 Kiểm tra kết nối
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="btn-pop bg-[#0D9488] hover:bg-teal-700 text-white px-5 py-2 rounded-xl text-xs font-black cursor-pointer"
            >
              💾 Lưu URL
            </button>
          </div>
        </div>

        {showScriptCode && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-extrabold text-slate-600">
              Vào Google Sheets → Tiện ích mở rộng → Apps Script → dán mã dưới đây → Triển khai (Ứng dụng web, quyền truy cập: Bất kỳ ai):
            </p>
            <pre className="bg-slate-900 text-slate-100 text-[11px] leading-relaxed p-3 rounded-2xl overflow-x-auto max-h-56 font-mono">
              {GAS_CODE_TEMPLATE}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

interface LeaderboardModalProps {
  open: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  open,
  onClose,
  onOpenSettings,
}) => {
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<'sheets' | 'local'>('local');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    void fetchLeaderboardFromSheets().then((res) => {
      if (!active) return;
      const sorted = [...res.rows].sort((a, b) => {
        const da = Number(a.diem ?? a.score ?? 0);
        const db = Number(b.diem ?? b.score ?? 0);
        if (db !== da) return db - da;
        return String(a.thoiGian ?? a.time ?? '').localeCompare(
          String(b.thoiGian ?? b.time ?? '')
        );
      });
      setSource(res.source);
      setRows(sorted.slice(0, 20));
      setError(res.error ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng xếp hạng"
    >
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 border-2 border-orange-200 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-[#F97316]">
              🏆 Bảng xếp hạng {source === 'sheets' ? '(Google Sheets)' : '(Lưu trên máy)'}
            </h3>
            {source === 'local' && (
              <p className="text-xs font-bold text-slate-500 mt-0.5">
                Chưa dán URL Google Sheets — đang hiển thị điểm lưu trên thiết bị này.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-black text-slate-600 cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto flex-1 space-y-2 pr-1">
          {loading ? (
            <p className="text-sm font-bold text-teal-700 text-center py-8">
              ⏳ Đang tải bảng xếp hạng...
            </p>
          ) : error ? (
            <p className="text-sm font-extrabold text-rose-600 text-center py-8">
              {error}
            </p>
          ) : rows.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <div className="text-4xl">⚙️</div>
              <p className="text-sm font-extrabold text-amber-700">
                {source === 'local'
                  ? 'Chưa có lượt làm bài nào và chưa kết nối Google Apps Script.'
                  : 'Chưa có dữ liệu điểm trên bảng xếp hạng.'}
              </p>
              {source === 'local' && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="btn-pop mt-2 bg-teal-50 hover:bg-teal-100 border-2 border-teal-200 text-teal-800 px-4 py-2 rounded-xl text-xs font-black cursor-pointer"
                >
                  ⚙️ Mở Cài đặt GV để dán URL Web App
                </button>
              )}
            </div>
          ) : (
            rows.map((r, i) => {
              const medal =
                i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`;
              const score = Number(r.diem ?? r.score ?? 0);
              return (
                <div
                  key={i}
                  className={`flex items-center justify-between gap-3 p-3 rounded-2xl border ${
                    i < 3
                      ? 'bg-orange-50 border-orange-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center font-black text-sm shrink-0">
                      {medal}
                    </span>
                    <div className="min-w-0">
                      <div className="font-black text-sm text-slate-800 truncate">
                        {r.hoTen || r.name || 'Học sinh'}
                      </div>
                      <div className="text-xs font-bold text-slate-500">
                        Lớp {r.lop || r.class || '--'} • ⏱{' '}
                        {r.thoiGian || r.time || '--'}
                        {r.cheDo ? ` • ${r.cheDo}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="font-black text-base text-[#0D9488] shrink-0 tabular-nums">
                    {score.toFixed(1)}đ
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

interface PdfModalProps {
  open: boolean;
  onClose: () => void;
}

export const PdfModal: React.FC<PdfModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Đề cương ôn tập PDF"
    >
      <div className="bg-white rounded-3xl max-w-4xl w-full h-[85vh] border-2 border-teal-100 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-teal-100 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black text-[#0D9488]">
              📄 Đề cương ôn tập Lịch sử &amp; Địa lí lớp 4 (CK1)
            </h3>
            <p className="text-xs font-bold text-slate-500">
              Bản PDF gốc dùng để soạn ngân hàng câu hỏi
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={ORIGINAL_PDF_URL}
              download
              className="btn-pop bg-teal-50 hover:bg-teal-100 border-2 border-teal-200 text-teal-800 px-3 py-1.5 rounded-xl text-xs font-black"
            >
              ⬇️ Tải PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 font-black text-slate-600 cursor-pointer"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="flex-1 bg-slate-100">
          <iframe
            src={ORIGINAL_PDF_URL}
            title="Đề cương ôn tập Lịch sử và Địa lí 4 CK1"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
};
