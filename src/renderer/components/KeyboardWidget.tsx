import React from 'react';
import {
  FINGER_ZONE_META,
  getKeyTargetForChar,
  US_QWERTY_ROWS,
} from '../../core/keyboard';
import { HandsOverlay } from './HandsOverlay';

interface KeyboardWidgetProps {
  expectedChar: string | null;
  pressedCode: string | null;
  lastOutcome: 'correct' | 'mistake' | null;
}

export const KeyboardWidget: React.FC<KeyboardWidgetProps> = ({
  expectedChar,
  pressedCode,
  lastOutcome,
}) => {
  const target = expectedChar ? getKeyTargetForChar(expectedChar) : null;

  return (
    <div className="keyboard-shell" aria-label="On-screen US QWERTY keyboard">
      <div className="finger-guide">
        {target ? (
          <>
            <span className="finger-guide-next">
              Next: <strong>{target.displayLabel}</strong>
            </span>
            <span className="finger-guide-sep">•</span>
            <span className="finger-pill">
              <span
                className="finger-dot"
                style={{ backgroundColor: FINGER_ZONE_META[target.fingerZone].color }}
              />
              {FINGER_ZONE_META[target.fingerZone].label}
            </span>
            {target.shiftCode && target.shiftFingerZone && (
              <>
                <span className="finger-guide-plus">+</span>
                <span className="finger-pill">
                  <span
                    className="finger-dot"
                    style={{
                      backgroundColor: FINGER_ZONE_META[target.shiftFingerZone].color,
                    }}
                  />
                  {target.shiftCode === 'ShiftLeft' ? 'Left Shift' : 'Right Shift'} (
                  {FINGER_ZONE_META[target.shiftFingerZone].label})
                </span>
              </>
            )}
          </>
        ) : (
          <span className="finger-guide-next">Drill complete</span>
        )}
      </div>

      <div className="keyboard-stage">
        <div className="keyboard-rows">
          {US_QWERTY_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className={`keyboard-row keyboard-row-${rowIdx}`}>
              {row.map((keyDef) => {
                const isTarget = target?.keyCode === keyDef.code;
                const isShiftTarget = target?.shiftCode === keyDef.code;
                const isHighlighted = isTarget || isShiftTarget;
                const isPressed = pressedCode === keyDef.code;
                const zoneColor = FINGER_ZONE_META[keyDef.fingerZone].color;

                const classNames = ['kbd-key'];
                if (isHighlighted) classNames.push('kbd-key-target');
                if (isPressed && lastOutcome === 'correct') classNames.push('kbd-key-correct');
                if (isPressed && lastOutcome === 'mistake') classNames.push('kbd-key-error');
                if (keyDef.code === 'Space') classNames.push('kbd-key-space');

                return (
                  <div
                    key={keyDef.code}
                    className={classNames.join(' ')}
                    style={{
                      flexGrow: keyDef.width ?? 1,
                      ['--zone-color' as string]: zoneColor,
                    }}
                  >
                    {keyDef.shiftLabel && (
                      <span className="kbd-shift-label">{keyDef.shiftLabel}</span>
                    )}
                    <span className="kbd-main-label">
                      {keyDef.code === 'Space'
                        ? 'Space'
                        : keyDef.label.length === 1 && /[a-z]/.test(keyDef.label)
                          ? keyDef.label.toUpperCase()
                          : keyDef.label}
                    </span>
                    {keyDef.homeBump && <span className="kbd-home-bump" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <HandsOverlay target={target} isError={lastOutcome === 'mistake'} />
      </div>
    </div>
  );
};
