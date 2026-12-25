/**
 * International Code of Signals (ICS): bendera isyarat maritim.
 *
 * Satu sumber data untuk semua bendera di situs ini: versi SVG
 * (components/signal/SignalFlag), versi kain 3D (components/scene) dan arti
 * tiap isyarat yang dipakai di antarmuka.
 *
 * Bidang gambar tiap bendera adalah 120 x 100, sisi kiri menempel di tali.
 */

export type FlagColor = 'white' | 'blue' | 'red' | 'yellow' | 'black';

export type FlagShape =
  | { kind: 'rect'; x: number; y: number; w: number; h: number; fill: FlagColor }
  | { kind: 'poly'; points: ReadonlyArray<readonly [number, number]>; fill: FlagColor }
  | { kind: 'disc'; cx: number; cy: number; r: number; fill: FlagColor };

export type FlagOutline = 'square' | 'swallowtail' | 'pennant';

export interface SignalSpec {
  code: string;
  /** Cara membacanya di radio. */
  name: string;
  outline: FlagOutline;
  shapes: ReadonlyArray<FlagShape>;
}

export const FLAG_W = 120;
export const FLAG_H = 100;

export const FLAG_COLORS: Record<FlagColor, string> = {
  white: '#FFFFFF',
  blue: '#0B45B0',
  red: '#D4232E',
  yellow: '#FFCB1F',
  black: '#15181F',
};

export const OUTLINES: Record<FlagOutline, ReadonlyArray<readonly [number, number]>> = {
  square: [
    [0, 0],
    [120, 0],
    [120, 100],
    [0, 100],
  ],
  swallowtail: [
    [0, 0],
    [120, 0],
    [88, 50],
    [120, 100],
    [0, 100],
  ],
  pennant: [
    [0, 12],
    [120, 34],
    [120, 66],
    [0, 88],
  ],
};

const rect = (x: number, y: number, w: number, h: number, fill: FlagColor): FlagShape => ({
  kind: 'rect',
  x,
  y,
  w,
  h,
  fill,
});
const poly = (points: ReadonlyArray<readonly [number, number]>, fill: FlagColor): FlagShape => ({
  kind: 'poly',
  points,
  fill,
});
const disc = (cx: number, cy: number, r: number, fill: FlagColor): FlagShape => ({
  kind: 'disc',
  cx,
  cy,
  r,
  fill,
});
const field = (fill: FlagColor) => rect(0, 0, 120, 100, fill);

/** Palang silang sebagai satu bidang, supaya tidak ada jahitan di tengahnya. */
const saltire = (fill: FlagColor): FlagShape[] => [
  poly(
    [
      [0, 0],
      [13, 0],
      [60, 39.1],
      [107, 0],
      [120, 0],
      [120, 11],
      [73.1, 50],
      [120, 89],
      [120, 100],
      [107, 100],
      [60, 60.9],
      [13, 100],
      [0, 100],
      [0, 89],
      [46.9, 50],
      [0, 11],
    ],
    fill
  ),
];

const cross = (fill: FlagColor, x = 49, w = 22, y = 39, h = 22): FlagShape[] => [
  poly(
    [
      [x, 0],
      [x + w, 0],
      [x + w, y],
      [120, y],
      [120, y + h],
      [x + w, y + h],
      [x + w, 100],
      [x, 100],
      [x, y + h],
      [0, y + h],
      [0, y],
      [x, y],
    ],
    fill
  ),
];

const checker = (): FlagShape[] => {
  const cells: FlagShape[] = [field('white')];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if ((row + col) % 2 === 0) cells.push(rect(col * 30, row * 25, 30, 25, 'blue'));
    }
  }
  return cells;
};

const yankee = (): FlagShape[] => {
  // Sepuluh garis miring kuning dan merah, dari kiri bawah ke kanan atas.
  const stripes: FlagShape[] = [field('yellow')];
  const step = 22;
  for (let i = 0; i < 10; i += 1) {
    if (i % 2 === 0) continue;
    const a = i * step;
    const b = a + step;
    stripes.push(
      poly(
        [
          [a, 0],
          [b, 0],
          [b - 100, 100],
          [a - 100, 100],
        ],
        'red'
      )
    );
  }
  return stripes;
};

