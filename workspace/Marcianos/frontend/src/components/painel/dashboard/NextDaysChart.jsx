import React, { useState } from 'react';
import { fromDateKey, dayMonth, weekdayShort } from '../../../services/agenda';
import { formatPct } from './format';

const W = 32; // largura da barra no desenho
const H = 150; // altura da área das barras

/** Próximos 7 dias: uma barra por dia com quanto da capacidade já está reservado. Desenhado à mão em SVG, sem biblioteca. */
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
  // Dia em foco (mouse, teclado ou toque): ganha o cartão com os detalhes e os outros recuam
  const [active, setActive] = useState(null);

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
        <ul className="mt-5 grid grid-cols-7 gap-1 sm:gap-3" onMouseLeave={() => setActive(null)}>
          {data.map((d, i) => {
            const fill = d.ocupacao ? Math.max(8, d.ocupacao * H) : 0; // um traço visível quando há pouca reserva
            const detail = d.open ? `${d.reservas} de ${d.capacidade} mesas (${formatPct(d.ocupacao)}), ${d.pessoas} ${d.pessoas === 1 ? 'pessoa' : 'pessoas'}` : 'fechado';
            return (
              <li
                key={d.dateKey}
                tabIndex={0}
                aria-label={`${d.label === 'hoje' ? 'Hoje' : d.label}, ${d.date}: ${detail}`}
                data-active={active === i ? '' : undefined}
                data-dimmed={active !== null && active !== i ? '' : undefined}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive((cur) => (cur === i ? null : i))}
                className="chart-day relative flex cursor-default flex-col items-center rounded-[16px] outline-none"
              >
                {active === i && (
                  <div
                    role="presentation"
                    className={`chart-tip pointer-events-none absolute bottom-[calc(100%+6px)] z-10 w-max max-w-[180px] px-3 py-2 text-left text-[13px] text-ardosia-950 ${i === 0 ? 'left-0' : i === data.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}
                  >
                    <p className="font-semibold">
                      {d.label === 'hoje' ? 'Hoje' : d.label}, {d.date}
                    </p>
                    {d.open ? (
                      <>
                        <p className="mt-0.5 tabular-nums text-ardosia-800">
                          {d.reservas} de {d.capacidade} mesas · {formatPct(d.ocupacao)}
                        </p>
                        <p className="tabular-nums text-ardosia-800">
                          {d.pessoas} {d.pessoas === 1 ? 'pessoa' : 'pessoas'}
                        </p>
                      </>
                    ) : (
                      <p className="mt-0.5 text-ardosia-800">Fechado</p>
                    )}
                  </div>
                )}
                <span className="h-5 text-[13px] font-semibold tabular-nums text-ardosia-950">{d.open ? d.reservas : ''}</span>
                <svg viewBox={`0 0 ${W} ${H}`} className="chart-bar mt-1 h-[150px] w-full max-w-[56px] overflow-hidden rounded-[12px]" preserveAspectRatio="none" aria-hidden>
                  <rect x="0" y="0" width={W} height={H} className="fill-ardosia-400/35" />
                  {fill > 0 && <rect x="0" y={H - fill} width={W} height={fill} className={d.today ? 'fill-ardosia-900' : 'fill-ardosia-800'} />}
                </svg>
                <span className={`mt-2 text-[13px] ${d.today ? 'font-semibold text-ardosia-950' : 'font-medium text-ardosia-800'}`}>{d.label}</span>
                <span className="text-[12px] tabular-nums text-ardosia-800">{d.open ? d.date : 'fechado'}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
