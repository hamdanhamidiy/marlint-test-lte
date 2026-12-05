import React from 'react';

/**
 * MARLINT TEST LTE — V4 TECHNICAL SWISS MARITIME SVG ILLUSTRATION SYSTEM
 * Shared visual language with the landing page:
 * - Midnight Navy (#101D42) & Maritime Royal Blue (#2949B8) precision technical strokes
 * - Ice Blue (#E8EDFC) restrained geometric fills
 * - Champagne Gold (#D8B66B) focal coordinate / seal accents
 * - Subtle optional blueprint grid backing
 * - Animated stroke hooks (.svg-draw-path) compatible with GSAP stroke-dashoffset
 */

interface ArtProps {
  className?: string;
  showGrid?: boolean;
}

function SubtleBlueprintGrid({ id }: { id: string }) {
  return (
    <g stroke="#2949B8" strokeOpacity="0.08" strokeWidth="0.7">
      <defs>
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#2949B8" strokeOpacity="0.08" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </g>
  );
}

/**
 * 1. CruiseShipBlueprint (alias: CruiseShipWireframeSVG)
 * Precision CAD technical cruise vessel elevation with deck tiers & telemetry nodes.
 */
export function CruiseShipBlueprint({ className = 'w-full h-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeOpacity="0.1" strokeWidth="0.75">
        <line x1="20" y1="186" x2="540" y2="186" strokeDasharray="3 4" />
        <line x1="20" y1="146" x2="540" y2="146" strokeDasharray="2 5" />
        <line x1="20" y1="106" x2="540" y2="106" strokeDasharray="2 5" />
        <line x1="120" y1="24" x2="120" y2="200" strokeDasharray="2 5" />
        <line x1="280" y1="24" x2="280" y2="200" strokeDasharray="2 5" />
        <line x1="440" y1="24" x2="440" y2="200" strokeDasharray="2 5" />
      </g>

      <path d="M16 186H544" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.1" />
      <path d="M52 196H508" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.9" strokeDasharray="6 6" />

      <path
        className="wireframe-path svg-draw-path"
        d="M54 186L82 142H474L514 134L486 186H54Z"
        stroke="currentColor"
        strokeOpacity="0.9"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M66 168H495" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M74 156H486" stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.85" />
      <g stroke="currentColor" strokeOpacity="0.24" strokeWidth="0.8">
        <line x1="120" y1="142" x2="112" y2="186" />
        <line x1="180" y1="142" x2="174" y2="186" />
        <line x1="240" y1="142" x2="236" y2="186" />
        <line x1="300" y1="142" x2="298" y2="186" />
        <line x1="360" y1="142" x2="360" y2="186" />
        <line x1="420" y1="142" x2="424" y2="186" />
      </g>

      <path
        className="wireframe-path svg-draw-path"
        d="M92 142V118H456L470 134"
        stroke="currentColor"
        strokeOpacity="0.84"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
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

      <path
        className="wireframe-path svg-draw-path"
        d="M112 118V94H430L448 118"
        stroke="currentColor"
        strokeOpacity="0.8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="112" y1="106" x2="439" y2="106" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.9" />

      <path
        className="wireframe-path svg-draw-path"
        d="M148 94V72H398L422 94"
        stroke="currentColor"
        strokeOpacity="0.9"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M366 72L384 94M384 72L404 94" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />

      <path
        className="wireframe-path svg-draw-path"
        d="M214 72L224 38H264L254 72"
        stroke="currentColor"
        strokeOpacity="0.92"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <line x1="221" y1="48" x2="261" y2="48" stroke="#D8B66B" strokeWidth="1.5" />

      <path d="M332 72V32M318 46H346M324 58H340" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.15" />
      <circle cx="294" cy="60" r="8" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />
      <circle cx="364" cy="62" r="6" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />

      <circle cx="398" cy="72" r="3.5" fill="#D8B66B" />
      <circle cx="398" cy="72" r="8" stroke="#D8B66B" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="244" cy="38" r="2.5" fill="#4866E8" />
      <circle cx="486" cy="142" r="3" fill="#D8B66B" />
    </svg>
  );
}

