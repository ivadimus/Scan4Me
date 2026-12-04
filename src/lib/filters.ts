// Page filters as 4x5 color matrices (Skia format, translate column in 0..1).
// Composed from simple building blocks so each preset is easy to tune.

export type FilterId = 'original' | 'magic' | 'sharp' | 'bw' | 'gray' | 'lighten';

type M = number[]; // 20 numbers, row-major 4x5

const IDENTITY: M = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];

/** a ∘ b : apply b first, then a */
function mul(a: M, b: M): M {
  const out = new Array(20).fill(0);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 5; c++) {
      let v = 0;
      for (let k = 0; k < 4; k++) v += a[r * 5 + k] * b[k * 5 + c];
      if (c === 4) v += a[r * 5 + 4];
      out[r * 5 + c] = v;
    }
  }
  return out;
}

function chain(...ms: M[]): M {
  // chain(a, b, c) applies a, then b, then c
  return ms.reduce((acc, m) => mul(m, acc), IDENTITY);
}

function saturation(s: number): M {
  const lr = 0.2126, lg = 0.7152, lb = 0.0722;
  const sr = (1 - s) * lr, sg = (1 - s) * lg, sb = (1 - s) * lb;
  return [sr + s, sg, sb, 0, 0, sr, sg + s, sb, 0, 0, sr, sg, sb + s, 0, 0, 0, 0, 0, 1, 0];
}

/** contrast around mid-gray; c = 1 is no change */
function contrast(c: number): M {
  const t = 0.5 * (1 - c);
  return [c, 0, 0, 0, t, 0, c, 0, 0, t, 0, 0, c, 0, t, 0, 0, 0, 1, 0];
}

function brightness(b: number): M {
  return [1, 0, 0, 0, b, 0, 1, 0, 0, b, 0, 0, 1, 0, b, 0, 0, 0, 1, 0];
}

export type FilterDef = {
  id: FilterId;
  label: string;
  matrix: M;
  /** apply a 3x3 sharpen convolution after the color matrix */
  sharpen?: boolean;
};

export const FILTERS: FilterDef[] = [
  { id: 'magic', label: 'Улучшить', matrix: chain(brightness(0.05), contrast(1.35), saturation(1.15)) },
  { id: 'sharp', label: 'Резкость', matrix: chain(brightness(0.04), contrast(1.3), saturation(1.1)), sharpen: true },
  { id: 'bw', label: 'Ч/Б', matrix: chain(saturation(0), brightness(0.1), contrast(2.4)) },
  { id: 'gray', label: 'Серый', matrix: chain(saturation(0), contrast(1.2)) },
  { id: 'lighten', label: 'Светлее', matrix: chain(brightness(0.12), contrast(1.1)) },
  { id: 'original', label: 'Оригинал', matrix: IDENTITY },
];

export const DEFAULT_FILTER: FilterId = 'magic';

export function getFilter(id: FilterId): FilterDef {
  return FILTERS.find((f) => f.id === id) ?? FILTERS[0];
}
