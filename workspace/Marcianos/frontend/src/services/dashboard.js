// Números do Dashboard do dono, calculados só a partir das reservas da Agenda.
// Funções puras: recebem as reservas e "hoje", nunca leem o relógio nem o banco.
import { STATUS, fromDateKey, getSlotLimit, ocupaLugar, toDateKey } from './agenda.js';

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

/** Chave do Cliente da Reserva: o WhatsApp só com dígitos, sem o DDI do Brasil. Null quando não há número. */
export function guestKey(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length > 11 && digits.startsWith('55')) digits = digits.slice(2);
  return digits.length >= 8 ? digits : null;
}

const byNewest = (a, b) => (b.data + b.horario).localeCompare(a.data + a.horario);

function profileOf(key, own, todayKey) {
  const reservas = [...own].sort(byNewest);
  const visitas = reservas.filter((r) => isVisita(r, todayKey));
  return {
    key,
    nome: reservas.find((r) => r.nome)?.nome || '',
    telefone: reservas.find((r) => r.telefone)?.telefone || '',
    visitas: visitas.length,
    faltas: reservas.filter((r) => r.status === STATUS.NAO_VEIO).length,
    cancelamentos: reservas.filter((r) => r.status === STATUS.CANCELADA).length,
    mediaPessoas: visitas.length ? visitas.reduce((s, r) => s + (Number(r.pessoas) || 0), 0) / visitas.length : null,
    primeiraVisita: visitas.length ? visitas[visitas.length - 1].data : null,
    ultimaVisita: visitas.length ? visitas[0].data : null,
    reservas,
  };
}

/** Todas as fichas, uma por Cliente da Reserva. Reservas sem WhatsApp ficam de fora. */
export function guestProfiles(bookings, today = new Date()) {
  const todayKey = toDateKey(today);
  const groups = new Map();
  bookings.forEach((b) => {
    const key = guestKey(b.telefone);
    if (!key) return;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(b);
  });
  return [...groups].map(([key, own]) => profileOf(key, own, todayKey));
}

/** A ficha de uma pessoa a partir do WhatsApp de qualquer reserva dela. */
export function guestProfile(bookings, phone, today = new Date()) {
  const key = guestKey(phone);
  if (!key) return null;
  return profileOf(key, bookings.filter((b) => guestKey(b.telefone) === key), toDateKey(today));
}

export const SUMIDO_DIAS = 60;

/** A seção Clientes: frequentes, sumidos e quem falta (desde sempre), e novos × que voltaram no período. */
export function guestSections(bookings, range, today = new Date()) {
  const profiles = guestProfiles(bookings, today);
  const todayKey = toDateKey(today);
  const sumidoAte = addDays(todayKey, -SUMIDO_DIAS);
  const byVisits = (a, b) => b.visitas - a.visitas || (b.ultimaVisita || '').localeCompare(a.ultimaVisita || '');

  let novos = 0;
  let recorrentes = 0;
  profiles.forEach((p) => {
    const visitas = p.reservas.filter((r) => isVisita(r, todayKey));
    if (!visitas.some((r) => inRange(r.data, range.start, range.end))) return;
    if (visitas.some((r) => r.data < range.start)) recorrentes += 1;
    else novos += 1;
  });

  return {
    frequentes: profiles.filter((p) => p.visitas >= 2).sort(byVisits),
    sumidos: profiles
      .filter((p) => p.visitas >= 2 && p.ultimaVisita < sumidoAte)
      .sort((a, b) => b.visitas - a.visitas || a.ultimaVisita.localeCompare(b.ultimaVisita)),
    faltosos: profiles.filter((p) => p.faltas >= 2).sort((a, b) => b.faltas - a.faltas),
    novos,
    recorrentes,
  };
}

/** Capacidade de um dia: a soma das vagas de cada horário, já com as exceções do dia. Zero se fechado. */
function dayCapacity(config, dateKey) {
  const open = (config?.dias_funcionamento || []).includes(fromDateKey(dateKey).getDay());
  if (!open) return { open, capacidade: 0 };
  const capacidade = (config.horarios_disponiveis || []).reduce((sum, t) => sum + getSlotLimit(config, dateKey, t), 0);
  return { open, capacidade };
}

