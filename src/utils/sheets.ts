const GAS_STORAGE_KEY = 'lsdl4_gas_url';
const STUDENT_PROFILE_KEY = 'lsdl4_student_profile';
const LOCAL_LEADERBOARD_KEY = 'lsdl4_local_leaderboard';

export interface SheetResultPayload {
  hoTen: string;
  lop: string;
  cheDo: string;
  diem: number;
  soCauDung: number;
  tongSoCau: number;
  thoiGian: string;
  phan1: string;
  phan2: string;
  phan3: string;
  chiTiet: string;
  timestamp?: string;
}

export interface LeaderboardRow {
  hoTen?: string;
  name?: string;
  lop?: string;
  class?: string;
  diem?: number | string;
  score?: number | string;
  thoiGian?: string;
  time?: string;
  cheDo?: string;
}

export const DEFAULT_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbz3QFOmo5kS3NuAhLAWb7ngkncVHmtF2D97JCDqYLsa3P9U5JIDX4QHEp0njFBKnzceYQ/exec';

export function getScriptUrl(): string {
  try {
    const saved = localStorage.getItem(GAS_STORAGE_KEY);
    return saved && saved.trim() ? saved.trim() : DEFAULT_SCRIPT_URL;
  } catch {
    return DEFAULT_SCRIPT_URL;
  }
}

export function saveScriptUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (!trimmed || trimmed === DEFAULT_SCRIPT_URL) {
      localStorage.removeItem(GAS_STORAGE_KEY);
    } else {
      localStorage.setItem(GAS_STORAGE_KEY, trimmed);
    }
  } catch {
    // Ignore storage error
  }
}

export function loadStudentProfile(): { name: string; className: string } {
  try {
    const raw = localStorage.getItem(STUDENT_PROFILE_KEY);
    if (!raw) return { name: '', className: '' };
    const parsed = JSON.parse(raw) as { name?: string; className?: string };
    return {
      name: parsed.name ?? '',
      className: parsed.className ?? '',
    };
  } catch {
    return { name: '', className: '' };
  }
}

export function saveStudentProfile(name: string, className: string): void {
  try {
    localStorage.setItem(
      STUDENT_PROFILE_KEY,
      JSON.stringify({ name: name.trim(), className: className.trim() })
    );
  } catch {
    // Ignore
  }
}

export function saveLocalLeaderboardEntry(payload: SheetResultPayload): void {
  try {
    const existing = loadLocalLeaderboard();
    const next = [
      { ...payload, timestamp: new Date().toISOString() },
      ...existing,
    ].slice(0, 30);
    localStorage.setItem(LOCAL_LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export function loadLocalLeaderboard(): SheetResultPayload[] {
  try {
    const raw = localStorage.getItem(LOCAL_LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SheetResultPayload[]) : [];
  } catch {
    return [];
  }
}

export async function postResultToSheets(
  payload: SheetResultPayload
): Promise<'no-url' | 'ok' | 'error'> {
  saveLocalLeaderboardEntry(payload);
  const url = getScriptUrl();
  if (!url) return 'no-url';

  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return 'ok';
  } catch {
    return 'error';
  }
}

export async function fetchLeaderboardFromSheets(): Promise<{
  source: 'sheets' | 'local';
  rows: LeaderboardRow[];
  error?: string;
}> {
  const url = getScriptUrl();
  if (!url) {
    const localRows = loadLocalLeaderboard();
    return { source: 'local', rows: localRows };
  }

  try {
    const res = await fetch(
      `${url}${url.includes('?') ? '&' : '?'}action=leaderboard`
    );
    const data = await res.json();
    const rows: LeaderboardRow[] = Array.isArray(data)
      ? data
      : data.data || data.rows || [];
    return { source: 'sheets', rows };
  } catch {
    return {
      source: 'sheets',
      rows: [],
      error:
        'Không thể tải bảng xếp hạng. Hãy kiểm tra lại quyền truy cập Web App ("Bất kỳ ai").',
    };
  }
}