const L = (
  code: string,
  name: string,
  shapes: FlagShape[],
  outline: FlagOutline = 'square'
): SignalSpec => ({ code, name, outline, shapes });

const SPECS: SignalSpec[] = [
  L('A', 'Alfa', [rect(0, 0, 54, 100, 'white'), rect(54, 0, 66, 100, 'blue')], 'swallowtail'),
  L('B', 'Bravo', [field('red')], 'swallowtail'),
  L('C', 'Charlie', [
    field('white'),
    rect(0, 0, 120, 20, 'blue'),
    rect(0, 40, 120, 20, 'red'),
    rect(0, 80, 120, 20, 'blue'),
  ]),
  L('D', 'Delta', [field('yellow'), rect(0, 25, 120, 50, 'blue')]),
  L('E', 'Echo', [rect(0, 0, 120, 50, 'blue'), rect(0, 50, 120, 50, 'red')]),
  L('F', 'Foxtrot', [
    field('white'),
    poly(
      [
        [60, 0],
        [120, 50],
        [60, 100],
        [0, 50],
      ],
      'red'
    ),
  ]),
  L('G', 'Golf', [
    field('yellow'),
    rect(20, 0, 20, 100, 'blue'),
    rect(60, 0, 20, 100, 'blue'),
    rect(100, 0, 20, 100, 'blue'),
  ]),
  L('H', 'Hotel', [rect(0, 0, 60, 100, 'white'), rect(60, 0, 60, 100, 'red')]),
  L('I', 'India', [field('yellow'), disc(60, 50, 25, 'black')]),
  L('J', 'Juliett', [field('blue'), rect(0, 33.34, 120, 33.33, 'white')]),
  L('K', 'Kilo', [rect(0, 0, 60, 100, 'yellow'), rect(60, 0, 60, 100, 'blue')]),
  L('L', 'Lima', [
    field('yellow'),
    rect(60, 0, 60, 50, 'black'),
    rect(0, 50, 60, 50, 'black'),
  ]),
  L('M', 'Mike', [field('blue'), ...saltire('white')]),
  L('N', 'November', checker()),
  L('O', 'Oscar', [
    field('red'),
    poly(
      [
        [0, 0],
        [120, 100],
        [0, 100],
      ],
      'yellow'
    ),
  ]),
  L('P', 'Papa', [field('blue'), rect(38, 32, 44, 36, 'white')]),
  L('Q', 'Quebec', [field('yellow')]),
  L('R', 'Romeo', [field('red'), ...cross('yellow')]),
  L('S', 'Sierra', [field('white'), rect(38, 32, 44, 36, 'blue')]),
  L('T', 'Tango', [
    rect(0, 0, 40, 100, 'red'),
    rect(40, 0, 40, 100, 'white'),
    rect(80, 0, 40, 100, 'blue'),
  ]),
  L('U', 'Uniform', [
    field('white'),
    rect(0, 0, 60, 50, 'red'),
    rect(60, 50, 60, 50, 'red'),
  ]),
  L('V', 'Victor', [field('white'), ...saltire('red')]),
  L('W', 'Whiskey', [
    field('blue'),
    rect(20, 18, 80, 64, 'white'),
    rect(42, 35, 36, 30, 'red'),
  ]),
  L('X', 'X-ray', [field('white'), ...cross('blue')]),
  L('Y', 'Yankee', yankee()),
  L('Z', 'Zulu', [
    poly(
      [
        [0, 0],
        [120, 0],
        [60, 50],
      ],
      'yellow'
    ),
    poly(
      [
        [120, 0],
        [120, 100],
        [60, 50],
      ],
      'blue'
    ),
    poly(
      [
        [0, 100],
        [120, 100],
        [60, 50],
      ],
      'red'
    ),
    poly(
      [
        [0, 0],
        [0, 100],
        [60, 50],
      ],
      'black'
    ),
  ]),

  // Panji angka. Namanya mengikuti tabel ejaan angka ICS.
  L('0', 'Nadazero', [field('yellow'), rect(40, 0, 40, 100, 'red')], 'pennant'),
  L('1', 'Unaone', [field('white'), disc(36, 50, 18, 'red')], 'pennant'),
  L('2', 'Bissotwo', [field('blue'), disc(36, 50, 18, 'white')], 'pennant'),
  L(
    '3',
    'Terrathree',
    [rect(0, 0, 40, 100, 'red'), rect(40, 0, 40, 100, 'white'), rect(80, 0, 40, 100, 'blue')],
    'pennant'
  ),
  L('4', 'Kartefour', [field('red'), ...cross('white', 30, 14, 43, 14)], 'pennant'),
  L('5', 'Pantafive', [rect(0, 0, 60, 100, 'yellow'), rect(60, 0, 60, 100, 'blue')], 'pennant'),
  L('6', 'Soxisix', [rect(0, 0, 120, 50, 'black'), rect(0, 50, 120, 50, 'white')], 'pennant'),
  L('7', 'Setteseven', [rect(0, 0, 120, 50, 'yellow'), rect(0, 50, 120, 50, 'red')], 'pennant'),
  L('8', 'Oktoeight', [field('white'), ...cross('red', 30, 14, 43, 14)], 'pennant'),
  L(
    '9',
    'Novenine',
    [
      rect(0, 0, 60, 50, 'white'),
      rect(60, 0, 60, 50, 'black'),
      rect(0, 50, 60, 50, 'red'),
      rect(60, 50, 60, 50, 'yellow'),
    ],
    'pennant'
  ),
];

