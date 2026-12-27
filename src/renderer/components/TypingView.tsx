import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  createTypingState,
  getLiveMetrics,
  processKeystroke,
  type TypingState,
} from '../../core/typingEngine';
import type { Attempt, Drill, Lesson } from '../../core/types';
import { playErrorSound, playKeyClick, playMasteryChime } from '../audio';
import { KeyboardWidget } from './KeyboardWidget';

interface TypingViewProps {
  lesson: Lesson;
  drill: Drill;
  showKeyboard: boolean;
  soundEnabled: boolean;
  onToggleKeyboard: () => void;
  onToggleSound: () => void;
  onBack: () => void;
  onComplete: (attempt: Attempt) => void;
}

export const TypingView: React.FC<TypingViewProps> = ({
  lesson,
  drill,
  showKeyboard,
  soundEnabled,
  onToggleKeyboard,
  onToggleSound,
  onBack,
  onComplete,
}) => {
  const [typingState, setTypingState] = useState<TypingState>(() =>
    createTypingState(drill),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [pressedCode, setPressedCode] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<'correct' | 'mistake' | null>(null);
  const [errorFlash, setErrorFlash] = useState(false);

  const flashTimerRef = useRef<number | null>(null);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;
  const typingStateRef = useRef<TypingState>(typingState);
  typingStateRef.current = typingState;

  // Reset state whenever drill changes
  useEffect(() => {
    const fresh = createTypingState(drill);
    typingStateRef.current = fresh;
    setTypingState(fresh);
    setPressedCode(null);
    setLastOutcome(null);
    setErrorFlash(false);
  }, [drill]);

  // Live WPM tick while running
  useEffect(() => {
    if (typingState.status !== 'running') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [typingState.status]);

  const handleRestart = useCallback(() => {
    const fresh = createTypingState(drill);
    typingStateRef.current = fresh;
    setTypingState(fresh);
    setPressedCode(null);
    setLastOutcome(null);
    setErrorFlash(false);
  }, [drill]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleRestart();
        return;
      }

      // Prevent browser scroll / quick-find on typing keys
      if (event.key === ' ' || event.key === '/' || event.key === "'" || event.key === 'Tab') {
        event.preventDefault();
      }

      // Ignore Ctrl/Alt/Meta shortcuts
      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }

      const timestamp = Date.now();
      setNowMs(timestamp);

      const res = processKeystroke(typingStateRef.current, event.key, timestamp);
      if (res.outcome === 'ignored') return;

      typingStateRef.current = res.state;
      setTypingState(res.state);

      setPressedCode(event.code);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }

      if (res.outcome === 'mistake') {
        setLastOutcome('mistake');
        setErrorFlash(true);
        if (soundRef.current) playErrorSound();
        flashTimerRef.current = window.setTimeout(() => {
          setPressedCode(null);
          setErrorFlash(false);
        }, 180);
      } else if (res.outcome === 'correct') {
        setLastOutcome('correct');
        setErrorFlash(false);
        if (soundRef.current) playKeyClick();
        flashTimerRef.current = window.setTimeout(() => {
          setPressedCode(null);
        }, 120);
      } else if (res.outcome === 'completed' && res.attempt) {
        setLastOutcome('correct');
        setErrorFlash(false);
        if (soundRef.current) {
          if (res.attempt.mastered) {
            playMasteryChime();
          } else {
            playKeyClick();
          }
        }
        onComplete(res.attempt);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, [handleRestart, onComplete]);

  const metrics = getLiveMetrics(typingState, nowMs);
  const expectedChar =
    typingState.cursor < drill.text.length ? drill.text[typingState.cursor] : null;

  return (
    <div className="screen typing-screen">
      <header className="typing-topbar">
        <div className="topbar-left">
          <button type="button" className="btn btn-ghost" onClick={onBack}>
            ← Curriculum
          </button>
          <div className="topbar-titles">
            <span className="topbar-lesson">
              Lesson {lesson.number}: {lesson.title}
            </span>
            <h2>{drill.title}</h2>
          </div>
        </div>

        <div className="topbar-controls">
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${showKeyboard ? 'btn-active' : ''}`}
            onClick={onToggleKeyboard}
          >
            Keyboard: {showKeyboard ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${soundEnabled ? 'btn-active' : ''}`}
            onClick={onToggleSound}
          >
            Sound: {soundEnabled ? 'On' : 'Off'}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleRestart}>
            Restart (Esc)
          </button>
        </div>
      </header>

      <section className="metrics-strip">
        <div className="metric-box">
          <span className="metric-label">WPM</span>
          <span className="metric-value">{metrics.wpm}</span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Accuracy</span>
          <span className="metric-value">{metrics.accuracy}%</span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Mistakes</span>
          <span className="metric-value">{typingState.mistakes}</span>
        </div>
        <div className="metric-box">
          <span className="metric-label">Progress</span>
          <span className="metric-value">{metrics.progressPercent}%</span>
        </div>
        <div className="metric-box metric-box-target">
          <span className="metric-label">Mastery Target</span>
          <span className="metric-value-sm">
            ≥ {drill.target.minAccuracy}% · ≥ {drill.target.minWpm} WPM
          </span>
        </div>
      </section>

      <div className="progress-track progress-track-thin">
        <div className="progress-fill" style={{ width: `${metrics.progressPercent}%` }} />
      </div>

      <main className="typing-arena">
        <div
          className={`drill-text-box ${errorFlash ? 'drill-text-error' : ''}`}
          aria-live="off"
        >
          {drill.text.split('').map((ch, idx) => {
            let cls = 'char-upcoming';
            if (idx < typingState.cursor) {
              cls = 'char-done';
            } else if (idx === typingState.cursor) {
              cls = errorFlash ? 'char-current char-current-error' : 'char-current';
            }
            const displayChar = ch === ' ' && idx === typingState.cursor ? '␣' : ch;
            return (
              <span key={idx} className={cls}>
                {displayChar}
              </span>
            );
          })}
        </div>

        <div className="typing-hint">
          {typingState.status === 'idle'
            ? 'Start typing to begin · Press Esc anytime to restart'
            : errorFlash
              ? `Wrong key — press "${expectedChar === ' ' ? 'Space' : expectedChar}" to continue`
              : 'Keep your eyes on the screen and trust your fingers'}
        </div>
      </main>

      {showKeyboard && (
        <KeyboardWidget
          expectedChar={expectedChar}
          pressedCode={pressedCode}
          lastOutcome={lastOutcome}
        />
      )}
    </div>
  );
};
