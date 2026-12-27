import React from 'react';
import { FINGER_ZONE_META, type KeyTarget } from '../../core/keyboard';
import type { FingerZone } from '../../core/types';

interface HandsOverlayProps {
  target: KeyTarget | null;
  isError: boolean;
}

interface FingerOverlay {
  key: string;
  zone: FingerZone;
  /** Filled highlight shape matching the finger inside the unified hand silhouette */
  highlightFill: string;
  /** Open-bottom outline along the left, tip, and right edges of the finger (no hard seam on palm) */
  highlightStroke: string;
  /** Anatomical fingernail path angled along the finger */
  nailPath: string;
  /** Subtle cuticle / nail-edge curve */
  nailTipPath: string;
  /** Crisp PIP / DIP knuckle crease lines */
  creases: string[];
  /** Fingertip center for subtle active glow */
  tipCenter: { x: number; y: number };
}

// 1:1 coordinate system with .keyboard-stage (820 x 362):
// Home Row (row 2) center Y = 127:
//   Left:  A = 118, S = 174, D = 230, F = 286
//   Right: J = 454, K = 510, L = 565, ; = 621
// Spacebar (row 4) center Y = 231, X spans ~230..590.
// Mirror axis x = 370 (translate(740 0) scale(-1 1)) maps every Left Home Row fingertip
// to its corresponding Right Home Row key within 0.5px.

/**
 * Single continuous anatomical dorsal Left Hand silhouette:
 * Wrist -> outer palm -> splayed Pinky (A) -> web -> Ring (S) -> web ->
 * Middle (D) -> web -> Index (F) -> purlicue -> Thumb (Space) -> thenar -> wrist.
 */
const UNIFIED_LEFT_HAND_PATH = `
  M 156 362
  C 149 338, 138 308, 135 278
  C 132 254, 136 236, 139 226
  C 129 198, 117 170, 108 147
  C 104 134, 121 126, 129 138
  C 140 162, 152 190, 165 217
  C 167 222, 171 221, 172 216
  C 170 186, 167 155, 164 130
  C 163 116, 183 114, 185 128
  C 190 156, 195 185, 199 211
  C 200 216, 204 216, 205 211
  C 210 180, 215 148, 219 123
  C 221 109, 241 111, 241 125
  C 239 152, 237 183, 235 213
  C 235 218, 239 219, 241 214
  C 252 186, 265 156, 276 132
  C 282 119, 300 126, 295 140
  C 286 168, 275 199, 267 231
  C 265 245, 267 260, 273 268
  C 278 274, 286 272, 295 262
  C 309 246, 325 231, 342 225
  C 351 222, 358 228, 353 239
  C 346 253, 334 268, 320 284
  C 304 302, 288 320, 274 340
  C 267 350, 263 356, 260 362
  Z
`;

/** Subtle MCP knuckle ticks + dorsal contour marks (anatomical linework) */
const DORSAL_KNUCKLE_MARKS = [
  'M 145 236 Q 154 232 162 234',
  'M 176 225 Q 186 221 195 223',
  'M 210 221 Q 221 218 231 221',
  'M 244 229 Q 254 227 263 232',
  // Subtle thumb base crease
  'M 272 282 Q 280 290 286 298',
];

