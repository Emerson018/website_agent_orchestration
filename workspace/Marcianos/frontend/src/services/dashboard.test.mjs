// Números do Dashboard do dono. Rode com: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { STATUS } from './agenda.js';
import { addDailyVisit, occupancy, smallStats, guestKey, guestProfile, guestSections, nextDays, periodRange, summary, visitsToBookings } from './dashboard.js';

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

test('o Cliente da Reserva é reconhecido pelo WhatsApp, com ou sem máscara e DDI', () => {
  assert.equal(guestKey('(51) 99876-1234'), guestKey('+55 51 99876-1234'));
  assert.equal(guestKey(''), null);
});

test('a ficha soma Visitas, faltas e cancelamentos da pessoa e usa o nome mais recente', () => {
  const tel = '(51) 99876-1234';
  const bookings = [
    b('2099-01-10', 2, STATUS.CHEGOU, { telefone: tel, nome: 'Carlos' }),
    b('2099-02-10', 4, C, { telefone: '51998761234', nome: 'Carlos Silva' }),
    b('2099-03-01', 3, STATUS.NAO_VEIO, { telefone: tel, nome: 'Carlos Silva' }),
    b('2099-03-05', 2, STATUS.CANCELADA, { telefone: tel, nome: 'Carlos Silva' }),
    b('2099-03-20', 2, C, { telefone: tel, nome: 'Carlos S.' }), // futura: não é Visita
    b('2099-02-10', 2, C, { telefone: '(51) 91111-2222', nome: 'Outra pessoa' }),
  ];
  const p = guestProfile(bookings, tel, TODAY);
  assert.equal(p.nome, 'Carlos S.');
  assert.equal(p.visitas, 2);
  assert.equal(p.faltas, 1);
  assert.equal(p.cancelamentos, 1);
  assert.equal(p.mediaPessoas, 3); // média das Visitas: (2 + 4) / 2
  assert.equal(p.primeiraVisita, '2099-01-10');
  assert.equal(p.ultimaVisita, '2099-02-10');
  assert.deepEqual(p.reservas.map((r) => r.data), ['2099-03-20', '2099-03-05', '2099-03-01', '2099-02-10', '2099-01-10']);
});

const visitsOf = (tel, nome, datas, status = STATUS.CHEGOU) => datas.map((d) => b(d, 2, status, { telefone: tel, nome }));

test('frequentes são quem tem 2 Visitas ou mais, de quem vem mais para quem vem menos', () => {
  const bookings = [
    ...visitsOf('51911110001', 'Ana', ['2099-03-01', '2099-03-08', '2099-03-10']),
    ...visitsOf('51911110002', 'Bia', ['2099-03-02', '2099-03-09']),
    ...visitsOf('51911110003', 'Caio', ['2099-03-03']),
  ];
  const s = guestSections(bookings, periodRange('30d', TODAY), TODAY);
  assert.deepEqual(s.frequentes.map((g) => g.nome), ['Ana', 'Bia']);
});

test('sumidos vieram 2 vezes ou mais e não voltam há mais de 60 dias', () => {
  const bookings = [
    ...visitsOf('51911110001', 'Ana', ['2098-11-01', '2098-12-01']), // última há 104 dias
    ...visitsOf('51911110002', 'Bia', ['2098-12-01', '2099-02-01']), // última há 42 dias
    ...visitsOf('51911110003', 'Caio', ['2098-10-01']), // só 1 Visita
  ];
  const s = guestSections(bookings, periodRange('30d', TODAY), TODAY);
  assert.deepEqual(s.sumidos.map((g) => g.nome), ['Ana']);
});

test('quem falta tem 2 ou mais "Não veio"', () => {
  const bookings = [...visitsOf('51911110001', 'Ana', ['2099-01-01', '2099-02-01'], STATUS.NAO_VEIO), ...visitsOf('51911110002', 'Bia', ['2099-01-01'], STATUS.NAO_VEIO)];
  assert.deepEqual(guestSections(bookings, periodRange('30d', TODAY), TODAY).faltosos.map((g) => g.nome), ['Ana']);
});

test('no período, novos fizeram a primeira Visita nele e os que voltaram já tinham vindo antes', () => {
  const bookings = [
    ...visitsOf('51911110001', 'Ana', ['2099-01-05', '2099-03-10']), // voltou
    ...visitsOf('51911110002', 'Bia', ['2099-03-02', '2099-03-12']), // nova (duas vezes no período)
    ...visitsOf('51911110003', 'Caio', ['2099-01-01']), // não veio no período
  ];
  const s = guestSections(bookings, periodRange('30d', TODAY), TODAY);
  assert.equal(s.novos, 1);
  assert.equal(s.recorrentes, 1);
});

