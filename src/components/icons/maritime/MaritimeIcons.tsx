import React from 'react';

export interface MaritimeIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

const baseProps = (size: number | string = 20): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.65,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
});

/**
 * Maritime Dashboard Icon — Navigation compass rose inside clean frame
 */
export function MaritimeDashboardIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <polygon points="15.5 8.5 13.6 13.6 8.5 15.5 10.4 10.4 15.5 8.5" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
      <line x1="12" y1="3" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="21" />
      <line x1="3" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="21" y2="12" />
    </svg>
  );
}

/**
 * Assessment Icon — Structured maritime logbook / examination sheet with check
 */
export function AssessmentIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5Z" />
      <path d="M9.5 3.5v1.75h5V3.5" />
      <path d="M9.5 10.5l1.6 1.6 3.4-3.6" />
      <line x1="9.5" y1="15.5" x2="14.5" y2="15.5" />
    </svg>
  );
}

/**
 * Maritime Certificate Icon — Official nautical diploma with maritime seal ribbon
 */
export function MaritimeCertificateIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <rect x="3.5" y="4.5" width="17" height="12" rx="2" />
      <line x1="7" y1="8.5" x2="12" y2="8.5" />
      <line x1="7" y1="11.5" x2="10.5" y2="11.5" />
      <circle cx="15.5" cy="12" r="2.75" />
      <path d="M14.2 14.5v5l1.3-.9 1.3.9v-5" />
    </svg>
  );
}

/**
 * Competency Level Icon — Nautical stepped rank / CEFR trajectory chevrons
 */
export function CompetencyLevelIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M4 17.5h4.5v-4h4.5v-4H17.5V5.5H20" />
      <path d="M16.5 5.5H20V9" />
      <circle cx="6.25" cy="17.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="10.75" cy="13.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15.25" cy="9.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Voyage History Icon — Ship chronometer / logbook dial with replay arc
 */
export function VoyageHistoryIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6.05L3.5 8.5" />
      <path d="M3.5 4.5v4h4" />
      <path d="M12 7.5v4.75l3 1.75" />
    </svg>
  );
}

/**
 * SMCP Book Icon — Open maritime communication manual with radio wave accent
 */
export function SMCPBookIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M3.5 6.5A2.5 2.5 0 0 1 6 4h5a1 1 0 0 1 1 1v14.5a2 2 0 0 0-2-2H3.5V6.5Z" />
      <path d="M20.5 6.5A2.5 2.5 0 0 0 18 4h-5a1 1 0 0 0-1 1v14.5a2 2 0 0 1 2-2h6.5V6.5Z" />
      <line x1="6.5" y1="8.5" x2="9.5" y2="8.5" />
      <line x1="6.5" y1="11.5" x2="9" y2="11.5" />
      <line x1="14.5" y1="8.5" x2="17.5" y2="8.5" />
      <line x1="14.5" y1="11.5" x2="17" y2="11.5" />
    </svg>
  );
}

/**
 * Access Token Icon — Precision maritime passkey
 */
export function AccessTokenIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="8" cy="12" r="4" />
      <path d="M12 12h8.5" />
      <path d="M17.5 12v2.75" />
      <path d="M20 12v2" />
    </svg>
  );
}

/**
 * Seafarer Profile Icon — Officer epaulette / maritime cadet profile silhouette
 */
export function SeafarerProfileIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5c.8-3.3 3.5-5 7-5s6.2 1.7 7 5" />
      <path d="M9.5 4.25h5" />
    </svg>
  );
}

/**
 * Hospitality Icon — Luxury cruise service bell / cloche
 */
export function HospitalityIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M4 17.5h16" />
      <path d="M5.5 17.5a6.5 6.5 0 0 1 13 0" />
      <path d="M12 11V8.5" />
      <path d="M10 8.5h4" />
      <path d="M3 20h18" />
    </svg>
  );
}

/**
 * Food & Beverage Icon — Fine dining glass & cutlery silhouette
 */
export function FoodBeverageIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M7 4v5a2.5 2.5 0 0 0 5 0V4" />
      <line x1="9.5" y1="4" x2="9.5" y2="20" />
      <path d="M15.5 4h3v4.5a2.5 2.5 0 0 1-2.5 2.5h-.5V4Z" />
      <line x1="17" y1="11" x2="17" y2="20" />
    </svg>
  );
}

/**
 * Housekeeping Icon — Cabin keycard & neatly folded linen motif
 */
export function HousekeepingIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M4 13.5V10a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3.5" />
      <path d="M3 13.5h18v4H3v-4Z" />
      <line x1="5" y1="17.5" x2="5" y2="19.5" />
      <line x1="19" y1="17.5" x2="19" y2="19.5" />
      <path d="M7.5 8V6.5a1.5 1.5 0 0 1 1.5-1.5h6a1.5 1.5 0 0 1 1.5 1.5V8" />
    </svg>
  );
}