function makeHandFingers(side: 'left' | 'right'): FingerOverlay[] {
  const pinky: FingerZone = side === 'left' ? 'left-pinky' : 'right-pinky';
  const ring: FingerZone = side === 'left' ? 'left-ring' : 'right-ring';
  const middle: FingerZone = side === 'left' ? 'left-middle' : 'right-middle';
  const index: FingerZone = side === 'left' ? 'left-index' : 'right-index';

  return [
    {
      key: `${side}-pinky`,
      zone: pinky,
      highlightFill: `
        M 139 226
        C 129 198, 117 170, 108 147
        C 104 134, 121 126, 129 138
        C 140 162, 152 190, 165 217
        C 158 227, 146 231, 139 226 Z
      `,
      highlightStroke: `
        M 139 226
        C 129 198, 117 170, 108 147
        C 104 134, 121 126, 129 138
        C 140 162, 152 190, 165 217
      `,
      nailPath: `
        M 110 146
        C 107 136, 120 130, 126 139
        C 128 144, 126 150, 121 152
        C 116 154, 112 151, 110 146 Z
      `,
      nailTipPath: 'M 111 141 Q 116 134 123 137',
      creases: [
        'M 121 171 Q 128 167 135 167',
        'M 123 175 Q 129 171 136 171',
        'M 131 196 Q 139 191 147 191',
      ],
      tipCenter: { x: 118, y: 141 },
    },
    {
      key: `${side}-ring`,
      zone: ring,
      highlightFill: `
        M 172 216
        C 170 186, 167 155, 164 130
        C 163 116, 183 114, 185 128
        C 190 156, 195 185, 199 211
        C 190 221, 178 222, 172 216 Z
      `,
      highlightStroke: `
        M 172 216
        C 170 186, 167 155, 164 130
        C 163 116, 183 114, 185 128
        C 190 156, 195 185, 199 211
      `,
      nailPath: `
        M 167 131
        C 166 120, 181 118, 183 129
        C 184 136, 180 140, 175 140
        C 170 141, 167 137, 167 131 Z
      `,
      nailTipPath: 'M 168 125 Q 174 120 181 124',
      creases: [
        'M 170 158 Q 177 155 185 157',
        'M 171 162 Q 178 159 185 161',
        'M 173 186 Q 182 182 190 184',
      ],
      tipCenter: { x: 174, y: 127 },
    },
    {
      key: `${side}-middle`,
      zone: middle,
      highlightFill: `
        M 205 211
        C 210 180, 215 148, 219 123
        C 221 109, 241 111, 241 125
        C 239 152, 237 183, 235 213
        C 225 220, 212 219, 205 211 Z
      `,
      highlightStroke: `
        M 205 211
        C 210 180, 215 148, 219 123
        C 221 109, 241 111, 241 125
        C 239 152, 237 183, 235 213
      `,
      nailPath: `
        M 221 126
        C 223 115, 238 116, 238 127
        C 237 134, 233 138, 228 137
        C 223 137, 220 132, 221 126 Z
      `,
      nailTipPath: 'M 223 120 Q 230 116 236 121',
      creases: [
        'M 218 153 Q 226 151 234 154',
        'M 218 157 Q 226 155 234 158',
        'M 213 182 Q 222 180 231 183',
      ],
      tipCenter: { x: 230, y: 123 },
    },
    {
      key: `${side}-index`,
      zone: index,
      highlightFill: `
        M 241 214
        C 252 186, 265 156, 276 132
        C 282 119, 300 126, 295 140
        C 286 168, 275 199, 267 231
        C 256 230, 245 223, 241 214 Z
      `,
      highlightStroke: `
        M 241 214
        C 252 186, 265 156, 276 132
        C 282 119, 300 126, 295 140
        C 286 168, 275 199, 267 231
      `,
      nailPath: `
        M 277 135
        C 281 125, 295 130, 291 140
        C 289 146, 284 149, 279 147
        C 275 145, 274 140, 277 135 Z
      `,
      nailTipPath: 'M 280 130 Q 287 128 291 135',
      creases: [
        'M 267 160 Q 275 161 282 165',
        'M 266 164 Q 274 165 281 169',
        'M 255 188 Q 264 189 272 194',
      ],
      tipCenter: { x: 285, y: 134 },
    },
    {
      key: `${side}-thumb`,
      zone: 'thumb',
      highlightFill: `
        M 280 272
        C 288 268, 295 262, 303 253
        C 315 241, 329 230, 342 225
        C 351 222, 358 228, 353 239
        C 346 253, 334 268, 320 284
        C 310 295, 298 302, 289 299
        C 279 293, 274 281, 280 272 Z
      `,
      highlightStroke: `
        M 295 262
        C 309 246, 325 231, 342 225
        C 351 222, 358 228, 353 239
        C 346 253, 334 268, 320 284
      `,
      // Slim 3/4 side-profile thumbnail hugging the upper-outer edge of the thumb tip
      nailPath: `
        M 335 230
        C 342 225, 351 226, 352 232
        C 351 237, 345 241, 338 240
        C 334 238, 333 234, 335 230 Z
      `,
      nailTipPath: 'M 339 227 Q 347 226 351 231',
      creases: [
        'M 311 253 Q 319 258 324 265',
        'M 308 257 Q 316 262 321 269',
      ],
      tipCenter: { x: 344, y: 234 },
    },
  ];
}

const LEFT_FINGERS = makeHandFingers('left');
const RIGHT_FINGERS = makeHandFingers('right');

function isZoneActive(zone: FingerZone, target: KeyTarget | null): boolean {
  if (!target) return false;
  return target.fingerZone === zone || target.shiftFingerZone === zone;
}

