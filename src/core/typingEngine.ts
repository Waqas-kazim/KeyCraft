import type { Attempt, Drill, WeakKey } from './types';

export interface TypingState {
  drill: Drill;
  status: 'idle' | 'running' | 'completed';
  cursor: number;
  correctKeystrokes: number;
  mistakes: number;
  errorCountsByKey: Record<string, number>;
  startedAtMs: number | null;
  completedAtMs: number | null;
  lastErrorKey: string | null;
  errorSequence: number;
}

export interface KeystrokeResult {
  state: TypingState;
  outcome: 'ignored' | 'correct' | 'mistake' | 'completed';
  attempt: Attempt | null;
}

export function createTypingState(drill: Drill): TypingState {
  return {
    drill,
    status: 'idle',
    cursor: 0,
    correctKeystrokes: 0,
    mistakes: 0,
    errorCountsByKey: {},
    startedAtMs: null,
    completedAtMs: null,
    lastErrorKey: null,
    errorSequence: 0,
  };
}

export function calculateWpm(correctChars: number, durationMs: number): number {
  if (correctChars <= 0 || durationMs <= 0) {
    return 0;
  }
  const minutes = durationMs / 60_000;
  return Math.round(correctChars / 5 / minutes);
}

export function calculateAccuracy(correctChars: number, mistakes: number): number {
  const total = correctChars + mistakes;
  if (total <= 0) {
    return 100;
  }
  return Math.round((correctChars / total) * 1000) / 10;
}

export function extractWeakKeys(errorCountsByKey: Record<string, number>): WeakKey[] {
  return Object.entries(errorCountsByKey)
    .filter(([, count]) => count > 0)
    .map(([key, mistakes]) => ({ key, mistakes }))
    .sort((a, b) => b.mistakes - a.mistakes || a.key.localeCompare(b.key));
}

export function getLiveMetrics(
  state: TypingState,
  nowMs: number,
): { wpm: number; accuracy: number; progressPercent: number } {
  const endMs = state.completedAtMs ?? nowMs;
  const durationMs = state.startedAtMs !== null ? Math.max(0, endMs - state.startedAtMs) : 0;
  const wpm = calculateWpm(state.correctKeystrokes, durationMs);
  const accuracy = calculateAccuracy(state.correctKeystrokes, state.mistakes);
  const progressPercent =
    state.drill.text.length > 0
      ? Math.round((state.cursor / state.drill.text.length) * 100)
      : 0;

  return { wpm, accuracy, progressPercent };
}

export function processKeystroke(
  state: TypingState,
  key: string,
  nowMs: number,
  createId: () => string = () => `${state.drill.id}-${nowMs}`,
): KeystrokeResult {
  // Ignore completed state and non-character keys (Shift, Control, Alt, Meta, CapsLock, Backspace, etc.)
  if (state.status === 'completed' || key.length !== 1) {
    return { state, outcome: 'ignored', attempt: null };
  }

  const startedAtMs = state.startedAtMs ?? nowMs;
  const expectedChar = state.drill.text[state.cursor];

  if (key === expectedChar) {
    const nextCursor = state.cursor + 1;
    const nextCorrect = state.correctKeystrokes + 1;
    const isCompleted = nextCursor >= state.drill.text.length;

    const nextState: TypingState = {
      ...state,
      status: isCompleted ? 'completed' : 'running',
      cursor: nextCursor,
      correctKeystrokes: nextCorrect,
      startedAtMs,
      completedAtMs: isCompleted ? nowMs : null,
      lastErrorKey: null,
    };

    if (!isCompleted) {
      return { state: nextState, outcome: 'correct', attempt: null };
    }

    const durationMs = Math.max(1, nowMs - startedAtMs);
    const wpm = calculateWpm(nextCorrect, durationMs);
    const accuracy = calculateAccuracy(nextCorrect, state.mistakes);
    const mastered =
      accuracy >= state.drill.target.minAccuracy && wpm >= state.drill.target.minWpm;

    const attempt: Attempt = {
      id: createId(),
      drillId: state.drill.id,
      lessonId: state.drill.lessonId,
      completedAt: new Date(nowMs).toISOString(),
      wpm,
      accuracy,
      mistakes: state.mistakes,
      durationMs,
      mastered,
      weakKeys: extractWeakKeys(state.errorCountsByKey),
    };

    return { state: nextState, outcome: 'completed', attempt };
  }

  // Stop-on-error (blocking): do not advance cursor; record mistake against expected key
  const nextErrors = {
    ...state.errorCountsByKey,
    [expectedChar]: (state.errorCountsByKey[expectedChar] ?? 0) + 1,
  };

  const nextState: TypingState = {
    ...state,
    status: 'running',
    startedAtMs,
    mistakes: state.mistakes + 1,
    errorCountsByKey: nextErrors,
    lastErrorKey: key,
    errorSequence: state.errorSequence + 1,
  };

  return { state: nextState, outcome: 'mistake', attempt: null };
}
