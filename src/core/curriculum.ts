import { getKeyTargetForChar } from './keyboard';
import type { Curriculum, Drill, Lesson, MasteryTarget } from './types';

export const DEFAULT_MASTERY_TARGET: MasteryTarget = {
  minAccuracy: 92,
  minWpm: 15,
};

function makeDrill(
  lessonId: string,
  index: number,
  title: string,
  text: string,
  target: MasteryTarget = DEFAULT_MASTERY_TARGET,
): Drill {
  return {
    id: `${lessonId}-d${index}`,
    lessonId,
    title,
    text,
    target,
  };
}

const LESSONS: Lesson[] = [
  {
    id: 'lesson-01',
    number: 1,
    title: 'Home Row Core',
    focusKeys: ['f', 'j', 'd', 'k'],
    description: 'Anchor your index and middle fingers on the F and J bumps.',
    drills: [
      makeDrill('lesson-01', 1, 'Index Anchors: F & J', 'fff jjj fjf jfj ff jj fj jf fjj jff fjfj jfjf'),
      makeDrill('lesson-01', 2, 'Middle Keys: D & K', 'ddd kkk dkd kdk dd kk dk kd dkk kdd dkdk kdkd'),
      makeDrill('lesson-01', 3, 'Home Core Combos', 'fd jk df kj fjdk kdfj fdkj jdfk djkf kfdj dfjk'),
    ],
  },
  {
    id: 'lesson-02',
    number: 2,
    title: 'Home Row Full',
    focusKeys: ['s', 'l', 'a', ';', 'g', 'h'],
    description: 'Complete the entire home row including the center reach keys G and H.',
    drills: [
      makeDrill('lesson-02', 1, 'Ring & Pinky: S L A ;', 'sss lll aaa ;;; sla; ;als asdf jkl; fdsa ;lkj'),
      makeDrill('lesson-02', 2, 'Center Reach: G & H', 'fgf jhj fgh jhg gfh hgf fghj jhgf gash half hall'),
      makeDrill('lesson-02', 3, 'Home Row Words', 'ask lad fad sad all fall hall dash flash glad'),
      makeDrill('lesson-02', 4, 'Home Row Phrases', 'a glad lad had a salad; dad has a half flask;'),
    ],
  },
  {
    id: 'lesson-03',
    number: 3,
    title: 'Top Row Core',
    focusKeys: ['e', 'i', 'r', 'u'],
    description: 'Reach up with your index and middle fingers to E, I, R, and U.',
    drills: [
      makeDrill('lesson-03', 1, 'Middle Reach: E & I', 'ded kik dei kid feed seed side hide ride like'),
      makeDrill('lesson-03', 2, 'Index Reach: R & U', 'frf juj fur rug red run fire sure rule true'),
      makeDrill('lesson-03', 3, 'Top Core Words', 'fresh rush dark leaf real deal life user read'),
    ],
  },
  {
    id: 'lesson-04',
    number: 4,
    title: 'Top Row Full',
    focusKeys: ['w', 'o', 'q', 'p', 't', 'y'],
    description: 'Master the rest of the top row: W, O, Q, P, T, and Y.',
    drills: [
      makeDrill('lesson-04', 1, 'Ring Reach: W & O', 'sws lol wow low row work word wood slow glow'),
      makeDrill('lesson-04', 2, 'Pinky Reach: Q & P', 'aqa ;p; quipquip quit play path part purequip'.replace('quipquip', 'quip').replace('purequip', 'pure')),
      makeDrill('lesson-04', 3, 'Center Top: T & Y', 'ftf jyj try yet type stay style story thirty'),
      makeDrill('lesson-04', 4, 'Top & Home Sentences', 'we type quiet words swiftly while our eyes stay ahead'),
    ],
  },
  {
    id: 'lesson-05',
    number: 5,
    title: 'Bottom Row Core',
    focusKeys: ['c', ',', 'v', 'm'],
    description: 'Curl down cleanly to C, comma, V, and M without looking down.',
    drills: [
      makeDrill('lesson-05', 1, 'Middle Curl: C & ,', 'dcd k,k cat, car, cool, cold, clear, calm, core'),
      makeDrill('lesson-05', 2, 'Index Curl: V & M', 'fvf jmj vim move very warm wave live home time'),
      makeDrill('lesson-05', 3, 'Bottom Core Phrases', 'calm, warm, vivid music came from a clever device'),
    ],
  },
  {
    id: 'lesson-06',
    number: 6,
    title: 'Bottom Row Full',
    focusKeys: ['x', '.', 'z', '/', 'b', 'n'],
    description: 'Finish the bottom row with X, period, Z, slash, B, and N.',
    drills: [
      makeDrill('lesson-06', 1, 'Ring & Pinky: X . Z /', 'sxs l.l aza ;/; fix. box. zero. size. a/b x/y'),
      makeDrill('lesson-06', 2, 'Center Bottom: B & N', 'fbf jnj bin ban bone band burn brain cabin bench'),
      makeDrill('lesson-06', 3, 'Bottom Row Words', 'next zone bold nimble exact bronze canvas balance.'),
      makeDrill('lesson-06', 4, 'Full Row Sentences', 'a nimble fox zipped past the brown cabin near noon.'),
    ],
  },
  {
    id: 'lesson-07',
    number: 7,
    title: 'Full Lowercase Review',
    focusKeys: ['a-z', ',', '.'],
    description: 'Build smooth rhythm across all 26 lowercase letters.',
    drills: [
      makeDrill('lesson-07', 1, 'Common Word Flow', 'the quick brown fox jumps over the lazy dog again.'),
      makeDrill('lesson-07', 2, 'Balanced Rhythm', 'steady fingers find every key when you keep a calm pace.'),
      makeDrill('lesson-07', 3, 'Pangram Practice', 'pack my box with five dozen liquor jugs, then rest.'),
    ],
  },
  {
    id: 'lesson-08',
    number: 8,
    title: 'Left-Hand Capitals',
    focusKeys: ['Right Shift', 'A-G', 'Q-T', 'Z-B'],
    description: 'Hold Right Shift with your right pinky to capitalize left-hand keys.',
    drills: [
      makeDrill('lesson-08', 1, 'Home Left Capitals', 'As At All Sad Dad Far Gas Fast Safe Glad'),
      makeDrill('lesson-08', 2, 'Top & Bottom Left Capitals', 'We Read True Quest Very Bold Clear Extra Zero'),
      makeDrill('lesson-08', 3, 'Left-Capital Sentences', 'Sam went to France. Eve built a crisp green desk.'),
    ],
  },
  {
    id: 'lesson-09',
    number: 9,
    title: 'Right-Hand Capitals',
    focusKeys: ['Left Shift', 'H-L', 'Y-P', 'N-M'],
    description: 'Hold Left Shift with your left pinky to capitalize right-hand keys.',
    drills: [
      makeDrill('lesson-09', 1, 'Home Right Capitals', 'Has Had Jam Jar Keep Kind Lake Lamp Hold'),
      makeDrill('lesson-09', 2, 'Top & Bottom Right Capitals', 'You Use Ink Open Park Moon North Mind Note'),
      makeDrill('lesson-09', 3, 'Mixed Capital Sentences', 'Maya and Liam visited Kyoto, Paris, and Oslo in June.'),
    ],
  },
  {
    id: 'lesson-10',
    number: 10,
    title: 'Basic Punctuation',
    focusKeys: ["'", '?', '!', ':', '"', '-'],
    description: 'Type natural punctuation cleanly with your right pinky.',
    drills: [
      makeDrill('lesson-10', 1, 'Apostrophes & Hyphens', "it's don't won't can't well-known fast-paced touch-typing"),
      makeDrill('lesson-10', 2, 'Questions & Exclamations', 'Ready? Keep going! Did you notice how smooth that felt?'),
      makeDrill('lesson-10', 3, 'Quotes & Colons', 'Rule: "Accuracy first, speed second." Never rush a key!'),
    ],
  },
  {
    id: 'lesson-11',
    number: 11,
    title: 'Real-World Sentences',
    focusKeys: ['Full US QWERTY'],
    description: 'Capstone drills combining full sentences, capitals, and punctuation.',
    drills: [
      makeDrill(
        'lesson-11',
        1,
        'Linux & Craftsmanship',
        'Good tools stay out of your way: they feel crisp, fast, and dependable.',
      ),
      makeDrill(
        'lesson-11',
        2,
        'Focus & Muscle Memory',
        "Don't look down at the keys! Trust your fingers, stay relaxed, and keep a steady rhythm.",
      ),
      makeDrill(
        'lesson-11',
        3,
        'Capstone Passage',
        'Every expert typist started on the home row. Practice daily, fix your weak keys, and watch your speed climb.',
      ),
    ],
  },
];

