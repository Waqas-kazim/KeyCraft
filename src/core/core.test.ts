import { describe, expect, it } from 'vitest';
import { US_QWERTY_CURRICULUM, validateCurriculum } from './curriculum';
import { getKeyTargetForChar } from './keyboard';
import {
  createEmptyProgressStore,
  getCurriculumProgress,
  getNextDrillAfter,
  getNextUnmasteredDrill,
  isLessonMastered,
  parseProgressStore,
  recordAttempt,
} from './progress';
import {
  calculateAccuracy,
  calculateWpm,
  createTypingState,
  processKeystroke,
} from './typingEngine';
import type { Attempt, Drill } from './types';

const SAMPLE_DRILL: Drill = {
  id: 'test-d1',
  lessonId: 'test-l1',
  title: 'Sample Drill',
  text: 'fJ a',
  target: { minAccuracy: 92, minWpm: 15 },
};

describe('US QWERTY keyboard mapping', () => {
  it('maps lowercase letters without Shift', () => {
    const f = getKeyTargetForChar('f');
    expect(f).toMatchObject({
      keyCode: 'KeyF',
      shiftCode: null,
      fingerZone: 'left-index',
    });
  });

  it('uses opposite-hand Shift for uppercase letters and symbols', () => {
    // Left-hand key A -> Right Shift
    const upperA = getKeyTargetForChar('A');
    expect(upperA).toMatchObject({
      keyCode: 'KeyA',
      shiftCode: 'ShiftRight',
      fingerZone: 'left-pinky',
      shiftFingerZone: 'right-pinky',
    });

    // Right-hand key J -> Left Shift
    const upperJ = getKeyTargetForChar('J');
    expect(upperJ).toMatchObject({
      keyCode: 'KeyJ',
      shiftCode: 'ShiftLeft',
      fingerZone: 'right-index',
      shiftFingerZone: 'left-pinky',
    });

    // Right-hand symbol ? -> Left Shift
    const question = getKeyTargetForChar('?');
    expect(question).toMatchObject({
      keyCode: 'Slash',
      shiftCode: 'ShiftLeft',
    });
  });
});

describe('Curriculum validation', () => {
  it('has 11 Lessons and zero validation errors', () => {
    expect(US_QWERTY_CURRICULUM.lessons).toHaveLength(11);
    expect(validateCurriculum(US_QWERTY_CURRICULUM)).toEqual([]);
  });
});

describe('Typing engine (stop-on-error)', () => {
  it('ignores bare modifier keys without counting mistakes or starting timer', () => {
    const initial = createTypingState(SAMPLE_DRILL);
    const res = processKeystroke(initial, 'Shift', 1000);
    expect(res.outcome).toBe('ignored');
    expect(res.state.startedAtMs).toBeNull();
    expect(res.state.mistakes).toBe(0);
    expect(res.state.cursor).toBe(0);
  });

  it('blocks cursor on wrong key, records Weak Key against expected char, and completes cleanly', () => {
    let state = createTypingState(SAMPLE_DRILL);

    // 1st char: 'f' at t=1000
    let res = processKeystroke(state, 'f', 1000);
    expect(res.outcome).toBe('correct');
    expect(res.state.cursor).toBe(1);
    expect(res.state.startedAtMs).toBe(1000);
    state = res.state;

    // Bare Shift before 'J' -> ignored
    res = processKeystroke(state, 'Shift', 1200);
    expect(res.outcome).toBe('ignored');
    state = res.state;

    // Wrong key 'j' (lowercase) instead of 'J' -> blocked!
    res = processKeystroke(state, 'j', 1400);
    expect(res.outcome).toBe('mistake');
    expect(res.state.cursor).toBe(1);
    expect(res.state.mistakes).toBe(1);
    expect(res.state.errorCountsByKey['J']).toBe(1);
    state = res.state;

    // Correct 'J'
    res = processKeystroke(state, 'J', 1600);
    expect(res.outcome).toBe('correct');
    expect(res.state.cursor).toBe(2);
    state = res.state;

    // Space
    res = processKeystroke(state, ' ', 1800);
    expect(res.outcome).toBe('correct');
    state = res.state;

    // Final char 'a' at t=3000 (duration = 2000ms)
    res = processKeystroke(state, 'a', 3000);
    expect(res.outcome).toBe('completed');
    expect(res.attempt).not.toBeNull();
    expect(res.attempt?.mistakes).toBe(1);
    expect(res.attempt?.accuracy).toBe(80); // 4 / (4 + 1) = 80%
    expect(res.attempt?.wpm).toBe(24); // (4/5) / (2000/60000) = 0.8 / (1/30) = 24
    expect(res.attempt?.mastered).toBe(false); // 80% < 92%
    expect(res.attempt?.weakKeys).toEqual([{ key: 'J', mistakes: 1 }]);
  });

  it('computes WPM and accuracy accurately', () => {
    expect(calculateWpm(50, 60_000)).toBe(10);
    expect(calculateWpm(250, 60_000)).toBe(50);
    expect(calculateWpm(0, 10_000)).toBe(0);
    expect(calculateAccuracy(46, 4)).toBe(92);
    expect(calculateAccuracy(50, 0)).toBe(100);
  });
});

