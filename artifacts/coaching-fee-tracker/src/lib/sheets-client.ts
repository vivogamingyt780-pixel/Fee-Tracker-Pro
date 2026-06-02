import { Student, Payment } from "./storage";

export type SyncResult = {
  spreadsheetId: string;
  spreadsheetUrl: string;
  studentsUpdated: number;
  paymentsUpdated: number;
};

export type SheetsStatus = {
  connected: boolean;
};

const STORAGE_KEY_ID = "sheets_spreadsheet_id";
const STORAGE_KEY_URL = "sheets_spreadsheet_url";
const STORAGE_KEY_LAST_SYNCED = "sheets_last_synced";

export function getSavedSheetInfo() {
  return {
    spreadsheetId: localStorage.getItem(STORAGE_KEY_ID) ?? null,
    spreadsheetUrl: localStorage.getItem(STORAGE_KEY_URL) ?? null,
    lastSynced: localStorage.getItem(STORAGE_KEY_LAST_SYNCED) ?? null,
  };
}

export function clearSavedSheetInfo() {
  localStorage.removeItem(STORAGE_KEY_ID);
  localStorage.removeItem(STORAGE_KEY_URL);
  localStorage.removeItem(STORAGE_KEY_LAST_SYNCED);
}

export async function checkSheetsStatus(): Promise<SheetsStatus> {
  const res = await fetch("/api/sheets/status");
  if (!res.ok) return { connected: false };
  return res.json() as Promise<SheetsStatus>;
}

export async function syncToSheets(
  students: Student[],
  payments: Payment[],
): Promise<SyncResult> {
  const { spreadsheetId } = getSavedSheetInfo();

  const res = await fetch("/api/sheets/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ students, payments, spreadsheetId }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { error?: string; code?: string };
    if (body.code === "NOT_CONNECTED") {
      throw new Error("NOT_CONNECTED");
    }
    throw new Error(body.error ?? `Sync failed (${res.status})`);
  }

  const result = (await res.json()) as SyncResult;

  localStorage.setItem(STORAGE_KEY_ID, result.spreadsheetId);
  localStorage.setItem(STORAGE_KEY_URL, result.spreadsheetUrl);
  localStorage.setItem(STORAGE_KEY_LAST_SYNCED, new Date().toISOString());

  return result;
}
