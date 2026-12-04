import React from 'react';

/**
 * Original Swiss Technical Cruise Ship Wireframe Illustration
 * Inspired by precision marine CAD blueprints — crisp vector lines, deck geometry,
 * bridge radar mast, and subtle champagne-gold coordinate telemetry points.
 */
export function CruiseShipWireframeSVG({
  className = 'w-full h-auto',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 560 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle Blueprint Coordinate Grid */}
      <g stroke="currentColor" strokeOpacity="0.1" strokeWidth="0.75">
        <line x1="20" y1="186" x2="540" y2="186" strokeDasharray="3 4" />
        <line x1="20" y1="146" x2="540" y2="146" strokeDasharray="2 5" />
        <line x1="20" y1="106" x2="540" y2="106" strokeDasharray="2 5" />
        <line x1="120" y1="24" x2="120" y2="200" strokeDasharray="2 5" />
        <line x1="280" y1="24" x2="280" y2="200" strokeDasharray="2 5" />
        <line x1="440" y1="24" x2="440" y2="200" strokeDasharray="2 5" />
      </g>

      {/* Waterline & Perspective Wake Lines */}
      <path
        d="M16 186H544"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.1"
      />
      <path
        d="M52 196H508"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="0.9"
        strokeDasharray="6 6"
      />

      {/* Hull Lower & Bow Geometry */}
      <path
        className="wireframe-path"
        d="M54 186L82 142H474L514 134L486 186H54Z"
        stroke="currentColor"
        strokeOpacity="0.88"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Hull Structural Ribs & Waterline Strake */}
      <path
        d="M66 168H495"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <path
        d="M74 156H486"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="0.85"
      />
      <g stroke="currentColor" strokeOpacity="0.24" strokeWidth="0.8">
        <line x1="120" y1="142" x2="112" y2="186" />
        <line x1="180" y1="142" x2="174" y2="186" />
        <line x1="240" y1="142" x2="236" y2="186" />
        <line x1="300" y1="142" x2="298" y2="186" />
        <line x1="360" y1="142" x2="360" y2="186" />
        <line x1="420" y1="142" x2="424" y2="186" />
      </g>

      {/* Tier 1 Cabin Promenade Deck */}
      <path
        className="wireframe-path"
        d="M92 142V118H456L470 134"
        stroke="currentColor"
        strokeOpacity="0.82"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Stateroom Balcony Vertical Dividers */}
      <g stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.9">
        <line x1="128" y1="118" x2="128" y2="142" />
        <line x1="164" y1="118" x2="164" y2="142" />
        <line x1="200" y1="118" x2="200" y2="142" />
        <line x1="236" y1="118" x2="236" y2="142" />
        <line x1="272" y1="118" x2="272" y2="142" />
        <line x1="308" y1="118" x2="308" y2="142" />
        <line x1="344" y1="118" x2="344" y2="142" />
        <line x1="380" y1="118" x2="380" y2="142" />
        <line x1="416" y1="118" x2="416" y2="142" />
      </g>

      {/* Tier 2 Upper Stateroom Superstructure */}
      <path
        className="wireframe-path"
        d="M112 118V94H430L448 118"
        stroke="currentColor"
        strokeOpacity="0.78"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="112" y1="106" x2="439" y2="106" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.9" />

      {/* Tier 3 Navigation Bridge & Observation Deck */}
      <path
        className="wireframe-path"
        d="M148 94V72H398L422 94"
        stroke="currentColor"
        strokeOpacity="0.88"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Bridge Wing & Glass Slant */}
      <path
        d="M366 72L384 94M384 72L404 94"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />

      {/* Funnel / Exhaust Architecture */}
      <path
        className="wireframe-path"
        d="M214 72L224 38H264L254 72"
        stroke="currentColor"
        strokeOpacity="0.9"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <line x1="221" y1="48" x2="261" y2="48" stroke="#D8B66B" strokeWidth="1.5" />

      {/* Forward Radar Mast & Telemetry Domes */}
      <path
        d="M332 72V32M318 46H346M324 58H340"
        stroke="currentColor"
        strokeOpacity="0.75"
        strokeWidth="1.15"
      />
      <circle cx="294" cy="60" r="8" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />
      <circle cx="364" cy="62" r="6" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />

      {/* Champagne Gold Technical Telemetry Callout Nodes */}
      <circle cx="398" cy="72" r="3.5" fill="#D8B66B" />
      <circle cx="398" cy="72" r="8" stroke="#D8B66B" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="244" cy="38" r="2.5" fill="#4866E8" />
      <circle cx="486" cy="142" r="3" fill="#D8B66B" />
    </svg>
  );
}

