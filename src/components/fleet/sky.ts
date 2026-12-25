/**
 * Warna langit dan laut sepanjang pelayaran, dari pagi sampai malam.
 * Indeks 0 untuk pembuka, 1 sampai 10 untuk tiap kapal.
 */
export const SKY = [
  '#BFE1F8',
  '#BFE1F8',
  '#C6E5F9',
  '#D3EBFA',
  '#E6F2FA',
  '#FFF1C9',
  '#FFDD7A',
  '#FFC27A',
  '#F2957C',
  '#5560AE',
  '#234A9A',
];

export const SEA = [
  '#1F6FC4',
  '#1F6FC4',
  '#1F6FC4',
  '#2275CB',
  '#2A7ECF',
  '#2F7FC8',
  '#3A76B8',
  '#3F66A6',
  '#3B4F93',
  '#1E3478',
  '#0F2A66',
];

/** Mulai kapal ke berapa hari sudah malam. */
export const NIGHT_FROM = 9;

/** Letak matahari atau bulan di adegan kecil: [kiri %, atas %, warna]. */
export const SUN: ReadonlyArray<readonly [number, number, string]> = [
  [78, 20, '#FFFDF2'],
  [78, 20, '#FFFDF2'],
  [74, 15, '#FFFDF2'],
  [70, 12, '#FFFFFF'],
  [68, 13, '#FFF6D6'],
  [72, 20, '#FFDD7A'],
  [76, 30, '#FFF1C9'],
  [22, 40, '#FFE3AE'],
  [24, 52, '#FFD9A0'],
  [80, 16, '#EEF6FD'],
  [16, 15, '#EEF6FD'],
];
