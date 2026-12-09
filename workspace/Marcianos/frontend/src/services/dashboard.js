// Números do Dashboard do dono, calculados só a partir das reservas da Agenda.
// Funções puras: recebem as reservas e "hoje", nunca leem o relógio nem o banco.
import { STATUS, fromDateKey, toDateKey } from './agenda.js';

const DAY_MS = 86400000;

const addDays = (key, n) => {
  const d = fromDateKey(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
};

const PRESET_DAYS = { '7d': 7, '30d': 30, '90d': 90 };

/** Período escolhido (até hoje, inclusive) e o período anterior, de mesmo tamanho e colado nele. */
export function periodRange(preset, today = new Date()) {
  const end = toDateKey(today);
  const start = preset === 'mes' ? `${end.slice(0, 8)}01` : addDays(end, -(PRESET_DAYS[preset] - 1));
  const length = Math.round((fromDateKey(end) - fromDateKey(start)) / DAY_MS) + 1;
  return { start, end, prevStart: addDays(start, -length), prevEnd: addDays(start, -1) };
}

const inRange = (key, from, to) => key >= from && key <= to;

/** Visita: a reserva que conta como "veio". Chegou, ou Confirmada com a data já passada. */
export function isVisita(booking, todayKey) {
  if (booking.status === STATUS.CHEGOU) return true;
  return booking.status === STATUS.CONFIRMADA && booking.data < todayKey;
}

/** Variação relativa ao período anterior (0.25 = +25%); vazia quando não há base de comparação. */
const delta = (value, previous) => (previous ? (value - previous) / previous : null);

const figure = (value, previous) => ({ value, previous, delta: value === null || previous === null ? null : delta(value, previous) });

function periodNumbers(bookings, from, to, todayKey) {
  const active = bookings.filter((b) => inRange(b.data, from, to) && b.status !== STATUS.CANCELADA);
  const visitas = active.filter((b) => isVisita(b, todayKey)).length;
  const faltas = active.filter((b) => b.status === STATUS.NAO_VEIO).length;
  return {
    reservas: active.length,
    pessoas: active.reduce((sum, b) => sum + (Number(b.pessoas) || 0), 0),
    naoComparecimento: visitas + faltas ? faltas / (visitas + faltas) : null,
  };
}

/** A faixa de números do topo: reservas, pessoas e não comparecimento do período, e as pré-reservas esperando. */
export function summary(bookings, range, today = new Date()) {
  const todayKey = toDateKey(today);
  const now = periodNumbers(bookings, range.start, range.end, todayKey);
  const before = periodNumbers(bookings, range.prevStart, range.prevEnd, todayKey);
  return {
    reservas: figure(now.reservas, before.reservas),
    pessoas: figure(now.pessoas, before.pessoas),
    naoComparecimento: figure(now.naoComparecimento, before.naoComparecimento),
    preEsperando: bookings.filter((b) => b.status === STATUS.PRE_RESERVA && b.data >= todayKey).length,
  };
}