/**
 * 2. NauticalCompass (alias: NauticalRadarDialSVG)
 * Precision radial bearing dial supporting light & dark (Midnight Navy) architectural surfaces.
 * Exposes `.svg-draw-path` and `.compass-needle` hooks for GSAP calibration entrance.
 */
export function NauticalCompass({
  className = 'w-24 h-24',
  levelLabel = 'CEFR',
  variant = 'light',
  showCenterLabel = true,
}: {
  className?: string;
  levelLabel?: string;
  variant?: 'light' | 'dark';
  showCenterLabel?: boolean;
}) {
  const isDark = variant === 'dark';

  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer coordinate ring & dashed inner range */}
      <circle
        cx="70"
        cy="70"
        r="58"
        stroke={isDark ? '#FFFFFF' : 'currentColor'}
        strokeOpacity={isDark ? '0.18' : '0.16'}
        strokeWidth="1"
      />
      <circle
        cx="70"
        cy="70"
        r="42"
        stroke={isDark ? '#E8EDFC' : 'currentColor'}
        strokeOpacity={isDark ? '0.18' : '0.14'}
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      {/* Bearing progress arc */}
      <path
        className="svg-draw-path"
        d="M70 12A58 58 0 0 1 128 70"
        stroke={isDark ? '#4866E8' : '#2949B8'}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M128 70A58 58 0 0 1 70 128"
        stroke="#D8B66B"
        strokeOpacity={isDark ? '0.65' : '0.85'}
        strokeWidth="1.4"
        strokeDasharray="3 4"
      />
      {/* Cardinal crosshair ticks */}
      <line x1="70" y1="6" x2="70" y2="20" stroke={isDark ? '#FFFFFF' : 'currentColor'} strokeOpacity={isDark ? '0.6' : '0.55'} strokeWidth="1.3" />
      <line x1="70" y1="120" x2="70" y2="134" stroke={isDark ? '#FFFFFF' : 'currentColor'} strokeOpacity={isDark ? '0.6' : '0.55'} strokeWidth="1.3" />
      <line x1="6" y1="70" x2="20" y2="70" stroke={isDark ? '#FFFFFF' : 'currentColor'} strokeOpacity={isDark ? '0.6' : '0.55'} strokeWidth="1.3" />
      <line x1="120" y1="70" x2="134" y2="70" stroke={isDark ? '#FFFFFF' : 'currentColor'} strokeOpacity={isDark ? '0.6' : '0.55'} strokeWidth="1.3" />

      {showCenterLabel ? (
        <>
          <circle cx="70" cy="70" r="22" fill={isDark ? '#1A2B5E' : '#101D42'} stroke={isDark ? '#4866E8' : 'none'} strokeWidth={isDark ? '1' : '0'} />
          <text
            x="70"
            y="74"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="11"
            fontWeight="700"
            fontFamily="var(--font-mono), monospace"
            letterSpacing="0.06em"
          >
            {levelLabel}
          </text>
        </>
      ) : (
        <g className="compass-needle" style={{ transformOrigin: '70px 70px' }}>
          <polygon
            points="89 47 76 76 51 93 64 64 89 47"
            fill={isDark ? '#4866E8' : '#E8EDFC'}
            fillOpacity={isDark ? '0.88' : '1'}
            stroke={isDark ? '#E8EDFC' : '#101D42'}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="70" cy="70" r="3.5" fill="#D8B66B" />
        </g>
      )}

      {/* Bearing beacon node */}
      <circle cx="111" cy="29" r="3.5" fill="#D8B66B" />
    </svg>
  );
}

/**
 * 2b. NauticalVoyageCurve — Flowing curved trajectory motif (inspired by curved graphic paths)
 * Used on the Royal Blue dashboard signature hero.
 */