describe('Progress store & sticky Mastery', () => {
  it('retains Mastery across lower-scoring replays and tracks personal bests', () => {
    let store = createEmptyProgressStore();
    const firstDrill = US_QWERTY_CURRICULUM.lessons[0].drills[0];

    const passingAttempt: Attempt = {
      id: 'a1',
      drillId: firstDrill.id,
      lessonId: firstDrill.lessonId,
      completedAt: '2026-12-27T04:00:00.000Z',
      wpm: 28,
      accuracy: 96,
      mistakes: 2,
      durationMs: 12000,
      mastered: true,
      weakKeys: [{ key: 'f', mistakes: 2 }],
    };

    const failingReplay: Attempt = {
      id: 'a2',
      drillId: firstDrill.id,
      lessonId: firstDrill.lessonId,
      completedAt: '2026-12-27T04:05:00.000Z',
      wpm: 35,
      accuracy: 84,
      mistakes: 8,
      durationMs: 9000,
      mastered: false,
      weakKeys: [{ key: 'j', mistakes: 8 }],
    };

    store = recordAttempt(store, passingAttempt);
    store = recordAttempt(store, failingReplay);

    const record = store.drillRecords[firstDrill.id];
    expect(record.mastered).toBe(true); // Sticky Mastery!
    expect(record.bestWpm).toBe(35);
    expect(record.bestAccuracy).toBe(96);
    expect(record.attemptCount).toBe(2);
    expect(store.attempts).toHaveLength(2);
  });

  it('finds next unmastered Drill, next Drill in sequence, and Lesson Mastery', () => {
    let store = createEmptyProgressStore();
    const lesson1 = US_QWERTY_CURRICULUM.lessons[0];

    expect(isLessonMastered(lesson1, store)).toBe(false);
    expect(getNextUnmasteredDrill(US_QWERTY_CURRICULUM, store)?.drill.id).toBe(
      lesson1.drills[0].id,
    );

    for (const drill of lesson1.drills) {
      store = recordAttempt(store, {
        id: `a-${drill.id}`,
        drillId: drill.id,
        lessonId: lesson1.id,
        completedAt: '2026-12-27T04:00:00.000Z',
        wpm: 25,
        accuracy: 98,
        mistakes: 1,
        durationMs: 10000,
        mastered: true,
        weakKeys: [],
      });
    }

    expect(isLessonMastered(lesson1, store)).toBe(true);
    expect(getNextUnmasteredDrill(US_QWERTY_CURRICULUM, store)?.lesson.id).toBe('lesson-02');
    expect(getNextDrillAfter(US_QWERTY_CURRICULUM, lesson1.drills[2].id)?.lesson.id).toBe(
      'lesson-02',
    );

    const summary = getCurriculumProgress(US_QWERTY_CURRICULUM, store);
    expect(summary.masteredLessons).toBe(1);
    expect(summary.masteredDrills).toBe(lesson1.drills.length);
  });

  it('safely falls back to empty store on invalid JSON', () => {
    expect(parseProgressStore(null)).toEqual(createEmptyProgressStore());
    expect(parseProgressStore({ schemaVersion: 999 })).toEqual(createEmptyProgressStore());
  });
});
