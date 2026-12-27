import React, { useEffect } from 'react';
import type { Attempt, Drill, Lesson } from '../../core/types';

interface AttemptSummaryProps {
  lesson: Lesson;
  drill: Drill;
  attempt: Attempt;
  hasNextDrill: boolean;
  onRetry: () => void;
  onNextDrill: () => void;
  onBackToCurriculum: () => void;
}

export const AttemptSummary: React.FC<AttemptSummaryProps> = ({
  lesson,
  drill,
  attempt,
  hasNextDrill,
  onRetry,
  onNextDrill,
  onBackToCurriculum,
}) => {
  const seconds = Math.max(0.1, attempt.durationMs / 1000).toFixed(1);
  const canAdvance = attempt.mastered && hasNextDrill;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (canAdvance) {
          onNextDrill();
        } else {
          onRetry();
        }
      } else if (event.key === 'Escape') {
        event.preventDefault();
        onBackToCurriculum();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canAdvance, onNextDrill, onRetry, onBackToCurriculum]);

  return (
    <div className="screen summary-screen">
      <div className="summary-card">
        <div className="summary-breadcrumb">
          Lesson {lesson.number}: {lesson.title} · {drill.title}
        </div>

        <div
          className={`summary-banner ${
            attempt.mastered ? 'summary-banner-pass' : 'summary-banner-retry'
          }`}
        >
          <div className="summary-banner-icon">{attempt.mastered ? '✓' : '↻'}</div>
          <div>
            <h1>{attempt.mastered ? 'Drill Mastered!' : 'Keep Practicing'}</h1>
            <p>
              {attempt.mastered
                ? `You met the mastery target (≥ ${drill.target.minAccuracy}% accuracy and ≥ ${drill.target.minWpm} WPM).`
                : `Reach ≥ ${drill.target.minAccuracy}% accuracy and ≥ ${drill.target.minWpm} WPM to earn Mastery.`}
            </p>
          </div>
        </div>

        <div className="summary-stats-grid">
          <div className="summary-stat">
            <span className="summary-stat-label">Speed</span>
            <span className="summary-stat-value">{attempt.wpm} WPM</span>
            <span className="summary-stat-sub">Target ≥ {drill.target.minWpm}</span>
          </div>
          <div className="summary-stat">
            <span className="summary-stat-label">Accuracy</span>
            <span className="summary-stat-value">{attempt.accuracy}%</span>
            <span className="summary-stat-sub">Target ≥ {drill.target.minAccuracy}%</span>
          </div>
          <div className="summary-stat">
            <span className="summary-stat-label">Mistakes</span>
            <span className="summary-stat-value">{attempt.mistakes}</span>
            <span className="summary-stat-sub">Wrong keystrokes</span>
          </div>
          <div className="summary-stat">
            <span className="summary-stat-label">Duration</span>
            <span className="summary-stat-value">{seconds}s</span>
            <span className="summary-stat-sub">First to last key</span>
          </div>
        </div>

        <section className="weak-keys-section">
          <h3>Weak Keys</h3>
          {attempt.weakKeys.length === 0 ? (
            <p className="weak-keys-empty">Zero mistakes — spotless run!</p>
          ) : (
            <div className="weak-keys-list">
              {attempt.weakKeys.slice(0, 8).map((wk) => (
                <div key={wk.key} className="weak-key-chip">
                  <kbd>{wk.key === ' ' ? 'Space' : wk.key}</kbd>
                  <span>
                    {wk.mistakes} {wk.mistakes === 1 ? 'miss' : 'misses'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="summary-actions">
          {canAdvance ? (
            <>
              <button type="button" className="btn btn-primary btn-lg" onClick={onNextDrill}>
                Next Drill (Enter) →
              </button>
              <button type="button" className="btn btn-secondary" onClick={onRetry}>
                Retry Drill
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary btn-lg" onClick={onRetry}>
                Retry Drill (Enter)
              </button>
              {hasNextDrill && (
                <button type="button" className="btn btn-secondary" onClick={onNextDrill}>
                  Skip to Next Drill →
                </button>
              )}
            </>
          )}
          <button type="button" className="btn btn-ghost" onClick={onBackToCurriculum}>
            Back to Curriculum (Esc)
          </button>
        </div>
      </div>
    </div>
  );
};