/** Os próximos dias a partir de hoje: quantas reservas já ocupam lugar, sobre a capacidade do dia. */
export function nextDays(bookings, config, today = new Date(), count = 7) {
  const first = toDateKey(today);
  return Array.from({ length: count }, (_, i) => {
    const dateKey = addDays(first, i);
    const own = bookings.filter((b) => b.data === dateKey && ocupaLugar(b.status));
    return {
      dateKey,
      ...dayCapacity(config, dateKey),
      reservas: own.length,
      pessoas: own.reduce((sum, b) => sum + (Number(b.pessoas) || 0), 0),
    };
  });
}

export const VISITAS_DIAS_GUARDADOS = 400;
export const VISITAS_DIAS_MINIMOS = 7;

/** Soma uma visita à página no dia e descarta os dias mais antigos que o limite guardado. */
export function addDailyVisit(counts, dateKey) {
  const desde = addDays(dateKey, -(VISITAS_DIAS_GUARDADOS - 1));
  const next = {};
  Object.entries(counts || {}).forEach(([k, n]) => {
    if (k >= desde) next[k] = Number(n) || 0;
  });
  next[dateKey] = (next[dateKey] || 0) + 1;
  return next;
}

/** Visitas à página no período contra reservas feitas nele. Null com menos de 7 dias contados. */
export function visitsToBookings(counts, bookings, range) {
  // A contagem vale a partir do primeiro dia registrado: depois dele, um dia sem registro teve zero visitas
  const keys = Object.keys(counts || {}).sort();
  if (!keys.length) return null;
  const from = keys[0] > range.start ? keys[0] : range.start;
  const dias = from > range.end ? 0 : Math.round((fromDateKey(range.end) - fromDateKey(from)) / DAY_MS) + 1;
  if (dias < VISITAS_DIAS_MINIMOS) return null;
  const visitas = keys.filter((k) => inRange(k, from, range.end)).reduce((sum, k) => sum + (Number(counts[k]) || 0), 0);
  const reservas = bookings.filter((b) => b.criadoEm && inRange(toDateKey(new Date(b.criadoEm)), range.start, range.end)).length;
  return { dias, visitas, reservas, taxa: visitas ? reservas / visitas : null };
}

/** Ocupação do período: reservas que ocupam lugar por dia da semana × horário, e os dias e horários mais cheios. */
export function occupancy(bookings, range) {
  const own = bookings.filter((b) => inRange(b.data, range.start, range.end) && ocupaLugar(b.status));
  const horarios = [...new Set(own.map((b) => b.horario))].sort();
  const cells = Array.from({ length: 7 }, () => ({}));
  const dias = Array.from({ length: 7 }, (_, weekday) => ({ weekday, reservas: 0, pessoas: 0 }));
  const porHorario = new Map();
  let max = 0;
  own.forEach((b) => {
    const weekday = fromDateKey(b.data).getDay();
    const pessoas = Number(b.pessoas) || 0;
    cells[weekday][b.horario] = (cells[weekday][b.horario] || 0) + 1;
    max = Math.max(max, cells[weekday][b.horario]);
    dias[weekday].reservas += 1;
    dias[weekday].pessoas += pessoas;
    const h = porHorario.get(b.horario) || { horario: b.horario, reservas: 0, pessoas: 0 };
    h.reservas += 1;
    h.pessoas += pessoas;
    porHorario.set(b.horario, h);
  });
  const byBusy = (a, b) => b.reservas - a.reservas || b.pessoas - a.pessoas;
  return {
    horarios,
    cells,
    max,
    topDias: dias.filter((d) => d.reservas).sort(byBusy),
    topHorarios: [...porHorario.values()].sort(byBusy),
  };
}

const average = (list) => (list.length ? list.reduce((s, n) => s + n, 0) / list.length : null);

/** Números pequenos do período: tamanho médio do grupo e antecedência média (sem as canceladas) e taxa de cancelamento. */
export function smallStats(bookings, range) {
  const all = bookings.filter((b) => inRange(b.data, range.start, range.end));
  const kept = all.filter((b) => b.status !== STATUS.CANCELADA);
  const leads = kept
    .filter((b) => b.criadoEm)
    .map((b) => Math.max(0, Math.round((fromDateKey(b.data) - fromDateKey(toDateKey(new Date(b.criadoEm)))) / DAY_MS)));
  return {
    grupoMedio: average(kept.map((b) => Number(b.pessoas) || 0)),
    antecedenciaMedia: average(leads),
    cancelamento: all.length ? (all.length - kept.length) / all.length : null,
  };
}
