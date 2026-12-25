type Rating = {
  score: number;
  source: string;
  version: string;
  vector: string;
  asOf: string;
};
declare const CVSS_DATA: Record<string, Rating>;
export const scores =
  typeof CVSS_DATA === 'undefined' ? ({} as Record<string, Rating>) : CVSS_DATA;
export const tiers = [
  'Crítico',
  'Alto',
  'Medio',
  'Bajo',
  'Sin severidad',
  'Sin valoración',
];
export const ranges = ['9–10', '7–8.9', '4–6.9', '0.1–3.9', '0.0', '—'];
export function tier(n?: number) {
  return n === undefined || !Number.isFinite(n) || n < 0 || n > 10
    ? 5
    : n >= 9
      ? 0
      : n >= 7
        ? 1
        : n >= 4
          ? 2
          : n > 0
            ? 3
            : 4;
}
export const level = (id: string) => tier(scores[id]?.score);
