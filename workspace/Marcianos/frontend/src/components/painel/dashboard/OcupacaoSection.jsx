import React from 'react';

// Segunda primeiro, domingo no fim: a semana de quem trabalha no salão
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const DAY_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const DAY_LONG = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

/** Ocupação: mapa de calor dia da semana × horário, com os dias e horários mais cheios ao lado. */
export default function OcupacaoSection({ data }) {
  const empty = data.max === 0;
  return (
    <section aria-labelledby="ocupacao-title" className="mt-10">
      <h3 id="ocupacao-title" className="text-[20px] font-semibold text-ardosia-950">
        Ocupação
      </h3>
      <p className="mt-1 text-[15px] text-ardosia-800">Reservas do período por dia da semana e horário. Quanto mais escuro, mais cheio.</p>

      {empty ? (
        <div className="glass-panel mt-4 p-5 text-[15px] text-ardosia-800">Ainda sem reservas neste período para desenhar a ocupação.</div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="glass-panel overflow-x-auto p-3 sm:p-5">
            <div className="hidden sm:block">
              <Heatmap data={data} rows={WEEK.map((d) => ({ key: d, label: DAY_SHORT[d] }))} cols={data.horarios.map((h) => ({ key: h, label: h }))} cell={(d, h) => data.cells[d][h] || 0} rowName={(d) => DAY_LONG[d]} colName={(h) => h} />
            </div>
            <div className="sm:hidden">
              <Heatmap data={data} rows={data.horarios.map((h) => ({ key: h, label: h }))} cols={WEEK.map((d) => ({ key: d, label: DAY_SHORT[d] }))} cell={(h, d) => data.cells[d][h] || 0} rowName={(h) => h} colName={(d) => DAY_LONG[d]} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <TopList title="Dias mais cheios" items={data.topDias.slice(0, 3).map((d) => ({ key: d.weekday, label: DAY_LONG[d.weekday], ...d }))} />
            <TopList title="Horários mais cheios" items={data.topHorarios.slice(0, 3).map((h) => ({ key: h.horario, label: h.horario, ...h }))} />
          </div>
        </div>
      )}
    </section>
  );
}

function Heatmap({ data, rows, cols, cell, rowName, colName }) {
  return (
    <table className="w-full border-separate border-spacing-[3px] text-[12px] sm:border-spacing-1">
      <caption className="sr-only">Reservas por dia da semana e horário</caption>
      <thead>
        <tr>
          <th scope="col" className="w-11 sm:w-12" />
          {cols.map((c) => (
            <th key={c.key} scope="col" className="pb-1 font-semibold tabular-nums text-ardosia-800">
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key}>
            <th scope="row" className="pr-1 text-left font-semibold sm:pr-2 tabular-nums text-ardosia-800">
              {r.label}
            </th>
            {cols.map((c) => {
              const n = cell(r.key, c.key);
              const level = n / data.max;
              return (
                <td
                  key={c.key}
                  title={`${rowName(r.key)}, ${colName(c.key)}: ${n} ${n === 1 ? 'reserva' : 'reservas'}`}
                  className={`h-9 rounded-[10px] sm:min-w-9 text-center font-semibold tabular-nums ${level > 0.55 ? 'text-ardosia-200' : 'text-ardosia-950'}`}
                  style={{ background: n ? `rgb(17 33 45 / ${0.1 + level * 0.85})` : 'rgb(155 168 171 / 0.25)' }}
                >
                  {n || ''}
                  <span className="sr-only">{n ? '' : '0'}</span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TopList({ title, items }) {
  return (
    <div className="glass-panel p-5">
      <p className="text-[15px] font-semibold text-ardosia-950">{title}</p>
      <ol className="mt-3 space-y-2">
        {items.map((it, i) => (
          <li key={it.key} className="flex items-baseline justify-between gap-3">
            <span className="text-[15px] text-ardosia-950">
              <span className="mr-2 font-semibold tabular-nums text-ardosia-800">{i + 1}.</span>
              {it.label}
            </span>
            <span className="text-[13px] tabular-nums text-ardosia-800">
              {it.reservas} {it.reservas === 1 ? 'reserva' : 'reservas'} · {it.pessoas} {it.pessoas === 1 ? 'pessoa' : 'pessoas'}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
