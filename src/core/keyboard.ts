import type { FingerZone, KeyDefinition } from './types';

export interface FingerZoneMeta {
  label: string;
  shortLabel: string;
  color: string;
}

export const FINGER_ZONE_META: Record<FingerZone, FingerZoneMeta> = {
  'left-pinky': { label: 'Left Pinky', shortLabel: 'L Pinky', color: '#f472b6' },
  'left-ring': { label: 'Left Ring', shortLabel: 'L Ring', color: '#fb923c' },
  'left-middle': { label: 'Left Middle', shortLabel: 'L Mid', color: '#facc15' },
  'left-index': { label: 'Left Index', shortLabel: 'L Index', color: '#4ade80' },
  thumb: { label: 'Thumb', shortLabel: 'Thumb', color: '#94a3b8' },
  'right-index': { label: 'Right Index', shortLabel: 'R Index', color: '#22d3ee' },
  'right-middle': { label: 'Right Middle', shortLabel: 'R Mid', color: '#60a5fa' },
  'right-ring': { label: 'Right Ring', shortLabel: 'R Ring', color: '#a78bfa' },
  'right-pinky': { label: 'Right Pinky', shortLabel: 'R Pinky', color: '#f472b6' },
};

export const US_QWERTY_ROWS: KeyDefinition[][] = [
  // Row 0: Numbers & top symbols
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', fingerZone: 'left-pinky', hand: 'left', row: 0 },
    { code: 'Digit1', label: '1', shiftLabel: '!', fingerZone: 'left-pinky', hand: 'left', row: 0 },
    { code: 'Digit2', label: '2', shiftLabel: '@', fingerZone: 'left-ring', hand: 'left', row: 0 },
    { code: 'Digit3', label: '3', shiftLabel: '#', fingerZone: 'left-middle', hand: 'left', row: 0 },
    { code: 'Digit4', label: '4', shiftLabel: '$', fingerZone: 'left-index', hand: 'left', row: 0 },
    { code: 'Digit5', label: '5', shiftLabel: '%', fingerZone: 'left-index', hand: 'left', row: 0 },
    { code: 'Digit6', label: '6', shiftLabel: '^', fingerZone: 'right-index', hand: 'right', row: 0 },
    { code: 'Digit7', label: '7', shiftLabel: '&', fingerZone: 'right-index', hand: 'right', row: 0 },
    { code: 'Digit8', label: '8', shiftLabel: '*', fingerZone: 'right-middle', hand: 'right', row: 0 },
    { code: 'Digit9', label: '9', shiftLabel: '(', fingerZone: 'right-ring', hand: 'right', row: 0 },
    { code: 'Digit0', label: '0', shiftLabel: ')', fingerZone: 'right-pinky', hand: 'right', row: 0 },
    { code: 'Minus', label: '-', shiftLabel: '_', fingerZone: 'right-pinky', hand: 'right', row: 0 },
    { code: 'Equal', label: '=', shiftLabel: '+', fingerZone: 'right-pinky', hand: 'right', row: 0 },
    { code: 'Backspace', label: '⌫', fingerZone: 'right-pinky', hand: 'right', width: 2, row: 0 },
  ],
  // Row 1: Top alpha row
  [
    { code: 'Tab', label: 'Tab', fingerZone: 'left-pinky', hand: 'left', width: 1.5, row: 1 },
    { code: 'KeyQ', label: 'q', shiftLabel: 'Q', fingerZone: 'left-pinky', hand: 'left', row: 1 },
    { code: 'KeyW', label: 'w', shiftLabel: 'W', fingerZone: 'left-ring', hand: 'left', row: 1 },
    { code: 'KeyE', label: 'e', shiftLabel: 'E', fingerZone: 'left-middle', hand: 'left', row: 1 },
    { code: 'KeyR', label: 'r', shiftLabel: 'R', fingerZone: 'left-index', hand: 'left', row: 1 },
    { code: 'KeyT', label: 't', shiftLabel: 'T', fingerZone: 'left-index', hand: 'left', row: 1 },
    { code: 'KeyY', label: 'y', shiftLabel: 'Y', fingerZone: 'right-index', hand: 'right', row: 1 },
    { code: 'KeyU', label: 'u', shiftLabel: 'U', fingerZone: 'right-index', hand: 'right', row: 1 },
    { code: 'KeyI', label: 'i', shiftLabel: 'I', fingerZone: 'right-middle', hand: 'right', row: 1 },
    { code: 'KeyO', label: 'o', shiftLabel: 'O', fingerZone: 'right-ring', hand: 'right', row: 1 },
    { code: 'KeyP', label: 'p', shiftLabel: 'P', fingerZone: 'right-pinky', hand: 'right', row: 1 },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', fingerZone: 'right-pinky', hand: 'right', row: 1 },
    { code: 'BracketRight', label: ']', shiftLabel: '}', fingerZone: 'right-pinky', hand: 'right', row: 1 },
    { code: 'Backslash', label: '\\', shiftLabel: '|', fingerZone: 'right-pinky', hand: 'right', width: 1.5, row: 1 },
  ],
  // Row 2: Home row
  [
    { code: 'CapsLock', label: 'Caps', fingerZone: 'left-pinky', hand: 'left', width: 1.75, row: 2 },
    { code: 'KeyA', label: 'a', shiftLabel: 'A', fingerZone: 'left-pinky', hand: 'left', row: 2 },
    { code: 'KeyS', label: 's', shiftLabel: 'S', fingerZone: 'left-ring', hand: 'left', row: 2 },
    { code: 'KeyD', label: 'd', shiftLabel: 'D', fingerZone: 'left-middle', hand: 'left', row: 2 },
    { code: 'KeyF', label: 'f', shiftLabel: 'F', fingerZone: 'left-index', hand: 'left', homeBump: true, row: 2 },
    { code: 'KeyG', label: 'g', shiftLabel: 'G', fingerZone: 'left-index', hand: 'left', row: 2 },
    { code: 'KeyH', label: 'h', shiftLabel: 'H', fingerZone: 'right-index', hand: 'right', row: 2 },
    { code: 'KeyJ', label: 'j', shiftLabel: 'J', fingerZone: 'right-index', hand: 'right', homeBump: true, row: 2 },
    { code: 'KeyK', label: 'k', shiftLabel: 'K', fingerZone: 'right-middle', hand: 'right', row: 2 },
    { code: 'KeyL', label: 'l', shiftLabel: 'L', fingerZone: 'right-ring', hand: 'right', row: 2 },
    { code: 'Semicolon', label: ';', shiftLabel: ':', fingerZone: 'right-pinky', hand: 'right', row: 2 },
    { code: 'Quote', label: "'", shiftLabel: '"', fingerZone: 'right-pinky', hand: 'right', row: 2 },
    { code: 'Enter', label: 'Enter', fingerZone: 'right-pinky', hand: 'right', width: 2.25, row: 2 },
  ],
  // Row 3: Bottom alpha row
  [
    { code: 'ShiftLeft', label: 'Shift', fingerZone: 'left-pinky', hand: 'left', width: 2.25, row: 3 },
    { code: 'KeyZ', label: 'z', shiftLabel: 'Z', fingerZone: 'left-pinky', hand: 'left', row: 3 },
    { code: 'KeyX', label: 'x', shiftLabel: 'X', fingerZone: 'left-ring', hand: 'left', row: 3 },
    { code: 'KeyC', label: 'c', shiftLabel: 'C', fingerZone: 'left-middle', hand: 'left', row: 3 },
    { code: 'KeyV', label: 'v', shiftLabel: 'V', fingerZone: 'left-index', hand: 'left', row: 3 },
    { code: 'KeyB', label: 'b', shiftLabel: 'B', fingerZone: 'left-index', hand: 'left', row: 3 },
    { code: 'KeyN', label: 'n', shiftLabel: 'N', fingerZone: 'right-index', hand: 'right', row: 3 },
    { code: 'KeyM', label: 'm', shiftLabel: 'M', fingerZone: 'right-index', hand: 'right', row: 3 },
    { code: 'Comma', label: ',', shiftLabel: '<', fingerZone: 'right-middle', hand: 'right', row: 3 },
    { code: 'Period', label: '.', shiftLabel: '>', fingerZone: 'right-ring', hand: 'right', row: 3 },
    { code: 'Slash', label: '/', shiftLabel: '?', fingerZone: 'right-pinky', hand: 'right', row: 3 },
    { code: 'ShiftRight', label: 'Shift', fingerZone: 'right-pinky', hand: 'right', width: 2.75, row: 3 },
  ],
  // Row 4: Space bar row
  [
    { code: 'Space', label: ' ', fingerZone: 'thumb', hand: 'either', width: 6.5, row: 4 },
  ],
];