/**
 * Culinary Galley Icon — Chef toque & galley precision line
 */
export function CulinaryGalleyIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M7 14.5V19h10v-4.5" />
      <path d="M6.5 14.5A3.5 3.5 0 0 1 5.8 8a3.8 3.8 0 0 1 3.7-3A4.1 4.1 0 0 1 12 6.2 4.1 4.1 0 0 1 14.5 5a3.8 3.8 0 0 1 3.7 3 3.5 3.5 0 0 1-.7 6.5H6.5Z" />
      <line x1="9.5" y1="16.75" x2="14.5" y2="16.75" />
    </svg>
  );
}

/**
 * Listening Icon — Maritime VHF headset with clean acoustic arc
 */
export function ListeningIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" />
      <rect x="3.5" y="13.5" width="3.5" height="6" rx="1.5" />
      <rect x="17" y="13.5" width="3.5" height="6" rx="1.5" />
      <path d="M17 18.5c0 1.4-1.2 2-3 2h-1.5" />
    </svg>
  );
}

/**
 * Navigation Icon — Ship helm wheel with cardinal spokes
 */
export function NavigationIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="2" />
      <line x1="12" y1="2.5" x2="12" y2="5.5" />
      <line x1="12" y1="18.5" x2="12" y2="21.5" />
      <line x1="2.5" y1="12" x2="5.5" y2="12" />
      <line x1="18.5" y1="12" x2="21.5" y2="12" />
      <line x1="5.3" y1="5.3" x2="7.4" y2="7.4" />
      <line x1="16.6" y1="16.6" x2="18.7" y2="18.7" />
      <line x1="18.7" y1="5.3" x2="16.6" y2="7.4" />
      <line x1="7.4" y1="16.6" x2="5.3" y2="18.7" />
    </svg>
  );
}

/**
 * Maritime Safety Icon — Lifebuoy ring with quadrant straps
 */
export function MaritimeSafetyIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.75" />
      <line x1="6" y1="6" x2="9.35" y2="9.35" />
      <line x1="14.65" y1="14.65" x2="18" y2="18" />
      <line x1="18" y1="6" x2="14.65" y2="9.35" />
      <line x1="9.35" y1="14.65" x2="6" y2="18" />
    </svg>
  );
}

/**
 * Anchor Mark Icon — Clean nautical anchor for institutional footer/headers
 */
export function MaritimeAnchorIcon({ size = 20, className, ...props }: MaritimeIconProps) {
  return (
    <svg {...baseProps(size)} className={className} {...props}>
      <circle cx="12" cy="5.5" r="2" />
      <line x1="12" y1="7.5" x2="12" y2="19.5" />
      <line x1="8.5" y1="10.5" x2="15.5" y2="10.5" />
      <path d="M5.5 14.5a6.5 6.5 0 0 0 13 0" />
    </svg>
  );
}

/**
 * Custom Certificate Empty State Illustration — Refined maritime architectural line-art
 * Designed for mature institutional empty states (compact, crisp, zero cartoon clutter).
 */
export function CertificateEmptyIllustration({ className = 'w-32 h-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle architectural horizon */}
      <line x1="12" y1="86" x2="128" y2="86" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
      {/* Background nautical compass ring */}
      <circle cx="106" cy="28" r="16" stroke="#E2E8F0" strokeWidth="1.2" />
      <path d="M106 16v24M94 28h24" stroke="#E2E8F0" strokeWidth="1" />
      {/* Main certificate parchment outline */}
      <rect
        x="24"
        y="16"
        width="76"
        height="58"
        rx="6"
        fill="#FFFFFF"
        stroke="#081B32"
        strokeWidth="1.5"
      />
      {/* Inner double institutional frame */}
      <rect
        x="30"
        y="22"
        width="64"
        height="46"
        rx="3"
        stroke="#CBD5E1"
        strokeWidth="1"
      />
      {/* Title & document lines */}
      <line x1="38" y1="33" x2="66" y2="33" stroke="#081B32" strokeWidth="2" strokeLinecap="round" />
      <line x1="38" y1="41" x2="78" y2="41" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="38" y1="47" x2="70" y2="47" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
      {/* Maritime wax/foil seal & ribbon */}
      <circle cx="80" cy="58" r="10" fill="#EBF5FF" stroke="#0284C7" strokeWidth="1.5" />
      <circle cx="80" cy="58" r="5" stroke="#0284C7" strokeWidth="1.2" />
      <path d="M75.5 67.2v12.8l4.5-3 4.5 3V67.2" fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Subtle sea wave accent under certificate */}
      <path
        d="M38 60c2.5-2 5-2 7.5 0s5 2 7.5 0"
        stroke="#0284C7"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
