export type FingerZone =
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export type Hand = 'left' | 'right' | 'either';

export interface KeyDefinition {
  code: string;
  label: string;
  shiftLabel?: string;
  fingerZone: FingerZone;
  hand: Hand;
  width?: number;
  homeBump?: boolean;
  row: number;
}

export interface MasteryTarget {
  minAccuracy: number;
  minWpm: number;
}

export interface Drill {
  id: string;
  lessonId: string;
  title: string;
  text: string;
  target: MasteryTarget;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  focusKeys: string[];
  description: string;
  drills: Drill[];
}

export interface Curriculum {
  id: string;
  layout: 'us-qwerty';
  lessons: Lesson[];
}

export interface WeakKey {
  key: string;
  mistakes: number;
}

export interface Attempt {
  id: string;
  drillId: string;
  lessonId: string;
  completedAt: string;
  wpm: number;
  accuracy: number;
  mistakes: number;
  durationMs: number;
  mastered: boolean;
  weakKeys: WeakKey[];
}

export interface DrillMasteryRecord {
  drillId: string;
  mastered: boolean;
  bestWpm: number;
  bestAccuracy: number;
  attemptCount: number;
  lastAttemptAt: string;
}

export interface UserPreferences {
  showKeyboard: boolean;
  soundEnabled: boolean;
}

export interface ProgressStore {
  schemaVersion: 1;
  drillRecords: Record<string, DrillMasteryRecord>;
  attempts: Attempt[];
  preferences: UserPreferences;
}