export function NauticalVoyageCurve({ className = 'w-full h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="svg-draw-path"
        d="M0 58 C 120 66, 220 26, 355 44 C 460 58, 550 24, 640 34"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M0 64 C 145 72, 240 36, 375 50 C 480 61, 565 34, 640 42"
        stroke="rgba(232,237,252,0.14)"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
      <circle cx="355" cy="44" r="4.5" fill="#D8B66B" />
      <circle cx="355" cy="44" r="10" stroke="#D8B66B" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
}

/**
 * 3. MaritimeRoute — Jenjang CEFR technical compass + curved dashed navigation course
 */
export function MaritimeRoute({ className = 'w-28 h-28', showGrid = false }: ArtProps) {
  return (
    <svg viewBox="0 0 140 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {showGrid && <SubtleBlueprintGrid id="grid-route" />}
      <circle cx="66" cy="62" r="38" stroke="#2949B8" strokeOpacity="0.3" strokeWidth="1.2" />
      <circle cx="66" cy="62" r="28" stroke="#2949B8" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 3" />
      {/* Cardinal crosshair ticks */}
      <line x1="66" y1="16" x2="66" y2="28" stroke="#101D42" strokeWidth="1.3" />
      <line x1="66" y1="96" x2="66" y2="108" stroke="#101D42" strokeWidth="1.3" />
      <line x1="20" y1="62" x2="32" y2="62" stroke="#101D42" strokeWidth="1.3" />
      <line x1="100" y1="62" x2="112" y2="62" stroke="#101D42" strokeWidth="1.3" />
      {/* Angled Ice-Blue Compass Diamond */}
      <polygon points="82 40 72 68 50 84 60 56 82 40" fill="#E8EDFC" stroke="#101D42" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Dashed Curved Voyage Trajectory */}
      <path
        className="svg-draw-path"
        d="M22 92 C 38 42, 76 112, 114 26"
        stroke="#2949B8"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      <circle cx="114" cy="26" r="5" fill="#D8B66B" stroke="#101D42" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * 4. CertificateSeal — Sertifikat technical document with champagne-gold maritime seal
 */
export function CertificateSeal({ className = 'w-32 h-24', showGrid = false }: ArtProps) {
  return (
    <svg viewBox="0 0 144 108" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {showGrid && <SubtleBlueprintGrid id="grid-cert" />}
      <rect x="20" y="16" width="96" height="68" rx="6" fill="#FFFFFF" stroke="#101D42" strokeWidth="1.5" />
      <rect x="27" y="23" width="82" height="54" rx="3" stroke="#2949B8" strokeOpacity="0.35" strokeWidth="1" />
      <line x1="38" y1="36" x2="88" y2="36" stroke="#101D42" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="38" y1="47" x2="78" y2="47" stroke="#2949B8" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="38" y1="57" x2="66" y2="57" stroke="#8490A4" strokeWidth="1.3" strokeLinecap="round" />
      {/* Ribbon tails */}
      <path d="M90 79 V98 L98 92 L106 98 V79" fill="#E8EDFC" stroke="#101D42" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Champagne Gold Seal */}
      <circle cx="98" cy="68" r="14" fill="#FBF5E6" stroke="#101D42" strokeWidth="1.5" />
      <circle cx="98" cy="68" r="10" fill="#D8B66B" fillOpacity="0.35" />
      <path d="M93 68.5 L96.8 72 L104 64.5" stroke="#101D42" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 5. MaritimeLearningBook — Materi SMCP open manual with acoustic VHF waveform
 */
export function MaritimeLearningBook({ className = 'w-28 h-24', showGrid = false }: ArtProps) {
  return (
    <svg viewBox="0 0 144 108" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {showGrid && <SubtleBlueprintGrid id="grid-book" />}
      {/* Left Open Page */}
      <path
        d="M22 24 C38 18, 56 20, 72 30 V86 C56 76, 38 74, 22 80 Z"
        fill="#FFFFFF"
        stroke="#101D42"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right Open Page */}
      <path
        d="M122 24 C106 18, 88 20, 72 30 V86 C88 76, 106 74, 122 80 Z"
        fill="#FFFFFF"
        stroke="#101D42"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Left text lines */}
      <path d="M32 39 C42 36, 52 37, 61 42" stroke="#2949B8" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M32 51 C42 48, 52 49, 61 54" stroke="#2949B8" strokeOpacity="0.65" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M32 63 C42 60, 50 61, 58 65" stroke="#8490A4" strokeWidth="1.2" strokeLinecap="round" />
      {/* Right VHF Audio Waveform Bars */}
      <g stroke="#2949B8" strokeWidth="1.8" strokeLinecap="round">
        <line x1="85" y1="46" x2="85" y2="58" />
        <line x1="92" y1="39" x2="92" y2="65" />
        <line x1="99" y1="34" x2="99" y2="70" stroke="#101D42" />
        <line x1="106" y1="42" x2="106" y2="62" />
        <line x1="113" y1="48" x2="113" y2="56" stroke="#D8B66B" />
      </g>
    </svg>
  );
}

/**
 * 6. VoyageLogbook — Riwayat Nilai spiral ship logbook with rising score line & gold peak
 */
export function VoyageLogbook({ className = 'w-28 h-24', showGrid = false }: ArtProps) {
  return (
    <svg viewBox="0 0 132 112" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {showGrid && <SubtleBlueprintGrid id="grid-logbook" />}
      <rect x="30" y="14" width="76" height="84" rx="5" fill="#FFFFFF" stroke="#101D42" strokeWidth="1.5" />
      {/* Spiral rings */}
      <g stroke="#2949B8" strokeWidth="1.5" strokeLinecap="round">
        <line x1="22" y1="30" x2="36" y2="30" />
        <line x1="22" y1="46" x2="36" y2="46" />
        <line x1="22" y1="62" x2="36" y2="62" />
        <line x1="22" y1="78" x2="36" y2="78" />
      </g>
      <line x1="46" y1="14" x2="46" y2="98" stroke="#DDE2EC" strokeWidth="1.1" />
      {/* Log header lines */}
      <line x1="56" y1="28" x2="92" y2="28" stroke="#101D42" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="56" y1="38" x2="82" y2="38" stroke="#8490A4" strokeWidth="1.3" strokeLinecap="round" />
      {/* Rising competency line */}
      <path
        className="svg-draw-path"
        d="M56 76 L69 60 L79 68 L92 48"
        stroke="#2949B8"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="92" cy="48" r="4.5" fill="#D8B66B" stroke="#101D42" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * 7. BoardingAccessPass (alias: AccessPassIllustrationSVG)
 * Tilted boarding access pass ticket with key icon & perforated stub.
 */
export function BoardingAccessPass({ className = 'w-32 h-22', showGrid = false }: ArtProps) {
  return (
    <svg viewBox="0 0 152 104" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {showGrid && <SubtleBlueprintGrid id="grid-pass" />}
      <g transform="rotate(-7 76 52)">
        <rect x="16" y="20" width="120" height="64" rx="7" fill="#FFFFFF" stroke="#101D42" strokeWidth="1.5" />
        {/* Perforated tear line */}
        <line x1="94" y1="22" x2="94" y2="82" stroke="#2949B8" strokeOpacity="0.45" strokeWidth="1.3" strokeDasharray="3 3" />
        {/* Key symbol */}
        <circle cx="44" cy="52" r="9" fill="#E8EDFC" stroke="#101D42" strokeWidth="1.5" />
        <path d="M53 52 H78 M70 52 V59 M76 52 V57" stroke="#2949B8" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="36" y1="34" x2="72" y2="34" stroke="#8490A4" strokeWidth="1.2" strokeLinecap="round" />
        {/* Right ticket stub lines */}
        <line x1="104" y1="36" x2="124" y2="36" stroke="#101D42" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="104" y1="47" x2="124" y2="47" stroke="#2949B8" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="104" y1="58" x2="120" y2="58" stroke="#8490A4" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="122" cy="70" r="3.5" fill="#D8B66B" />
      </g>
    </svg>
  );
}

/**
 * 8. SeafarerIdentification — Profil Pelaut maritime crew ID card
 */
export function SeafarerIdentification({ className = 'w-32 h-22', showGrid = false }: ArtProps) {
  return (
    <svg viewBox="0 0 148 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {showGrid && <SubtleBlueprintGrid id="grid-id" />}
      <rect x="16" y="16" width="116" height="68" rx="7" fill="#FFFFFF" stroke="#101D42" strokeWidth="1.5" />
      {/* Officer cap & portrait silhouette */}
      <path d="M36 37 L47 33 L58 37 L55 41 H39 Z" fill="#E8EDFC" stroke="#101D42" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="47" cy="48" r="7.5" stroke="#101D42" strokeWidth="1.4" />
      <path d="M33 70 C35 60, 59 60, 61 70" stroke="#2949B8" strokeWidth="1.5" strokeLinecap="round" />
      {/* Identity lines */}
      <line x1="74" y1="34" x2="118" y2="34" stroke="#101D42" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="74" y1="45" x2="110" y2="45" stroke="#2949B8" strokeOpacity="0.65" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="74" y1="56" x2="104" y2="56" stroke="#8490A4" strokeWidth="1.3" strokeLinecap="round" />
      {/* Gold verified badge pin */}
      <circle cx="116" cy="69" r="5" fill="#D8B66B" />
    </svg>
  );
}

/**
 * 9. AssessmentClipboard — Paket Ujian structured examination manifest
 */
export function AssessmentClipboard({ className = 'w-24 h-24', showGrid = false }: ArtProps) {
  return (
    <svg viewBox="0 0 120 112" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      {showGrid && <SubtleBlueprintGrid id="grid-clip" />}
      <rect x="26" y="18" width="68" height="80" rx="6" fill="#FFFFFF" stroke="#101D42" strokeWidth="1.5" />
      <rect x="44" y="12" width="32" height="12" rx="3" fill="#E8EDFC" stroke="#2949B8" strokeWidth="1.4" />
      <path d="M38 42 L43 47 L52 38" stroke="#2949B8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="58" y1="43" x2="82" y2="43" stroke="#101D42" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M38 60 L43 65 L52 56" stroke="#2949B8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="58" y1="61" x2="80" y2="61" stroke="#8490A4" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="43" cy="78" r="3.5" fill="#D8B66B" />
      <line x1="58" y1="78" x2="76" y2="78" stroke="#8490A4" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 10. ListeningWaveform — VHF audio listening assessment visual
 */
export function ListeningWaveform({ className = 'w-28 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 64" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <line x1="10" y1="32" x2="130" y2="32" stroke="#DDE2EC" strokeWidth="1" />
      <g stroke="#2949B8" strokeWidth="2" strokeLinecap="round">
        <line x1="22" y1="26" x2="22" y2="38" />
        <line x1="34" y1="18" x2="34" y2="46" />
        <line x1="46" y1="22" x2="46" y2="42" />
        <line x1="58" y1="12" x2="58" y2="52" stroke="#101D42" />
        <line x1="70" y1="16" x2="70" y2="48" />
        <line x1="82" y1="24" x2="82" y2="40" />
        <line x1="94" y1="14" x2="94" y2="50" stroke="#D8B66B" />
        <line x1="106" y1="21" x2="106" y2="43" />
        <line x1="118" y1="27" x2="118" y2="37" />
      </g>
    </svg>
  );
}

/**
 * 11. CulinaryGalleyDiagram — Precision galley kitchen technical motif
 */
export function CulinaryGalleyDiagram({ className = 'w-24 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 92" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="18" y="48" width="84" height="28" rx="4" fill="#FFFFFF" stroke="#101D42" strokeWidth="1.5" />
      <path d="M36 48 V34 C36 22, 84 22, 84 34 V48" fill="#E8EDFC" stroke="#2949B8" strokeWidth="1.4" />
      <line x1="28" y1="62" x2="92" y2="62" stroke="#DDE2EC" strokeWidth="1.2" />
      <circle cx="60" cy="22" r="3.5" fill="#D8B66B" />
    </svg>
  );
}

/**
 * 12. HospitalityServiceIllustration — Cloche & service line art
 */
export function HospitalityServiceIllustration({ className = 'w-24 h-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 92" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path d="M24 64 C24 38, 96 38, 96 64 Z" fill="#E8EDFC" stroke="#101D42" strokeWidth="1.5" />
      <line x1="14" y1="64" x2="106" y2="64" stroke="#101D42" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="28" y1="72" x2="92" y2="72" stroke="#2949B8" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="60" cy="34" r="4" fill="#D8B66B" stroke="#101D42" strokeWidth="1.2" />
    </svg>
  );
}

// Backward-compatible aliases so existing imports continue working seamlessly
export const CruiseShipWireframeSVG = CruiseShipBlueprint;
export const NauticalRadarDialSVG = NauticalCompass;
export const AccessPassIllustrationSVG = BoardingAccessPass;