export const HandsOverlay: React.FC<HandsOverlayProps> = ({ target, isError }) => {
  const renderHand = (side: 'left' | 'right', fingers: FingerOverlay[], transform?: string) => (
    <g
      className={`hand-group hand-${side}`}
      transform={transform}
      filter="url(#handDropShadow)"
    >
      {/* Unified seamless human hand silhouette (no cut lines between palm & fingers) */}
      <path
        d={UNIFIED_LEFT_HAND_PATH}
        fill="url(#humanSkinGrad)"
        stroke="#5a3320"
        strokeOpacity={0.78}
        strokeWidth={1.65}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Soft warm dorsal highlight across the back of the hand */}
      <ellipse
        cx="210"
        cy="274"
        rx="54"
        ry="42"
        fill="url(#dorsalGlowGrad)"
        opacity={0.55}
      />

      {/* Subtle anatomical knuckle & palm marks */}
      {DORSAL_KNUCKLE_MARKS.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="#8a5034"
          strokeOpacity={0.34}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      ))}

      {/* Per-finger active highlights, crisp creases & natural fingernails */}
      {fingers.map((f) => {
        const active = isZoneActive(f.zone, target);
        const zoneColor = FINGER_ZONE_META[f.zone].color;

        return (
          <g
            key={f.key}
            className={`hand-finger ${active ? 'hand-finger-active' : ''} ${
              active && isError ? 'hand-finger-error' : ''
            }`}
          >
            {/* Seamless active Finger Zone highlight (no harsh cut line at palm base) */}
            {active && (
              <>
                <path
                  d={f.highlightFill}
                  fill={zoneColor}
                  fillOpacity={0.34}
                />
                <path
                  d={f.highlightStroke}
                  fill="none"
                  stroke={zoneColor}
                  strokeWidth={2.3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={f.tipCenter.x}
                  cy={f.tipCenter.y}
                  r={12}
                  fill={zoneColor}
                  fillOpacity={0.28}
                />
              </>
            )}

            {/* Crisp anatomical PIP / DIP knuckle creases */}
            {f.creases.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="#7a452b"
                strokeOpacity={0.42}
                strokeWidth={1.05}
                strokeLinecap="round"
              />
            ))}

            {/* Clean anatomical fingernail */}
            <path
              d={f.nailPath}
              fill={active ? zoneColor : 'url(#nailGrad)'}
              fillOpacity={active ? 0.88 : 0.96}
              stroke={active ? '#ffffff' : '#6e3f28'}
              strokeOpacity={active ? 0.78 : 0.65}
              strokeWidth={1.05}
              strokeLinejoin="round"
            />
            <path
              d={f.nailTipPath}
              fill="none"
              stroke="#fff8f2"
              strokeOpacity={0.72}
              strokeWidth={1.2}
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </g>
  );

  return (
    <svg
      className="hands-overlay"
      viewBox="0 0 820 362"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        {/* Warm natural peach-apricot human skin gradient (matching anatomical illustration style) */}
        <linearGradient id="humanSkinGrad" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#ffdcc2" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#f8be96" stopOpacity="0.90" />
          <stop offset="82%" stopColor="#e8a175" stopOpacity="0.84" />
          <stop offset="100%" stopColor="#d68a5e" stopOpacity="0.32" />
        </linearGradient>

        {/* Soft dorsal light on back of hand */}
        <radialGradient id="dorsalGlowGrad" cx="48%" cy="40%" r="58%">
          <stop offset="0%" stopColor="#ffead9" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#f8be96" stopOpacity="0" />
        </radialGradient>

        {/* Clean warm-ivory fingernail */}
        <linearGradient id="nailGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8f2" />
          <stop offset="50%" stopColor="#fbe2d2" />
          <stop offset="100%" stopColor="#ecbda3" />
        </linearGradient>

        {/* Soft floating shadow over keyboard */}
        <filter id="handDropShadow" x="-10%" y="-10%" width="120%" height="125%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#04060b" floodOpacity="0.48" />
        </filter>
      </defs>

      {/* Left Hand */}
      {renderHand('left', LEFT_FINGERS)}

      {/* Right Hand (mirrored around x = 370 so fingertips land on J, K, L, ; and Space) */}
      {renderHand('right', RIGHT_FINGERS, 'translate(740 0) scale(-1 1)')}
    </svg>
  );
};