export const US_QWERTY_CURRICULUM: Curriculum = {
  id: 'us-qwerty-v1',
  layout: 'us-qwerty',
  lessons: LESSONS,
};

export function findDrillById(
  curriculum: Curriculum,
  drillId: string,
): { lesson: Lesson; drill: Drill } | null {
  for (const lesson of curriculum.lessons) {
    for (const drill of lesson.drills) {
      if (drill.id === drillId) {
        return { lesson, drill };
      }
    }
  }
  return null;
}

export function validateCurriculum(curriculum: Curriculum): string[] {
  const errors: string[] = [];
  const lessonIds = new Set<string>();
  const drillIds = new Set<string>();

  if (curriculum.lessons.length === 0) {
    errors.push('Curriculum must contain at least one Lesson.');
  }

  for (const lesson of curriculum.lessons) {
    if (lessonIds.has(lesson.id)) {
      errors.push(`Duplicate Lesson ID: ${lesson.id}`);
    }
    lessonIds.add(lesson.id);

    if (lesson.drills.length === 0) {
      errors.push(`Lesson ${lesson.id} must contain at least one Drill.`);
    }

    for (const drill of lesson.drills) {
      if (drillIds.has(drill.id)) {
        errors.push(`Duplicate Drill ID: ${drill.id}`);
      }
      drillIds.add(drill.id);

      if (drill.lessonId !== lesson.id) {
        errors.push(`Drill ${drill.id} has mismatched lessonId ${drill.lessonId}`);
      }
      if (drill.text.trim().length === 0) {
        errors.push(`Drill ${drill.id} has empty text.`);
      }
      for (const char of drill.text) {
        if (!getKeyTargetForChar(char)) {
          errors.push(`Drill ${drill.id} contains unmapped character "${char}"`);
        }
      }
    }
  }

  return errors;
}
