/** $31.500 — Argentine pesos, grouped the local way on every device. */
export const money = (n) => `$${String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.')}`;

const SMALL_WORDS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'the', 'of', 'and']);

/** Up to two initials for a name: "Lo de Caro" → "LC". */
export function initials(name) {
  const words = name.trim().split(/\s+/);
  const main = words.filter((w) => !SMALL_WORDS.has(w.toLowerCase()));
  return (main.length ? main : words)
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();
}
