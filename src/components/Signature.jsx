import React from 'react';

const STROKES = [
  'M 55 8 C 50 36, 42 76, 12 130',
  'M 92 8 C 82 40, 72 78, 66 114',
  'M 27 55 C 50 58, 80 56, 110 46',
  'M 136 22 C 120 50, 80 96, 68 115 C 80 120, 122 108, 142 84 C 146 100, 144 115, 150 119 C 160 125, 192 100, 218 58 C 228 44, 235 50, 222 75'
];

// The HW signature. It inks itself in as the inherited --p goes from 0 to 1, or once on load with `auto`.
export default function Signature({ className = '', auto, ghost }) {
  return (
    <svg viewBox="0 0 240 140" fill="none" aria-hidden="true" className={`signature ${auto ? 'is-auto' : ''} ${className}`}>
      {ghost && STROKES.map((d) => <path key={d} d={d} className="ghost" />)}
      {STROKES.map((d, i) => <path key={d} d={d} pathLength="1" className={`ink ink-${i + 1}`} />)}
    </svg>
  );
}
