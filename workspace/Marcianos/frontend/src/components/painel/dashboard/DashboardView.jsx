import React, { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { guestSections, nextDays, occupancy, periodRange, smallStats, summary, visitsToBookings } from '../../../services/dashboard';
import OcupacaoSection from './OcupacaoSection';
import NextDaysChart from './NextDaysChart';
import ClientesSection from './ClientesSection';
import { PERIODS, formatDelta, formatNum, formatPct } from './format';

/** Dashboard do dono: quem reserva e como o salão se enche, no vidro de ardósia. */
export default function DashboardView({ bookings, config, onGuest }) {
  const [preset, setPreset] = useState('30d');
  const period = PERIODS.find((p) => p.id === preset);
  const range = useMemo(() => periodRange(preset, new Date()), [preset]);
  const band = useMemo(() => summary(bookings, range, new Date()), [bookings, range]);
  const proximos = useMemo(() => nextDays(bookings, config, new Date()), [bookings, config]);
  const conversao = useMemo(() => visitsToBookings(config?.acessos_pagina_diarios, bookings, range), [config, bookings, range]);
  const ocupacao = useMemo(() => occupancy(bookings, range), [bookings, range]);
  const pequenos = useMemo(() => smallStats(bookings, range), [bookings, range]);
  const clientes = useMemo(() => guestSections(bookings, range, new Date()), [bookings, range]);

  return (
    <section aria-labelledby="dashboard-title" className="glass-root pb-6">
      <div className="glass-backdrop" aria-hidden>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="dashboard-title" className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ardosia-950 sm:text-[30px]">
            Dashboard
          </h2>
          <p className="mt-1 text-[15px] text-ardosia-800">Quem reserva no {config?.app_name || 'restaurante'} e como o salão se enche.</p>
        </div>
        <div role="radiogroup" aria-label="Período" className="glass-track inline-flex gap-1">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={preset === p.id} onClick={() => setPreset(p.id)} className="panel-btn min-h-9 px-3 text-[13px] sm:px-4">
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Figure i={0} label="Reservas" value={band.reservas.value} delta={band.reservas.delta} previous={period} />
        <Figure i={1} label="Pessoas" value={band.pessoas.value} delta={band.pessoas.delta} previous={period} />
        <Figure
          i={2}
          label="Não comparecimento"
          value={formatPct(band.naoComparecimento.value)}
          delta={band.naoComparecimento.delta}
          previous={period}
          tone="vermelho"
          lowerIsBetter
          empty={band.naoComparecimento.value === null ? 'Sem visitas no período' : null}
        />
        <Figure i={3} label="Pré-reservas esperando" value={band.preEsperando} tone="amarelo" note={band.preEsperando ? 'para você confirmar' : 'nenhuma para confirmar'} />
      </div>

      <NextDaysChart days={proximos} />

      <ClientesSection sections={clientes} appName={config?.app_name || 'Marcianos'} onGuest={onGuest} extra={<Conversao data={conversao} />} />

      <OcupacaoSection data={ocupacao} />

      <section aria-labelledby="pequenos-title" className="mt-10">
        <h3 id="pequenos-title" className="text-[20px] font-semibold text-ardosia-950">
          Mais números do período
        </h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <Small label="Tamanho médio do grupo" value={pequenos.grupoMedio === null ? null : `${formatNum(pequenos.grupoMedio)} pessoas`} hint="Sem contar as canceladas" />
          <Small
            label="Antecedência média"
            value={pequenos.antecedenciaMedia === null ? null : pequenos.antecedenciaMedia < 0.5 ? 'no mesmo dia' : `${formatNum(pequenos.antecedenciaMedia)} ${Math.round(pequenos.antecedenciaMedia) === 1 ? 'dia' : 'dias'}`}
            hint="Entre fazer a reserva e o dia dela"
          />
          <Small label="Cancelamentos" value={pequenos.cancelamento === null ? null : formatPct(pequenos.cancelamento)} hint="Das reservas do período" />
        </dl>
      </section>
    </section>
  );
}

const TONE_TEXT = { vermelho: 'text-tone-vermelho', amarelo: 'text-tone-amarelo-ink' };

/** Um número da faixa: rótulo, valor grande e a variação em relação ao período anterior. */
function Figure({ i, label, value, delta, previous, tone, lowerIsBetter = false, note, empty }) {
  const text = formatDelta(delta);
  const better = delta === null || delta === undefined || Math.abs(delta) < 0.005 ? null : (delta < 0) === lowerIsBetter;
  const Icon = text === 'igual' ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <div className="glass-panel mo-rise flex min-h-[148px] flex-col p-4 sm:p-5" style={{ '--i': i }}>
      <p className="text-[14px] font-medium text-ardosia-800">{label}</p>
      <p key={String(value)} className={`mo-swap mt-2 text-[34px] font-semibold leading-none tracking-[-0.02em] tabular-nums sm:text-[40px] ${tone ? TONE_TEXT[tone] : 'text-ardosia-950'}`}>
        {value}
      </p>
      <p className="mt-auto pt-3 text-[13px] leading-snug text-ardosia-800">
        {empty ? (
          empty
        ) : note ? (
          note
        ) : text ? (
          <span className="inline-flex flex-wrap items-center gap-x-1">
            <span className={`inline-flex items-center gap-0.5 font-semibold ${better === null ? 'text-ardosia-950' : better ? 'text-tone-verde' : 'text-tone-vermelho'}`}>
              <Icon className="size-3.5" aria-hidden />
              {text}
            </span>
            <span>{text === 'igual' ? previous.aos : `em relação ${previous.aos}`}</span>
          </span>
        ) : (
          `Sem reservas ${previous.nos} para comparar`
        )}
      </p>
    </div>
  );
}

/** Visitas à página de reservas que viraram reserva. Só aparece com dias suficientes contados. */
function Conversao({ data }) {
  return (
    <div className="glass-panel p-5">
      <p className="text-[15px] font-semibold text-ardosia-950">Visitas que viram reserva</p>
      <p className="mt-1 text-[13px] text-ardosia-800">Quem abriu a página de reservas no período e quantas reservas foram feitas nele.</p>
      {data ? (
        <>
          <p className="mt-4 text-[32px] font-semibold leading-none tabular-nums text-ardosia-950">{formatPct(data.taxa)}</p>
          <p className="mt-2 text-[13px] text-ardosia-800">
            {data.reservas} {data.reservas === 1 ? 'reserva' : 'reservas'} de {data.visitas} {data.visitas === 1 ? 'visita' : 'visitas'}
          </p>
        </>
      ) : (
        <p className="mt-4 text-[15px] text-ardosia-800">A contagem por dia começou agora. O número aparece quando houver 7 dias contados no período.</p>
      )}
    </div>
  );
}

function Small({ label, value, hint }) {
  return (
    <div className="glass-panel p-5">
      <dt className="text-[14px] font-medium text-ardosia-800">{label}</dt>
      <dd className="mt-2 text-[26px] font-semibold leading-tight tabular-nums text-ardosia-950">{value ?? '—'}</dd>
      <dd className="mt-1 text-[13px] text-ardosia-800">{value === null ? 'Sem reservas no período' : hint}</dd>
    </div>
  );
}
