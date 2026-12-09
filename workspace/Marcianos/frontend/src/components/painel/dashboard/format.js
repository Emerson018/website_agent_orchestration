// Formatos do Dashboard: porcentagens e variação em relação ao período anterior.
const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

export const formatPct = (v) => (v === null || v === undefined ? '—' : pct.format(v));
export const formatNum = (v) => (v === null || v === undefined ? '—' : num.format(v));

/** "+12%", "−8%" ou "igual"; null quando não há base de comparação. */
export function formatDelta(d) {
  if (d === null || d === undefined) return null;
  if (Math.abs(d) < 0.005) return 'igual';
  return `${d > 0 ? '+' : '−'}${pct.format(Math.abs(d))}`;
}

export const PERIODS = [
  { id: '7d', label: '7 dias', previous: 'os 7 dias antes' },
  { id: '30d', label: '30 dias', previous: 'os 30 dias antes' },
  { id: '90d', label: '90 dias', previous: 'os 90 dias antes' },
  { id: 'mes', label: 'Este mês', previous: 'os mesmos dias antes' },
];
