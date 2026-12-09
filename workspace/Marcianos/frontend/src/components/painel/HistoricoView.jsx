import React from 'react';
import { CalendarCheck, CircleSlash, PartyPopper, Settings, UserCheck, UserX, Hourglass } from 'lucide-react';
import { STATUS } from '../../services/agenda';

const KIND = {
  // Status nos tons do painel: verde confirmada, amarelo pré-reserva, vermelho cancelada e não veio.
  // Reserva nova, chegada e configurações seguem na ardósia.
  create: { icon: PartyPopper, tone: 'bg-ardosia-800 text-ardosia-200 shadow-[var(--neu-press)]' },
  config: { icon: Settings, tone: 'text-ardosia-800 shadow-[var(--neu-sink)]' },
  [STATUS.CONFIRMADA]: { icon: CalendarCheck, tone: 'bg-tone-verde text-ardosia-200 shadow-[var(--neu-press)]' },
  [STATUS.PRE_RESERVA]: { icon: Hourglass, tone: 'bg-tone-amarelo text-ardosia-950 shadow-[var(--neu-press)]' },
  [STATUS.CHEGOU]: { icon: UserCheck, tone: 'bg-ardosia-950 text-ardosia-200' },
  [STATUS.NAO_VEIO]: { icon: UserX, tone: 'bg-tone-vermelho text-ardosia-200 shadow-[var(--neu-press)]' },
  [STATUS.CANCELADA]: { icon: CircleSlash, tone: 'bg-tone-vermelho text-ardosia-200 shadow-[var(--neu-press)]' },
  cancel: { icon: CircleSlash, tone: 'bg-tone-vermelho text-ardosia-200 shadow-[var(--neu-press)]' },
};

const dayLabel = (iso) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);
  if (d.toDateString() === today.toDateString()) return 'Hoje';
  if (d.toDateString() === yesterday.toDateString()) return 'Ontem';
  return d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
};

/** O que aconteceu, do mais recente para o mais antigo. Fica guardado neste aparelho. */
export default function HistoricoView({ logs }) {
  const groups = [];
  logs.forEach((log) => {
    const label = dayLabel(log.timestamp);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(log);
    else groups.push({ label, items: [log] });
  });

  return (
    <section aria-labelledby="historico-title" className="space-y-5">
      <div>
        <h2 id="historico-title" className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ardosia-950 sm:text-[30px]">
          Histórico
        </h2>
        <p className="mt-1 text-[15px] text-ardosia-800">Reservas novas e cada mudança de status ou configuração feita neste aparelho.</p>
      </div>

      {groups.length === 0 ? (
        <div className="panel-well px-6 py-10 text-center">
          <p className="text-[17px] font-semibold text-ardosia-950">Nada por aqui ainda.</p>
          <p className="mt-1 text-[15px] text-ardosia-800">Quando chegar uma reserva ou você mudar um status, aparece aqui.</p>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.label} aria-label={group.label}>
            <h3 className="mb-3 text-[15px] font-semibold capitalize text-ardosia-800">{group.label}</h3>
            <ul className="neu-card panel-rows py-1">
              {group.items.map((log) => {
                const kind = KIND[log.actionType] || KIND.config;
                const Icon = kind.icon;
                return (
                  <li key={log.id} className="flex items-start gap-3 px-5 py-3">
                    <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${kind.tone}`} aria-hidden>
                      <Icon className="size-4" />
                    </span>
                    <p className="min-w-0 flex-1 text-[15px] leading-snug text-ardosia-950">{log.details}</p>
                    <time dateTime={log.timestamp} className="shrink-0 text-[13px] text-ardosia-800">
                      {new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </time>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}
    </section>
  );
}
