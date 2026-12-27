import React from 'react';
import {
  getCurriculumProgress,
  getNextUnmasteredDrill,
  isLessonMastered,
} from '../../core/progress';
import type { Curriculum, Drill, Lesson, ProgressStore } from '../../core/types';

interface CurriculumViewProps {
  curriculum: Curriculum;
  store: ProgressStore;
  onSelectDrill: (lesson: Lesson, drill: Drill) => void;
}

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  curriculum,
  store,
  onSelectDrill,
}) => {
  const summary = getCurriculumProgress(curriculum, store);
  const nextTarget = getNextUnmasteredDrill(curriculum, store);
  const fallbackTarget = {
    lesson: curriculum.lessons[curriculum.lessons.length - 1],
    drill:
      curriculum.lessons[curriculum.lessons.length - 1].drills[
        curriculum.lessons[curriculum.lessons.length - 1].drills.length - 1
      ],
  };
  const primaryTarget = nextTarget ?? fallbackTarget;

  return (
    <div className="screen curriculum-screen">
      <header className="hero-header">
        <div className="hero-brand">
          <div className="brand-mark">KC</div>
          <div>
            <h1>KeyCraft</h1>
            <p className="subtitle">US QWERTY Touch-Typing Curriculum</p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => onSelectDrill(primaryTarget.lesson, primaryTarget.drill)}
        >
          {nextTarget
            ? `Continue: L${nextTarget.lesson.number} · ${nextTarget.drill.title}`
            : 'Curriculum Mastered — Practice Capstone'}
        </button>
      </header>

      <section className="progress-banner">
        <div className="progress-banner-row">
          <span className="progress-banner-label">
            Overall Mastery: <strong>{summary.masteredDrills}</strong> / {summary.totalDrills}{' '}
            Drills ({summary.masteredLessons} / {summary.totalLessons} Lessons)
          </span>
          <span className="progress-banner-pct">{summary.percent}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${summary.percent}%` }} />
        </div>
      </section>

      <main className="lesson-list">
        {curriculum.lessons.map((lesson) => {
          const lessonMastered = isLessonMastered(lesson, store);
          const masteredCount = lesson.drills.filter(
            (d) => store.drillRecords[d.id]?.mastered,
          ).length;

          return (
            <section
              key={lesson.id}
              className={`lesson-card ${lessonMastered ? 'lesson-card-mastered' : ''}`}
            >
              <div className="lesson-card-header">
                <div className="lesson-title-group">
                  <span className="lesson-number">Lesson {lesson.number}</span>
                  <h2>{lesson.title}</h2>
                  {lessonMastered && <span className="badge badge-success">Mastered</span>}
                </div>
                <div className="lesson-meta">
                  <div className="focus-keys">
                    {lesson.focusKeys.map((k) => (
                      <kbd key={k} className="focus-key-pill">
                        {k}
                      </kbd>
                    ))}
                  </div>
                  <span className="lesson-count">
                    {masteredCount}/{lesson.drills.length}
                  </span>
                </div>
              </div>

              <p className="lesson-desc">{lesson.description}</p>

              <div className="drill-grid">
                {lesson.drills.map((drill, idx) => {
                  const rec = store.drillRecords[drill.id];
                  const isNext = nextTarget?.drill.id === drill.id;

                  return (
                    <button
                      key={drill.id}
                      type="button"
                      className={`drill-tile ${rec?.mastered ? 'drill-tile-mastered' : ''} ${
                        isNext ? 'drill-tile-next' : ''
                      }`}
                      onClick={() => onSelectDrill(lesson, drill)}
                    >
                      <div className="drill-tile-top">
                        <span className="drill-index">Drill {idx + 1}</span>
                        {rec?.mastered ? (
                          <span className="badge badge-success-sm">✓ Mastered</span>
                        ) : isNext ? (
                          <span className="badge badge-accent-sm">Up Next</span>
                        ) : (
                          <span className="badge badge-muted-sm">
                            ≥{drill.target.minAccuracy}% · ≥{drill.target.minWpm} WPM
                          </span>
                        )}
                      </div>
                      <div className="drill-tile-title">{drill.title}</div>
                      <div className="drill-tile-stats">
                        {rec ? (
                          <span>
                            Best: {rec.bestWpm} WPM · {rec.bestAccuracy}%
                          </span>
                        ) : (
                          <span>Not attempted yet</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
};
