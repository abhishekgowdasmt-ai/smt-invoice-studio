import { seedState } from "../data/seed";
import type { AppState } from "../types";

const KEY = "smt-invoice-studio-v1";

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(seedState);
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.company || !Array.isArray(parsed.parties) || !Array.isArray(parsed.invoices)) {
      return structuredClone(seedState);
    }
    return parsed;
  } catch {
    return structuredClone(seedState);
  }
}

export function saveState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState(): AppState {
  const next = structuredClone(seedState);
  saveState(next);
  return next;
}

export function exportState(state: AppState) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `smt-invoice-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