test('os próximos 7 dias começam hoje e mostram reservas sobre a capacidade de cada dia aberto', () => {
  // 15/03/2099 é domingo; o restaurante abre de terça a domingo, 2 horários de 5 vagas
  const config = { dias_funcionamento: [2, 3, 4, 5, 6, 0], horarios_disponiveis: ['19:00', '20:00'], vagas_padrao: 5, limites_customizados: { '2099-03-17': { '20:00': 0 } } };
  const bookings = [b('2099-03-15', 2), b('2099-03-15', 4, STATUS.CANCELADA), b('2099-03-17', 6, STATUS.PRE_RESERVA), b('2099-03-22', 2)];
  const days = nextDays(bookings, config, TODAY);
  assert.equal(days.length, 7);
  assert.deepEqual(days[0], { dateKey: '2099-03-15', open: true, reservas: 1, pessoas: 2, capacidade: 10 });
  assert.equal(days[1].open, false); // segunda
  assert.equal(days[2].capacidade, 5); // 20:00 fechado por exceção
  assert.equal(days[2].reservas, 1); // pré-reserva ocupa lugar
  assert.equal(days[6].dateKey, '2099-03-21');
});

test('cada visita à página soma 1 no dia, e o registro guarda só os últimos 400 dias', () => {
  const counts = addDailyVisit(addDailyVisit({ '2097-01-01': 9, '2099-03-14': 2 }, '2099-03-15'), '2099-03-15');
  assert.deepEqual(counts, { '2099-03-14': 2, '2099-03-15': 2 });
});

test('visitas → reservas compara as visitas do período com as reservas feitas nele', () => {
  const range = periodRange('7d', TODAY);
  const visits = { '2099-03-09': 10, '2099-03-10': 10, '2099-03-11': 10, '2099-03-12': 10, '2099-03-13': 10, '2099-03-14': 10, '2099-03-15': 20, '2099-03-01': 99 };
  const bookings = [
    b('2099-03-20', 2, C, { criadoEm: '2099-03-12T20:00:00' }),
    b('2099-03-21', 2, STATUS.CANCELADA, { criadoEm: '2099-03-13T20:00:00' }), // foi feita no período, conta
    b('2099-03-12', 2, C, { criadoEm: '2099-03-01T20:00:00' }), // feita antes do período
  ];
  assert.deepEqual(visitsToBookings(visits, bookings, range), { dias: 7, visitas: 80, reservas: 2, taxa: 2 / 80 });
});

test('com menos de 7 dias contados no período, visitas → reservas não aparece', () => {
  assert.equal(visitsToBookings({ '2099-03-15': 5 }, [], periodRange('7d', TODAY)), null);
});

test('a ocupação cruza dia da semana × horário com as mesas do período, e aponta os mais cheios', () => {
  const range = periodRange('30d', TODAY);
  const bookings = [
    b('2099-03-13', 2, C, { horario: '20:00' }), // sexta
    b('2099-03-06', 4, STATUS.CHEGOU, { horario: '20:00' }), // sexta
    b('2099-03-14', 2, C, { horario: '19:00' }), // sábado
    b('2099-03-14', 2, STATUS.CANCELADA, { horario: '19:00' }), // cancelada não ocupa
    b('2099-01-01', 2, C, { horario: '19:00' }), // fora do período
  ];
  const o = occupancy(bookings, range);
  assert.deepEqual(o.horarios, ['19:00', '20:00']);
  assert.equal(o.cells[5]['20:00'], 2);
  assert.equal(o.cells[6]['19:00'], 1);
  assert.equal(o.max, 2);
  assert.deepEqual(o.topDias[0], { weekday: 5, reservas: 2, pessoas: 6 });
  assert.deepEqual(o.topHorarios[0], { horario: '20:00', reservas: 2, pessoas: 6 });
});

test('números pequenos: grupo médio, antecedência média e taxa de cancelamento do período', () => {
  const range = periodRange('30d', TODAY);
  const bookings = [
    b('2099-03-10', 2, C, { criadoEm: '2099-03-08T20:00:00' }), // 2 dias antes
    b('2099-03-12', 6, STATUS.CHEGOU, { criadoEm: '2099-03-06T10:00:00' }), // 6 dias antes
    b('2099-03-13', 4, STATUS.CANCELADA, { criadoEm: '2099-03-12T10:00:00' }),
    b('2099-01-10', 9, C), // fora do período
  ];
  assert.deepEqual(smallStats(bookings, range), { grupoMedio: 4, antecedenciaMedia: 4, cancelamento: 1 / 3 });
});

test('sem reservas no período, os números pequenos ficam vazios', () => {
  assert.deepEqual(smallStats([], periodRange('7d', TODAY)), { grupoMedio: null, antecedenciaMedia: null, cancelamento: null });
});

test('dias sem visita depois que a contagem começou contam como dias contados (zero visitas)', () => {
  const counts = { '2099-03-09': 4, '2099-03-12': 6, '2099-03-15': 2 }; // contagem começou em 09/03
  assert.deepEqual(visitsToBookings(counts, [], periodRange('7d', TODAY)), { dias: 7, visitas: 12, reservas: 0, taxa: 0 });
});
