import React from 'react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fromDateKey, dayMonth, weekdayShort } from '../../../services/agenda';
import { formatPct } from './format';

// Os tons da ardósia (index.css), para o SVG do gráfico
const INK = 'var(--color-ardosia-950)';
const PRESSED = 'var(--color-ardosia-800)';
const NIGHT = 'var(--color-ardosia-900)';

/** Próximos 7 dias: uma barra por dia com quanto da capacidade já está reservado. */
export default function NextDaysChart({ days }) {
  const data = days.map((d, i) => {
    const date = fromDateKey(d.dateKey);
    return {
      ...d,
      label: i === 0 ? 'hoje' : weekdayShort(date),
      date: dayMonth(date),
      ocupacao: d.open && d.capacidade ? Math.min(1, d.reservas / d.capacidade) : 0,
      today: i === 0,
    };
  });
  const anyOpen = data.some((d) => d.open);

  return (
    <section aria-labelledby="proximos-title" className="glass-panel mt-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="proximos-title" className="text-[17px] font-semibold text-ardosia-950">
          Próximos 7 dias
        </h3>
        <p className="text-[13px] text-ardosia-800">Mesas já reservadas sobre as vagas de cada dia</p>
      </div>

      {!anyOpen ? (
        <p className="mt-4 text-[15px] text-ardosia-800">O restaurante não abre nos próximos 7 dias.</p>
      ) : (
        <>
          <div className="mt-4 h-[220px]" aria-hidden>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 24, right: 4, bottom: 0, left: 4 }} barCategoryGap="22%">
                <XAxis dataKey="label" axisLine={false} tickLine={false} interval={0} tick={<DayTick data={data} />} height={42} />
                <YAxis hide domain={[0, 1]} />
                <Tooltip cursor={{ fill: 'rgb(255 255 255 / 0.25)', radius: 12 }} content={<DayTooltip />} />
                <Bar dataKey="ocupacao" radius={[10, 10, 10, 10]} background={{ fill: 'rgb(155 168 171 / 0.35)', radius: 10 }} label={<BarLabel data={data} />} isAnimationActive animationDuration={500}>
                  {data.map((d) => (
                    <Cell key={d.dateKey} fill={d.today ? NIGHT : PRESSED} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* Para leitores de tela, os mesmos números em lista */}
          <ul className="sr-only">
            {data.map((d) => (
              <li key={d.dateKey}>
                {d.label} {d.date}: {d.open ? `${d.reservas} de ${d.capacidade} mesas reservadas, ${d.pessoas} pessoas` : 'fechado'}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function DayTick({ x, y, payload, index, data }) {
  const d = data[index];
  return (
    <g transform={`translate(${x},${y})`}>
      <text dy={14} textAnchor="middle" fill={d.today ? INK : PRESSED} fontSize={13} fontWeight={d.today ? 600 : 500} fontFamily="inherit">
        {payload.value}
      </text>
      <text dy={31} textAnchor="middle" fill={PRESSED} fontSize={12} fontFamily="inherit">
        {d.open ? d.date : 'fechado'}
      </text>
    </g>
  );
}

function BarLabel({ x, y, width, index, data }) {
  const d = data[index];
  if (!d.open) return null;
  return (
    <text x={x + width / 2} y={y - 8} textAnchor="middle" fill={INK} fontSize={13} fontWeight={600} fontFamily="inherit" style={{ fontVariantNumeric: 'tabular-nums' }}>
      {d.reservas}
    </text>
  );
}

function DayTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-panel px-3 py-2 text-[13px] text-ardosia-950">
      <p className="font-semibold">
        {d.label === 'hoje' ? 'Hoje' : d.label}, {d.date}
      </p>
      {d.open ? (
        <p className="mt-0.5 text-ardosia-800">
          {d.reservas} de {d.capacidade} mesas ({formatPct(d.ocupacao)}) · {d.pessoas} {d.pessoas === 1 ? 'pessoa' : 'pessoas'}
        </p>
      ) : (
        <p className="mt-0.5 text-ardosia-800">Fechado</p>
      )}
    </div>
  );
}
