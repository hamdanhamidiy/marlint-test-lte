'use client';

import React from 'react';

export type DeckKey = 'housekeeping' | 'restaurant' | 'bar' | 'galley' | 'front-office' | 'safety';

export const DECKS: Array<{ key: DeckKey; label: string; deck: string; phrase: string }> = [
  { key: 'safety', label: 'Keselamatan', deck: 'Deck 12 · Muster', phrase: 'Please follow me to your muster station.' },
  { key: 'bar', label: 'Bar & lounge', deck: 'Deck 11 · Sky Bar', phrase: 'Would you like your drink with ice?' },
  { key: 'housekeeping', label: 'Housekeeping', deck: 'Deck 9 · Kabin', phrase: 'Would you like me to make up your cabin now?' },
  { key: 'restaurant', label: 'Restoran', deck: 'Deck 5 · Main Dining', phrase: 'Are you ready to order, or would you like a few more minutes?' },
  { key: 'front-office', label: 'Front office', deck: 'Deck 4 · Atrium', phrase: 'Welcome on board! May I see your boarding pass?' },
  { key: 'galley', label: 'Galley', deck: 'Deck 3 · Dapur', phrase: 'Chef, the fish for table nine is ready.' },
];

interface ShipSectionProps {
  active: DeckKey;
  onSelect: (key: DeckKey) => void;
}

/** Zona tiap departemen di penampang kapal (koordinat viewBox 1000×420). */
const ZONES: Record<DeckKey, { x: number; y: number; w: number; h: number }> = {
  safety: { x: 270, y: 96, w: 170, h: 38 },
  bar: { x: 540, y: 96, w: 200, h: 38 },
  housekeeping: { x: 140, y: 148, w: 700, h: 48 },
  restaurant: { x: 140, y: 206, w: 340, h: 48 },
  'front-office': { x: 490, y: 206, w: 350, h: 48 },
  galley: { x: 140, y: 264, w: 680, h: 44 },
};

/**
 * Penampang kapal pesiar dengan dek-dek departemen hotel. Setiap zona bisa
 * dipilih (klik, sentuh, atau Tab lalu Enter); pilihan ditampilkan di luar SVG.
 */
export default function ShipSection({ active, onSelect }: ShipSectionProps) {
  return (
    <svg viewBox="0 0 1000 420" className="h-auto w-full" role="group" aria-label="Penampang kapal pesiar dan departemen hotel">
      <defs>
        <linearGradient id="hull-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B3B98" />
          <stop offset="1" stopColor="#13183F" />
        </linearGradient>
        <linearGradient id="sea-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22B4E8" stopOpacity="0.28" />
          <stop offset="1" stopColor="#22B4E8" stopOpacity="0" />
        </linearGradient>
        <clipPath id="hull-clip">
          <path d="M70 140 H965 L890 345 Q880 362 855 362 H120 Q95 362 90 340 Z" />
        </clipPath>
      </defs>

      {/* Laut */}
      <rect x="0" y="330" width="1000" height="90" fill="url(#sea-fill)" />
      <path d="M0 334 C60 326 120 342 180 334 S300 326 360 334 S480 342 540 334 S660 326 720 334 S840 342 900 334 S980 330 1000 332" stroke="#22B4E8" strokeWidth="3" fill="none" className="ship-bob" />

      {/* Cerobong dan bangunan atas */}
      <path d="M462 42 h56 l8 50 h-72 z" fill="#13183F" />
      <path d="M460 56 h60" stroke="#22B4E8" strokeWidth="8" />
      <path d="M230 90 H800 L840 140 H200 Z" fill="#FFFFFF" stroke="#13183F" strokeWidth="3" />
      <path d="M800 96 L826 128 H790 Z" fill="#22B4E8" fillOpacity="0.35" />

      {/* Lambung */}
      <path d="M70 140 H965 L890 345 Q880 362 855 362 H120 Q95 362 90 340 Z" fill="#FFFFFF" />
      <g clipPath="url(#hull-clip)">
        <rect x="0" y="318" width="1000" height="60" fill="url(#hull-fill)" />
        {[201, 259].map((y) => (
          <path key={y} d={`M60 ${y} H960`} stroke="#DCDFEC" strokeWidth="2" />
        ))}
        {/* Jendela kabin di sisi haluan */}
        {[858, 880, 902].map((x, i) => (
          <circle key={x} cx={x - i * 6} cy={230} r="5" fill="#AEB4E2" />
        ))}
      </g>
      <path d="M70 140 H965 L890 345 Q880 362 855 362 H120 Q95 362 90 340 Z" fill="none" stroke="#13183F" strokeWidth="3" />
      <text x="640" y="346" fill="#FFFFFF" fontSize="18" fontWeight="700" letterSpacing="3" fontFamily="var(--font-sans), sans-serif">
        LTE CRUISE
      </text>

      {/* Zona departemen */}
      {DECKS.map((deck) => {
        const zone = ZONES[deck.key];
        const on = deck.key === active;
        return (
          <g
            key={deck.key}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={`${deck.label}, ${deck.deck}`}
            onClick={() => onSelect(deck.key)}
            onMouseEnter={() => onSelect(deck.key)}
            onFocus={() => onSelect(deck.key)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onSelect(deck.key);
              }
            }}
            className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#22B4E8] [&:focus-visible>rect]:stroke-[4]"
          >
            <rect
              x={zone.x}
              y={zone.y}
              width={zone.w}
              height={zone.h}
              rx="10"
              fill={on ? '#3B3B98' : '#EEF1FA'}
              stroke={on ? '#3B3B98' : '#C9CEE6'}
              strokeWidth="2"
              style={{ transition: 'fill 0.35s ease, stroke 0.35s ease' }}
            />
            <text
              x={zone.x + 16}
              y={zone.y + zone.h / 2 + 6}
              fontSize="17"
              fontWeight="600"
              fill={on ? '#FFFFFF' : '#13183F'}
              fontFamily="var(--font-sans), sans-serif"
              className="max-sm:hidden"
              style={{ transition: 'fill 0.35s ease', pointerEvents: 'none' }}
            >
              {deck.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
