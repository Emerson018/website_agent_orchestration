// Números do Dashboard do dono. Rode com: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { STATUS } from './agenda.js';
import { periodRange, summary } from './dashboard.js';

const TODAY = new Date('2099-03-15T12:00:00');

test('os últimos 7 dias terminam hoje, e o período anterior são os 7 dias antes deles', () => {
  assert.deepEqual(periodRange('7d', TODAY), {
    start: '2099-03-09',
    end: '2099-03-15',
    prevStart: '2099-03-02',
    prevEnd: '2099-03-08',
  });
});

test('"Este mês" vai do dia 1 até hoje, comparado com os mesmos tantos dias antes', () => {
  assert.deepEqual(periodRange('mes', TODAY), {
    start: '2099-03-01',
    end: '2099-03-15',
    prevStart: '2099-02-14',
    prevEnd: '2099-02-28',
  });
});

const C = STATUS.CONFIRMADA;
const b = (data, pessoas, status = C, extra = {}) => ({ id: `${data}-${pessoas}-${status}`, data, horario: '20:00', pessoas, status, telefone: '', ...extra });

test('a faixa de números conta reservas e pessoas do período, sem as canceladas, e compara com o período anterior', () => {
  const range = periodRange('7d', TODAY);
  const bookings = [
    b('2099-03-10', 4),
    b('2099-03-12', 2, STATUS.CHEGOU),
    b('2099-03-13', 6, STATUS.CANCELADA),
    b('2099-03-14', 3, STATUS.NAO_VEIO),
    b('2099-03-05', 2), // período anterior
  ];
  const s = summary(bookings, range, TODAY);
  assert.equal(s.reservas.value, 3);
  assert.equal(s.reservas.previous, 1);
  assert.equal(s.reservas.delta, 2); // +200%
  assert.equal(s.pessoas.value, 9);
  assert.equal(s.pessoas.previous, 2);
});

test('não comparecimento é quem não veio sobre quem tinha de vir: Visitas mais faltas', () => {
  const range = periodRange('7d', TODAY);
  const bookings = [b('2099-03-10', 4), b('2099-03-12', 2, STATUS.CHEGOU), b('2099-03-14', 3, STATUS.NAO_VEIO), b('2099-03-15', 2)];
  // hoje (15) ainda não passou: a confirmada de hoje não é Visita nem falta
  assert.equal(summary(bookings, range, TODAY).naoComparecimento.value, 1 / 3);
});

test('sem nada no período anterior, a variação fica vazia em vez de infinita', () => {
  const s = summary([b('2099-03-10', 4)], periodRange('7d', TODAY), TODAY);
  assert.equal(s.reservas.delta, null);
});

test('pré-reservas esperando são as de hoje em diante, qualquer que seja o período', () => {
  const bookings = [b('2099-03-20', 8, STATUS.PRE_RESERVA), b('2099-03-15', 7, STATUS.PRE_RESERVA), b('2099-03-01', 9, STATUS.PRE_RESERVA)];
  assert.equal(summary(bookings, periodRange('7d', TODAY), TODAY).preEsperando, 2);
});
