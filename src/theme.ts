// Design tokens: dark graphite base, cyan → blue gradient accent.
export const C = {
  bg: '#12151B',
  surface: '#1C2129',
  surfaceHi: '#252B36',
  stroke: '#2E3542',
  text: '#EEF2F8',
  textMuted: '#8B95A7',
  cyan: '#3FE0F2',
  blue: '#2F7BFF',
  danger: '#FF5D6C',
  success: '#3FD89A',
} as const;

export const ACCENT_GRADIENT = [C.cyan, C.blue] as const;

export const R = { sm: 10, md: 16, lg: 22, pill: 999 } as const;
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const T = {
  h1: { fontSize: 30, fontWeight: '700' as const, color: C.text, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '700' as const, color: C.text },
  body: { fontSize: 15, color: C.text },
  small: { fontSize: 13, color: C.textMuted },
  caption: { fontSize: 11, color: C.textMuted, fontWeight: '600' as const, letterSpacing: 0.4 },
};
