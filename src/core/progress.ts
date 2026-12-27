import type {
  Attempt,
  Curriculum,
  Drill,
  DrillMasteryRecord,
  Lesson,
  ProgressStore,
  UserPreferences,
} from './types';

export const DEFAULT_PREFERENCES: UserPreferences = {
  showKeyboard: true,
  soundEnabled: true,
};

export function createEmptyProgressStore(): ProgressStore {
  return {
    schemaVersion: 1,
    drillRecords: {},
    attempts: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

export function recordAttempt(store: ProgressStore, attempt: Attempt): ProgressStore {
  const existing = store.drillRecords[attempt.drillId];
  const updatedRecord: DrillMasteryRecord = existing
    ? {
        drillId: attempt.drillId,
        // Sticky Mastery: once earned, retained across later replays
        mastered: existing.mastered || attempt.mastered,
        bestWpm: Math.max(existing.bestWpm, attempt.wpm),
        bestAccuracy: Math.max(existing.bestAccuracy, attempt.accuracy),
        attemptCount: existing.attemptCount + 1,
        lastAttemptAt: attempt.completedAt,
      }
    : {
        drillId: attempt.drillId,
        mastered: attempt.mastered,
        bestWpm: attempt.wpm,
        bestAccuracy: attempt.accuracy,
        attemptCount: 1,
        lastAttemptAt: attempt.completedAt,
      };

  return {
    ...store,
    drillRecords: {
      ...store.drillRecords,
      [attempt.drillId]: updatedRecord,
    },
    attempts: [...store.attempts, attempt],
  };
}

export function updatePreferences(
  store: ProgressStore,
  partial: Partial<UserPreferences>,
): ProgressStore {
  return {
    ...store,
    preferences: {
      ...store.preferences,
      ...partial,
    },
  };
}

export function isLessonMastered(lesson: Lesson, store: ProgressStore): boolean {
  return (
    lesson.drills.length > 0 &&
    lesson.drills.every((drill) => store.drillRecords[drill.id]?.mastered === true)
  );
}

export function getNextUnmasteredDrill(
  curriculum: Curriculum,
  store: ProgressStore,
): { lesson: Lesson; drill: Drill } | null {
  for (const lesson of curriculum.lessons) {
    for (const drill of lesson.drills) {
      if (!store.drillRecords[drill.id]?.mastered) {
        return { lesson, drill };
      }
    }
  }
  return null;
}

export function getNextDrillAfter(
  curriculum: Curriculum,
  currentDrillId: string,
): { lesson: Lesson; drill: Drill } | null {
  let found = false;
  for (const lesson of curriculum.lessons) {
    for (const drill of lesson.drills) {
      if (found) {
        return { lesson, drill };
      }
      if (drill.id === currentDrillId) {
        found = true;
      }
    }
  }
  return null;
}

export function getCurriculumProgress(
  curriculum: Curriculum,
  store: ProgressStore,
): {
  masteredDrills: number;
  totalDrills: number;
  masteredLessons: number;
  totalLessons: number;
  percent: number;
} {
  let totalDrills = 0;
  let masteredDrills = 0;
  let masteredLessons = 0;

  for (const lesson of curriculum.lessons) {
    totalDrills += lesson.drills.length;
    let lessonDone = lesson.drills.length > 0;
    for (const drill of lesson.drills) {
      if (store.drillRecords[drill.id]?.mastered) {
        masteredDrills += 1;
      } else {
        lessonDone = false;
      }
    }
    if (lessonDone) {
      masteredLessons += 1;
    }
  }

  const percent = totalDrills > 0 ? Math.round((masteredDrills / totalDrills) * 100) : 0;
  return {
    masteredDrills,
    totalDrills,
    masteredLessons,
    totalLessons: curriculum.lessons.length,
    percent,
  };
}

export function parseProgressStore(raw: unknown): ProgressStore {
  if (!raw || typeof raw !== 'object') {
    return createEmptyProgressStore();
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    return createEmptyProgressStore();
  }

  const drillRecords =
    obj.drillRecords && typeof obj.drillRecords === 'object'
      ? (obj.drillRecords as Record<string, DrillMasteryRecord>)
      : {};
  const attempts = Array.isArray(obj.attempts) ? (obj.attempts as Attempt[]) : [];
  const rawPrefs =
    obj.preferences && typeof obj.preferences === 'object'
      ? (obj.preferences as Partial<UserPreferences>)
      : {};

  return {
    schemaVersion: 1,
    drillRecords,
    attempts,
    preferences: {
      showKeyboard:
        typeof rawPrefs.showKeyboard === 'boolean'
          ? rawPrefs.showKeyboard
          : DEFAULT_PREFERENCES.showKeyboard,
      soundEnabled:
        typeof rawPrefs.soundEnabled === 'boolean'
          ? rawPrefs.soundEnabled
          : DEFAULT_PREFERENCES.soundEnabled,
    },
  };
}
