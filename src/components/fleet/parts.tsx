import React from 'react';

/** Palet ilustrasi armada, diambil dari warna bendera isyarat. */
export const C = {
  hull: '#0A2147',
  deep: '#061634',
  blue: '#0B45B0',
  sky: '#93CBF2',
  mist: '#DCEDFA',
  white: '#FFFFFF',
  shade: '#D9E4EE',
  steel: '#9DB0C4',
  red: '#D4232E',
  redDark: '#A81923',
  yellow: '#FFCB1F',
  amber: '#F0B100',
  black: '#15181F',
  glow: '#FFE28A',
} as const;

/** Garis air semua kapal ada di y = 300. */
export const WATERLINE = 300;

export interface ShipProps {
  /** Lampu kapal menyala. */
  night?: boolean;
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

interface WindowsProps {
  x: number;
  y: number;
  cols: number;
  rows?: number;
  w?: number;
  h?: number;
  gx?: number;
  gy?: number;
  fill?: string;
  /** Jendela tertentu saja yang menyala saat malam. */
  night?: boolean;
  round?: number;
}

export function Windows({
  x,
  y,
  cols,
  rows = 1,
  w = 6,
  h = 5,
  gx = 5,
  gy = 7,
  fill = C.hull,
  night,
  round = 0,
}: WindowsProps) {
  return (
    <g>
      {range(rows).flatMap((r) =>
        range(cols).map((c) => (
          <rect
            key={`${r}-${c}`}
            x={x + c * (w + gx)}
            y={y + r * (h + gy)}
            width={w}
            height={h}
            rx={round}
            fill={night && (c * 7 + r * 5) % 4 !== 0 ? C.glow : fill}
          />
        ))
      )}
    </g>
  );
}

export function Portholes({ x, y, n, gap, r = 2.6, fill = C.hull, night }: { x: number; y: number; n: number; gap: number; r?: number; fill?: string; night?: boolean }) {
  return (
    <g>
      {range(n).map((i) => (
        <circle key={i} cx={x + i * gap} cy={y} r={r} fill={night && i % 3 !== 1 ? C.glow : fill} />
      ))}
    </g>
  );
}

export function Rail({ x1, x2, y, h = 7, gap = 9, color = C.hull }: { x1: number; x2: number; y: number; h?: number; gap?: number; color?: string }) {
  const posts = Math.max(1, Math.round((x2 - x1) / gap));
  const step = (x2 - x1) / posts;
  const d = range(posts + 1)
    .map((i) => `M${(x1 + i * step).toFixed(1)} ${y}v${-h}`)
    .join('');
  return <path d={`${d}M${x1} ${y - h}H${x2}M${x1} ${y - h / 2}H${x2}`} stroke={color} strokeWidth="0.9" fill="none" />;
}

/** Tiang radar dengan antena yang berputar pelan (kelas `radar-spin`). */
export function Mast({ x, y, h, color = C.hull, night, light = C.white }: { x: number; y: number; h: number; color?: string; night?: boolean; light?: string }) {
  return (
    <g>
      <path d={`M${x - 5} ${y}L${x - 1.6} ${y - h}h3.2L${x + 5} ${y}Z`} fill={color} />
      <path d={`M${x - 12} ${y - h * 0.52}h24M${x - 8} ${y - h * 0.78}h16`} stroke={color} strokeWidth="1.8" />
      <rect className="radar-spin" x={x - 11} y={y - h * 0.52 - 5} width="22" height="3.4" fill={C.white} stroke={color} strokeWidth="0.8" />
      <path d={`M${x} ${y - h}v-14`} stroke={color} strokeWidth="1.3" />
      {night && <circle cx={x} cy={y - h - 1} r="3" fill={light} />}
      {night && <circle cx={x} cy={y - h - 1} r="11" fill={light} opacity="0.25" />}
    </g>
  );
}

export function Lifeboat({ x, y, w = 34 }: { x: number; y: number; w?: number }) {
  const h = w * 0.3;
  return (
    <g>
      <path d={`M${x} ${y}h${w}l${-w * 0.1} ${h}h${-w * 0.8}Z`} fill={C.yellow} />
      <path d={`M${x + w * 0.08} ${y}q${w * 0.06} ${-h * 0.72} ${w * 0.3} ${-h * 0.72}h${w * 0.24}q${w * 0.24} 0 ${w * 0.3} ${h * 0.72}Z`} fill={C.red} />
      <rect x={x + w * 0.24} y={y - h * 0.44} width={w * 0.5} height={h * 0.2} fill={C.hull} />
    </g>
  );
}

export function Funnel({ x, y, w, h, fill = C.blue, band = C.white, mark = C.yellow, lean = 10 }: { x: number; y: number; w: number; h: number; fill?: string; band?: string; mark?: string; lean?: number }) {
  return (
    <g>
      <path d={`M${x} ${y}L${x - lean} ${y - h}h${w * 0.82}L${x + w} ${y}Z`} fill={fill} />
      <path
        d={`M${x - lean * 0.36} ${y - h * 0.36}L${x - lean * 0.66} ${y - h * 0.66}h${w * 0.9}l${w * 0.06} ${h * 0.3}Z`}
        fill={band}
      />
      <circle cx={x + w * 0.36} cy={y - h * 0.51} r={h * 0.1} fill={mark} />
      <rect x={x - lean - 2} y={y - h - 4} width={w * 0.86} height="5" fill={C.black} />
    </g>
  );
}

const BOX_COLORS = [C.red, C.blue, C.yellow, C.white, C.hull, C.sky, C.red, C.steel, C.yellow, C.blue];

/** Tumpukan peti kemas. Warnanya tetap dari posisi, bukan acak, supaya aman untuk SSR. */
export function Containers({ x, y, bays, w = 26, h = 9.4, gap = 3 }: { x: number; y: number; bays: number[]; w?: number; h?: number; gap?: number }) {
  return (
    <g>
      {bays.flatMap((tiers, b) =>
        range(tiers).map((t) => {
          const fill = BOX_COLORS[(b * 3 + t * 7 + ((b * t) % 5)) % BOX_COLORS.length];
          const bx = x + b * (w + gap);
          const by = y - (t + 1) * h;
          return (
            <g key={`${b}-${t}`}>
              <rect x={bx} y={by} width={w} height={h - 0.9} fill={fill} />
              <path
                d={`M${bx + w * 0.25} ${by + 1.4}v${h - 3.6}M${bx + w * 0.5} ${by + 1.4}v${h - 3.6}M${bx + w * 0.75} ${by + 1.4}v${h - 3.6}`}
                stroke={C.deep}
                strokeOpacity="0.16"
                strokeWidth="1"
              />
            </g>
          );
        })
      )}
    </g>
  );
}

/** Derek dek dengan kabin dan lengan. */
export function DeckCrane({ x, y, h = 74, reach = 96, color = C.yellow }: { x: number; y: number; h?: number; reach?: number; color?: string }) {
  const top = y - h;
  return (
    <g>
      <rect x={x - 6} y={top} width="12" height={h} fill={color} />
      <path d={`M${x + 4} ${y - h * 0.5}L${x + reach} ${top - 12}`} stroke={color} strokeWidth="5" />
      <path d={`M${x} ${top - 12}L${x + reach} ${top - 12}M${x + reach} ${top - 12}v${h * 0.55}`} stroke={C.hull} strokeWidth="1" />
      <path d={`M${x - 8} ${top + 2}l8 -16l8 16Z`} fill={color} />
      <rect x={x + 5} y={y - h * 0.58} width="12" height="12" fill={C.hull} />
      <rect x={x + reach - 3} y={top - 12 + h * 0.55} width="6" height="6" fill={C.hull} />
    </g>
  );
}

/** Angka sarat (draft marks) di haluan. */
export function DraftMarks({ x, y, color = C.white }: { x: number; y: number; color?: string }) {
  return (
    <path
      d={range(6)
        .map((i) => `M${x - i * 1.6} ${y - i * 7}h${i % 2 ? 4 : 7}`)
        .join('')}
      stroke={color}
      strokeWidth="1.5"
    />
  );
}

/** Tanda Plimsoll: batas muat di tengah lambung. */
export function LoadLine({ x, y, color = C.white }: { x: number; y: number; color?: string }) {
  return (
    <g stroke={color} strokeWidth="1.6" fill="none">
      <circle cx={x} cy={y} r="6" />
      <path d={`M${x - 11} ${y}h22M${x + 20} ${y - 7}v14M${x + 20} ${y - 7}h8M${x + 20} ${y}h8M${x + 20} ${y + 7}h8`} />
    </g>
  );
}

export function HullName({ x, y, children, size = 11, fill = C.white, anchor = 'start' }: { x: number; y: number; children: string; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontSize={size}
      fontWeight="800"
      textAnchor={anchor}
      letterSpacing="0.6"
      style={{ fontFamily: 'var(--font-archivo), Arial, sans-serif', fontStretch: '125%' }}
    >
      {children}
    </text>
  );
}
