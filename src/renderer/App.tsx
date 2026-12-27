import React, { useCallback, useEffect, useState } from 'react';
import { US_QWERTY_CURRICULUM } from '../core/curriculum';
import {
  createEmptyProgressStore,
  getNextDrillAfter,
  parseProgressStore,
  recordAttempt,
  updatePreferences,
} from '../core/progress';
import type { Attempt, Drill, Lesson, ProgressStore } from '../core/types';
import { AttemptSummary } from './components/AttemptSummary';
import { CurriculumView } from './components/CurriculumView';
import { TypingView } from './components/TypingView';

const LOCAL_FALLBACK_KEY = 'keycraft.progress.v1';

type ScreenState =
  | { view: 'curriculum' }
  | { view: 'typing'; lesson: Lesson; drill: Drill }
  | { view: 'summary'; lesson: Lesson; drill: Drill; attempt: Attempt };

async function loadInitialStore(): Promise<ProgressStore> {
  try {
    if (window.keycraft) {
      const raw = await window.keycraft.loadProgress();
      return parseProgressStore(raw);
    }
    const local = window.localStorage.getItem(LOCAL_FALLBACK_KEY);
    return local ? parseProgressStore(JSON.parse(local)) : createEmptyProgressStore();
  } catch {
    return createEmptyProgressStore();
  }
}

async function persistStore(store: ProgressStore): Promise<void> {
  try {
    if (window.keycraft) {
      await window.keycraft.saveProgress(store);
    } else {
      window.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(store));
    }
  } catch {
    // Non-fatal in UI; state remains in memory for the session
  }
}

export const App: React.FC = () => {
  const [store, setStore] = useState<ProgressStore>(() => createEmptyProgressStore());
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState<ScreenState>({ view: 'curriculum' });

  useEffect(() => {
    let active = true;
    void loadInitialStore().then((initial) => {
      if (active) {
        setStore(initial);
        setLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const commitStore = useCallback((updater: (prev: ProgressStore) => ProgressStore) => {
    setStore((prev) => {
      const next = updater(prev);
      void persistStore(next);
      return next;
    });
  }, []);

  const handleSelectDrill = useCallback((lesson: Lesson, drill: Drill) => {
    setScreen({ view: 'typing', lesson, drill });
  }, []);

  const handleAttemptComplete = useCallback(
    (lesson: Lesson, drill: Drill, attempt: Attempt) => {
      commitStore((prev) => recordAttempt(prev, attempt));
      setScreen({ view: 'summary', lesson, drill, attempt });
    },
    [commitStore],
  );

  const handleToggleKeyboard = useCallback(() => {
    commitStore((prev) =>
      updatePreferences(prev, { showKeyboard: !prev.preferences.showKeyboard }),
    );
  }, [commitStore]);

  const handleToggleSound = useCallback(() => {
    commitStore((prev) =>
      updatePreferences(prev, { soundEnabled: !prev.preferences.soundEnabled }),
    );
  }, [commitStore]);

  if (!loaded) {
    return (
      <div className="screen loading-screen">
        <div className="loading-text">Loading KeyCraft…</div>
      </div>
    );
  }

  if (screen.view === 'typing') {
    return (
      <TypingView
        lesson={screen.lesson}
        drill={screen.drill}
        showKeyboard={store.preferences.showKeyboard}
        soundEnabled={store.preferences.soundEnabled}
        onToggleKeyboard={handleToggleKeyboard}
        onToggleSound={handleToggleSound}
        onBack={() => setScreen({ view: 'curriculum' })}
        onComplete={(attempt) =>
          handleAttemptComplete(screen.lesson, screen.drill, attempt)
        }
      />
    );
  }

  if (screen.view === 'summary') {
    const nextEntry = getNextDrillAfter(US_QWERTY_CURRICULUM, screen.drill.id);
    return (
      <AttemptSummary
        lesson={screen.lesson}
        drill={screen.drill}
        attempt={screen.attempt}
        hasNextDrill={nextEntry !== null}
        onRetry={() =>
          setScreen({ view: 'typing', lesson: screen.lesson, drill: screen.drill })
        }
        onNextDrill={() => {
          if (nextEntry) {
            setScreen({ view: 'typing', lesson: nextEntry.lesson, drill: nextEntry.drill });
          } else {
            setScreen({ view: 'curriculum' });
          }
        }}
        onBackToCurriculum={() => setScreen({ view: 'curriculum' })}
      />
    );
  }

  return (
    <CurriculumView
      curriculum={US_QWERTY_CURRICULUM}
      store={store}
      onSelectDrill={handleSelectDrill}
    />
  );
};
