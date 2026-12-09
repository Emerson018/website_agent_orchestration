import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  STATUS,
  fromDateKey,
  getPeopleBooked,
  getReservationsTaken,
  getSlotLimit,
  longDateLabel,
  vagasLabel,
  ocupaLugar,
  pessoasLabel,
  sortTimes,
  toDateKey,
} from '../../services/agenda';
import ReservaRow from './ReservaRow';

const FILTERS = [
  { id: 'ativas', label: 'Ativas', match: (s) => s === STATUS.CONFIRMADA || s === STATUS.PRE_RESERVA || s === STATUS.CHEGOU },
  { id: 'pre', label: 'Pré-reservas', match: (s) => s === STATUS.PRE_RESERVA },
  { id: 'encerradas', label: 'Canceladas e não vieram', match: (s) => s === STATUS.CANCELADA || s === STATUS.NAO_VEIO },
  { id: 'todas', label: 'Todas', match: () => true },
];

/** A noite de serviço: quem vem, em que horário, e o que falta fazer. */
export default function HojeView({ bookings, config, onStatus, onOpen }) {
  const todayKey = toDateKey(new Date());
  const [day, setDay] = useState(todayKey);
  const [filter, setFilter] = useState('ativas');

  const ofDay = useMemo(() => bookings.filter((b) => b.data === day), [bookings, day]);
  const active = ofDay.filter((b) => ocupaLugar(b.status));
  const people = active.reduce((sum, b) => sum + b.pessoas, 0);
  const pending = ofDay.filter((b) => b.status === STATUS.PRE_RESERVA).length;
  const arrived = ofDay.filter((b) => b.status === STATUS.CHEGOU).reduce((s, b) => s + b.pessoas, 0);

  const isOpen = (config.dias_funcionamento || []).includes(fromDateKey(day).getDay());
  // Vagas livres somadas por horário: um horário lotado acima do limite não "come" vagas de outro
  const slotTimes = isOpen ? sortTimes(config.horarios_disponiveis || []) : [];
  const freeSeats = slotTimes.reduce((sum, t) => sum + Math.max(0, getSlotLimit(config, day, t) - getReservationsTaken(bookings, day, t)), 0);

  const matcher = FILTERS.find((f) => f.id === filter).match;
  const visible = ofDay.filter((b) => matcher(b.status));
  const groups = sortTimes(visible.map((b) => b.horario)).map((time) => ({
    time,
    items: visible.filter((b) => b.horario === time),
  }));

  const shiftDay = (delta) => {
    const d = fromDateKey(day);
    d.setDate(d.getDate() + delta);
    setDay(toDateKey(d));
  };

  return (
    <section aria-labelledby="hoje-title" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" className="panel-btn size-10 px-0" onClick={() => shiftDay(-1)} aria-label="Dia anterior">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <h2 id="hoje-title" className="min-w-0 text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ardosia-950 sm:text-[30px]">
            {day === todayKey ? 'Hoje, ' : ''}
            {longDateLabel(day).replace(/^./, (c) => (day === todayKey ? c.toLowerCase() : c))}
          </h2>
          <button type="button" className="panel-btn size-10 px-0" onClick={() => shiftDay(1)} aria-label="Próximo dia">
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
        {day !== todayKey && (
          <button type="button" className="panel-btn panel-btn-soft" onClick={() => setDay(todayKey)}>
            Voltar para hoje
          </button>
        )}
      </div>

      {/* Resumo da noite numa linha, não um painel de métricas */}
      <p className="neu-card px-5 py-4 text-[16px] leading-relaxed text-ardosia-950 sm:px-6" aria-live="polite">
        {!isOpen && ofDay.length === 0 ? (
          'Fechado neste dia.'
        ) : (
          <>
            {!isOpen && <strong className="block font-semibold">Fechado para novas reservas</strong>}
            {/* Cada item leva o próprio separador e não quebra no meio: nunca sobra um "·" no fim da linha */}
            <span className="whitespace-nowrap">
              <strong className="font-semibold">{pessoasLabel(people)}</strong> em {active.length} {active.length === 1 ? 'reserva' : 'reservas'}
            </span>
            {arrived > 0 && <>{' '}<span className="whitespace-nowrap">· {arrived} já chegaram</span></>}
            {isOpen && slotTimes.length > 0 && <>{' '}<span className="whitespace-nowrap">· {vagasLabel(freeSeats)} livres</span></>}
            {pending > 0 && (
              <>
                {' '}
                <span className="whitespace-nowrap">
                · <button type="button" className="font-bold text-ardosia-950 underline decoration-2 underline-offset-4" onClick={() => setFilter('pre')}>
                  {pending} {pending === 1 ? 'pré-reserva para confirmar' : 'pré-reservas para confirmar'}
                </button>
                </span>
              </>
            )}
          </>
        )}
      </p>

      <div role="group" aria-label="Filtrar reservas" className="scroll-row -mx-3 flex gap-3 overflow-x-auto px-3 pb-3 pt-1">
        {FILTERS.map((f) => {
          const count = ofDay.filter((b) => f.match(b.status)).length;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              data-tone={f.id}
              className="panel-btn panel-filter shrink-0"
            >
              {f.label}
              <span className="panel-filter-count">{count}</span>
            </button>
          );
        })}
      </div>

      {groups.length === 0 ? (
        <div className="panel-well px-6 py-10 text-center">
          <p className="text-[17px] font-semibold text-ardosia-950">
            {ofDay.length === 0 ? 'Nenhuma reserva para este dia.' : 'Nenhuma reserva com esse filtro.'}
          </p>
          <p className="mt-1 text-[15px] text-ardosia-800">
            {ofDay.length === 0 ? 'As reservas feitas pela página aparecem aqui na hora.' : 'Escolha outro filtro para ver as demais.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map(({ time, items }) => {
            const limit = getSlotLimit(config, day, time);
            const taken = getReservationsTaken(bookings, day, time);
            const peopleInSlot = getPeopleBooked(bookings, day, time);
            return (
              <section key={time} aria-labelledby={`slot-${time}`} className="neu-card">
                <header className="flex items-baseline justify-between gap-3 px-5 pb-2 pt-4">
                  <h3 id={`slot-${time}`} className="text-[20px] font-semibold leading-none text-ardosia-950">
                    {time}
                  </h3>
                  <p className={`text-[14px] ${taken > limit ? 'font-bold text-ardosia-950' : 'text-ardosia-800'}`}>
                    {taken} de {vagasLabel(limit)}
                    {taken > limit ? ' (acima do limite)' : ''}
                    <span className="text-ardosia-800"> · {pessoasLabel(peopleInSlot)}</span>
                  </p>
                </header>
                <ul className="panel-rows pb-1">
                  {items.map((b) => (
                    <ReservaRow key={b.id} booking={b} onStatus={onStatus} onOpen={onOpen} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
