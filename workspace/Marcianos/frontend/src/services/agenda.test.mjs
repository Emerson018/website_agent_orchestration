// Regras de capacidade da agenda. Rode com: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STATUS,
  buildIcs,
  getReservationsTaken,
  getSlotAvailability,
  googleCalendarUrl,
  outlookCalendarUrl,
} from './agenda.js';

const DAY = '2099-01-10';
const TIME = '20:00';
const config = { vagas_padrao: 5, limites_customizados: {} };
const now = new Date('2099-01-01T12:00:00');
const booking = (pessoas, status = STATUS.CONFIRMADA) => ({ data: DAY, horario: TIME, pessoas, status });
const availability = (bookings, guests) =>
  getSlotAvailability({ config, bookings, dateKey: DAY, time: TIME, guests, now });

test('a capacidade conta reservas, não pessoas', () => {
  assert.equal(getReservationsTaken([booking(4), booking(5)], DAY, TIME), 2);
});

test('reserva cancelada ou de quem não veio não ocupa vaga', () => {
  const bookings = [booking(3), booking(4, STATUS.CANCELADA), booking(2, STATUS.NAO_VEIO)];
  assert.equal(getReservationsTaken(bookings, DAY, TIME), 1);
});

test('um grupo de 5 num horário vazio está livre', () => {
  assert.deepEqual(availability([], 5), { state: 'livre', remaining: 5, limit: 5 });
});

test('o tamanho do grupo não muda a disponibilidade', () => {
  const bookings = [booking(4), booking(5)];
  assert.equal(availability(bookings, 1).state, availability(bookings, 5).state);
  assert.equal(availability(bookings, 5).remaining, 3);
});

test('última vaga aparece como últimos lugares', () => {
  const bookings = [booking(2), booking(2), booking(2), booking(2)];
  assert.equal(availability(bookings, 5).state, 'poucos');
});

test('com todas as vagas reservadas o horário esgota', () => {
  const bookings = Array.from({ length: 5 }, () => booking(1));
  assert.equal(availability(bookings, 2).state, 'cheio');
});

test('grupo grande segue podendo pedir pré-reserva com vaga livre', () => {
  assert.equal(availability([booking(4)], 8).state, 'livre');
});

// Salvar a reserva na agenda do cliente
const evento = {
  title: 'Reserva no Marcianos (2 pessoas)',
  dateKey: '2099-01-10',
  time: '20:30',
  location: 'Rua das Estrelas, 42',
  description: 'Reserva confirmada em nome de Ana.',
};

test('o link do Google Agenda leva data, horário de 2 horas, local e descrição', () => {
  const url = new URL(googleCalendarUrl(evento));
  assert.equal(url.origin + url.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(url.searchParams.get('action'), 'TEMPLATE');
  assert.equal(url.searchParams.get('text'), evento.title);
  assert.equal(url.searchParams.get('dates'), '20990110T203000/20990110T223000');
  assert.equal(url.searchParams.get('location'), evento.location);
  assert.equal(url.searchParams.get('details'), evento.description);
});

test('o link do Outlook leva início e fim no horário local', () => {
  const url = new URL(outlookCalendarUrl(evento));
  assert.equal(url.searchParams.get('subject'), evento.title);
  assert.equal(url.searchParams.get('startdt'), '2099-01-10T20:30:00');
  assert.equal(url.searchParams.get('enddt'), '2099-01-10T22:30:00');
  assert.equal(url.searchParams.get('location'), evento.location);
});

test('a reserva perto da meia-noite termina no dia seguinte', () => {
  const url = new URL(googleCalendarUrl({ ...evento, time: '23:00' }));
  assert.equal(url.searchParams.get('dates'), '20990110T230000/20990111T010000');
});

test('o arquivo .ics escapa vírgulas e ponto e vírgula do endereço', () => {
  const ics = buildIcs({ ...evento, location: 'Rua A, 10; fundos' });
  assert.match(ics, /DTSTART:20990110T203000\r\n/);
  assert.ok(ics.includes('LOCATION:Rua A\\, 10\\; fundos\r\n'));
});
