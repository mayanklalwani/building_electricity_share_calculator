import type { BuildingSettings, MonthlyHistoryRecord } from "@/types";
import { DEFAULT_SETTINGS } from "@/lib/defaults";

const SETTINGS_KEY = "bes_settings_v1";
const HISTORY_KEY = "bes_history_v1";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

export function loadSettings(): BuildingSettings {
  if (!canUseStorage()) return structuredClone(DEFAULT_SETTINGS);
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw) as BuildingSettings;
    if (!parsed.flats?.length) return structuredClone(DEFAULT_SETTINGS);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      flats: parsed.flats,
    };
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(settings: BuildingSettings): void {
  if (!canUseStorage()) return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadHistory(): MonthlyHistoryRecord[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MonthlyHistoryRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistoryRecord(record: MonthlyHistoryRecord): void {
  if (!canUseStorage()) return;
  const existing = loadHistory();
  // Replace same bill month if present
  const filtered = existing.filter((r) => r.billMonth !== record.billMonth);
  filtered.unshift(record);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
}

export function deleteHistoryRecord(id: string): void {
  if (!canUseStorage()) return;
  const existing = loadHistory().filter((r) => r.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(existing));
}

export function getHistoryRecord(id: string): MonthlyHistoryRecord | undefined {
  return loadHistory().find((r) => r.id === id);
}
