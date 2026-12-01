import { SAVE_KEY, SAVE_VERSION } from './constants';
import { GameState } from './types';

export function saveGameState(state: GameState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const payload: GameState = {
      ...state,
      lastSavedAt: Date.now(),
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadGameState(): { state: GameState; elapsedSeconds: number } | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || parsed.version !== SAVE_VERSION || !Array.isArray(parsed.rooms)) {
      return null;
    }
    const elapsedSeconds = parsed.lastSavedAt
      ? Math.max(0, Math.floor((Date.now() - parsed.lastSavedAt) / 1000))
      : 0;
    return { state: parsed, elapsedSeconds };
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}