export interface KeyTarget {
  keyCode: string;
  shiftCode: 'ShiftLeft' | 'ShiftRight' | null;
  fingerZone: FingerZone;
  shiftFingerZone: FingerZone | null;
  displayLabel: string;
}

const CHAR_LOOKUP = new Map<string, KeyTarget>();

for (const row of US_QWERTY_ROWS) {
  for (const key of row) {
    if (key.label.length === 1) {
      CHAR_LOOKUP.set(key.label, {
        keyCode: key.code,
        shiftCode: null,
        fingerZone: key.fingerZone,
        shiftFingerZone: null,
        displayLabel: key.label === ' ' ? 'Space' : key.label.toUpperCase(),
      });
    }
    if (key.shiftLabel && key.shiftLabel.length === 1) {
      // Opposite-hand Shift rule: left-hand key uses Right Shift; right-hand key uses Left Shift
      const shiftCode: 'ShiftLeft' | 'ShiftRight' =
        key.hand === 'left' ? 'ShiftRight' : 'ShiftLeft';
      const shiftFingerZone: FingerZone =
        shiftCode === 'ShiftRight' ? 'right-pinky' : 'left-pinky';

      CHAR_LOOKUP.set(key.shiftLabel, {
        keyCode: key.code,
        shiftCode,
        fingerZone: key.fingerZone,
        shiftFingerZone,
        displayLabel: key.shiftLabel,
      });
    }
  }
}

export function getKeyTargetForChar(char: string): KeyTarget | null {
  return CHAR_LOOKUP.get(char) ?? null;
}