export const SIGNALS: Readonly<Record<string, SignalSpec>> = Object.fromEntries(
  SPECS.map((spec) => [spec.code, spec])
);

/**
 * Arti isyarat ICS yang dipakai sebagai penanda di situs ini. Teks Inggris
 * mengikuti International Code of Signals, teks Indonesia adalah terjemahannya.
 */
export const SIGNAL_MEANINGS = {
  C: { en: 'Affirmative.', id: 'Ya.' },
  G: { en: 'I require a pilot.', id: 'Saya membutuhkan pandu.' },
  K: { en: 'I wish to communicate with you.', id: 'Saya ingin berkomunikasi dengan Anda.' },
  N: { en: 'Negative.', id: 'Tidak.' },
  P: {
    en: 'All persons should report on board as the vessel is about to proceed to sea.',
    id: 'Semua orang harap naik ke kapal. Kapal segera berangkat.',
  },
  UT: { en: 'Where are you bound for?', id: 'Ke mana tujuan Anda?' },
  UW: { en: 'I wish you a pleasant voyage.', id: 'Selamat berlayar.' },
} as const;

export type SignalCode = keyof typeof SIGNAL_MEANINGS;

/** Huruf A sampai Z dan angka saja, tanpa diakritik, untuk dieja dengan bendera. */
export function toSignalText(input: string, max = 12): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, max);
}

export function readAloud(text: string): string {
  return text
    .split('')
    .map((char) => SIGNALS[char]?.name)
    .filter(Boolean)
    .join(', ');
}

export interface HoistSlot {
  /** Kolom tali, mulai dari 0. */
  col: number;
  row: number;
  /** Posisi kiri atas bendera dalam piksel. */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Variasi tinggi supaya barisan bendera terasa ditiup angin, bukan ditata mesin. */
const STAGGER = [0.12, 0.78, 0.3, 0.98, 0.46, 0.04, 0.66];

/**
 * Tata letak bendera di atas tali vertikal. Dipakai bersama oleh DOM (tali dan
 * label ejaan) dan oleh adegan Three.js supaya keduanya selalu sejajar.
 */
export function layoutHoist(
  count: number,
  width: number,
  height: number,
  cols: number,
  labelSpace = 34
): HoistSlot[] {
  if (count <= 0 || width <= 0 || height <= 0) return [];
  const rows = Math.ceil(count / cols);
  const colWidth = width / cols;
  const rowHeight = height / rows;
  const usable = rowHeight - labelSpace;
  // Satu baris menyisakan ruang untuk naik turun, beberapa baris lebih rapat.
  const share = rows === 1 ? 0.6 : rows === 2 ? 0.86 : 0.94;
  const h = Math.min(usable * share, (colWidth * 0.84) / (FLAG_W / FLAG_H));
  const w = h * (FLAG_W / FLAG_H);
  const slack = Math.max(0, usable - h);

  return Array.from({ length: count }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return {
      col,
      row,
      x: col * colWidth,
      y: row * rowHeight + slack * STAGGER[(col + row * 3) % STAGGER.length],
      w,
      h,
    };
  });
}
