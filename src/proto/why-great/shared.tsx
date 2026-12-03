import { LINEAR_TOKENS } from '../../data/saves';

// The three points, word for word from src/data/saves.ts (color/linear-dark, "why").
export const POINTS = [
  { title: 'Each gray has one job', body: 'bg, surface, muted, secondary, primary. Nothing is ambiguous.' },
  { title: 'No accent color needed', body: 'The white CTA is the brightest thing on the page, and that’s enough.' },
  { title: 'Watch out', body: 'The muted gray is only 2.8:1. Fine for borders and labels, too dim for body text.' },
] as const;

export const ROLES = ['bg', 'surface', 'muted', 'secondary', 'primary'] as const;
export const TOKENS = LINEAR_TOKENS.map(([, hex], i) => ({ role: ROLES[i], hex }));
export const HEX = Object.fromEntries(TOKENS.map((t) => [t.role, t.hex])) as Record<(typeof ROLES)[number], string>;

const lum = (h: string) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const ratio = (a: string, b = HEX.bg) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return `${((x + 0.05) / (y + 0.05)).toFixed(1)}:1`;
};