/**
 * Original Swiss Nautical Radial Dial / Compass Telemetry Graphic
 * Inspired by geometric dial compositions — crisp arc, tick marks, and golden bearing indicator.
 */
export function NauticalRadarDialSVG({
  className = 'w-28 h-28',
  levelLabel = 'CEFR',
}: {
  className?: string;
  levelLabel?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer Technical Ring */}
      <circle cx="60" cy="60" r="52" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
      {/* Active Bearing Arc */}
      <path
        d="M60 8A52 52 0 0 1 112 60"
        stroke="#2949B8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M112 60A52 52 0 0 1 60 112"
        stroke="#D8B66B"
        strokeWidth="1.5"
        strokeDasharray="3 4"
      />
      {/* Inner Coordinate Ring */}
      <circle cx="60" cy="60" r="36" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
      {/* Cardinal Ticks */}
      <line x1="60" y1="14" x2="60" y2="21" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.3" />
      <line x1="60" y1="99" x2="60" y2="106" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.3" />
      <line x1="14" y1="60" x2="21" y2="60" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.3" />
      <line x1="99" y1="60" x2="106" y2="60" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.3" />
      {/* Center Bearing Badge */}
      <circle cx="60" cy="60" r="20" fill="#101D42" />
      <text
        x="60"
        y="63.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10"
        fontWeight="700"
        fontFamily="var(--font-mono), monospace"
        letterSpacing="0.06em"
      >
        {levelLabel}
      </text>
      {/* Accent Node */}
      <circle cx="96.7" cy="23.3" r="3.5" fill="#D8B66B" />
    </svg>
  );
}

/**
 * Original Swiss Maritime Access Pass Illustration
 * Clean geometric boarding/license pass line art for Token Redemption.
 */
export function AccessPassIllustrationSVG({
  className = 'w-28 h-20',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 140 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="8" y="10" width="124" height="68" rx="8" fill="#FFFFFF" stroke="#101D42" strokeWidth="1.5" />
      <rect x="8" y="10" width="38" height="68" rx="8" fill="#101D42" />
      <rect x="38" y="10" width="8" height="68" fill="#101D42" />
      <circle cx="27" cy="44" r="10" stroke="#D8B66B" strokeWidth="1.5" />
      <circle cx="27" cy="44" r="3.5" fill="#D8B66B" />
      <line x1="58" y1="28" x2="104" y2="28" stroke="#2949B8" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="58" y1="39" x2="118" y2="39" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="58" y1="48" x2="96" y2="48" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
      {/* Swiss Barcode Accent */}
      <g stroke="#101D42" strokeWidth="1.4" strokeLinecap="round">
        <line x1="58" y1="60" x2="58" y2="68" />
        <line x1="63" y1="60" x2="63" y2="68" />
        <line x1="69" y1="60" x2="69" y2="68" />
        <line x1="73" y1="60" x2="73" y2="68" />
        <line x1="79" y1="60" x2="79" y2="68" />
        <line x1="86" y1="60" x2="86" y2="68" />
        <line x1="91" y1="60" x2="91" y2="68" />
      </g>
    </svg>
  );
}
