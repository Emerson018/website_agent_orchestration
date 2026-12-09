import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { SUMIDO_DIAS } from '../../../services/dashboard';
import { shortDateLabel, whatsappLink } from '../../../services/agenda';
import { formatNum, formatPct } from './format';

/** Seção Clientes: quem vem sempre, quem sumiu (para chamar de volta), novos × que voltaram e quem falta. */
export default function ClientesSection({ sections, appName, onGuest, extra = null }) {
  const [todosFaltosos, setTodosFaltosos] = useState(false);
  const totalPeriodo = sections.novos + sections.recorrentes;
  return (
    <section aria-labelledby="clientes-title" className="mt-10">
      <h3 id="clientes-title" className="text-[20px] font-semibold text-ardosia-950">
        Clientes
      </h3>
      <p className="mt-1 text-[15px] text-ardosia-800">Reconhecidos pelo WhatsApp. Visita é a reserva que veio: chegou, ou ficou confirmada e a data passou.</p>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <GuestList
          title="Mais frequentes"
          hint="Quem tem 2 visitas ou mais, de quem vem mais para quem vem menos."
          empty="Ninguém voltou uma segunda vez ainda."
          guests={sections.frequentes}
          onGuest={onGuest}
          message={(g) => `Olá, ${g.nome?.split(' ')[0] || ''}! Aqui é do ${appName}.`}
        />
        <GuestList
          title="Sumidos"
          hint={`Vieram 2 vezes ou mais e não voltam há mais de ${SUMIDO_DIAS} dias. Uma mensagem pode trazer de volta.`}
          empty="Ninguém sumiu: quem costuma vir continua vindo."
          guests={sections.sumidos}
          onGuest={onGuest}
          message={(g) => `Olá, ${g.nome?.split(' ')[0] || ''}! Aqui é do ${appName}. Faz tempo que você não aparece: que tal reservar uma mesa esta semana?`}
          highlight
        />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <div className="glass-panel p-5">
          <p className="text-[15px] font-semibold text-ardosia-950">Novos e que voltaram</p>
          <p className="mt-1 text-[13px] text-ardosia-800">Quem fez visita no período.</p>
          {totalPeriodo === 0 ? (
            <p className="mt-4 text-[15px] text-ardosia-800">Ainda sem visitas neste período.</p>
          ) : (
            <>
              <div className="mt-4 flex items-end gap-8">
                <div>
                  <p className="text-[32px] font-semibold leading-none tabular-nums text-ardosia-950">{sections.novos}</p>
                  <p className="mt-1 text-[13px] font-medium text-ardosia-800">{sections.novos === 1 ? 'novo' : 'novos'}</p>
                </div>
                <div>
                  <p className="text-[32px] font-semibold leading-none tabular-nums text-tone-verde">{sections.recorrentes}</p>
                  <p className="mt-1 text-[13px] font-medium text-ardosia-800">{sections.recorrentes === 1 ? 'voltou' : 'voltaram'}</p>
                </div>
              </div>
              <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-ardosia-200/60" aria-hidden>
                <span className="bg-ardosia-800" style={{ width: `${(sections.novos / totalPeriodo) * 100}%` }} />
                <span className="bg-tone-verde" style={{ width: `${(sections.recorrentes / totalPeriodo) * 100}%` }} />
              </div>
              <p className="mt-2 text-[13px] text-ardosia-800">{formatPct(sections.recorrentes / totalPeriodo)} já tinham vindo antes.</p>
            </>
          )}
        </div>

        <div className="glass-panel p-5">
          <p className="text-[15px] font-semibold text-ardosia-950">Quem falta</p>
          <p className="mt-1 text-[13px] text-ardosia-800">2 ou mais reservas marcadas como “Não veio”.</p>
          {sections.faltosos.length === 0 ? (
            <p className="mt-4 text-[15px] text-ardosia-800">Ninguém faltou duas vezes.</p>
          ) : (
            <ul className="mt-3 space-y-1">
              {(todosFaltosos ? sections.faltosos : sections.faltosos.slice(0, PAGE)).map((g) => (
                <li key={g.key} className="flex items-center justify-between gap-3">
                  <button type="button" className="min-w-0 truncate py-1 text-left text-[15px] font-semibold text-ardosia-950 underline-offset-4 hover:underline" onClick={() => onGuest(g.telefone)}>
                    {g.nome || g.telefone}
                  </button>
                  <span className="shrink-0 text-[14px] font-semibold tabular-nums text-tone-vermelho">
                    {g.faltas} {g.faltas === 1 ? 'falta' : 'faltas'}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {sections.faltosos.length > PAGE && (
            <button type="button" className="mt-3 text-[14px] font-semibold text-ardosia-950 underline underline-offset-4" onClick={() => setTodosFaltosos((v) => !v)} aria-expanded={todosFaltosos}>
              {todosFaltosos ? 'Mostrar menos' : `Ver todos (${sections.faltosos.length})`}
            </button>
          )}
        </div>

        {extra}
      </div>
    </section>
  );
}

const PAGE = 5;

function GuestList({ title, hint, empty, guests, onGuest, message, highlight = false }) {
  const [all, setAll] = useState(false);
  const shown = all ? guests : guests.slice(0, PAGE);
  return (
    <div className="glass-panel p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[17px] font-semibold text-ardosia-950">{title}</p>
        {guests.length > 0 && <p className={`text-[14px] tabular-nums ${highlight ? 'font-semibold text-tone-vermelho' : 'text-ardosia-800'}`}>{guests.length}</p>}
      </div>
      <p className="mt-1 text-[13px] text-ardosia-800">{hint}</p>
      {guests.length === 0 ? (
        <p className="mt-4 text-[15px] text-ardosia-800">{empty}</p>
      ) : (
        <ul className="panel-rows mt-3">
          {shown.map((g) => {
            const wa = whatsappLink(g.telefone, message(g));
            return (
              <li key={g.key} className="flex items-center gap-3 py-2.5">
                <button type="button" onClick={() => onGuest(g.telefone)} className="min-w-0 flex-1 rounded-[12px] text-left">
                  <span className="block truncate text-[15px] font-semibold text-ardosia-950">{g.nome || 'Nome não informado'}</span>
                  <span className="block text-[13px] text-ardosia-800">
                    {g.visitas} {g.visitas === 1 ? 'visita' : 'visitas'} · última {shortDateLabel(g.ultimaVisita)}
                    {g.mediaPessoas !== null && ` · grupo de ${formatNum(g.mediaPessoas)}`}
                  </span>
                </button>
                {wa && (
                  <a href={wa} target="_blank" rel="noreferrer" className="panel-btn size-10 shrink-0 px-0" aria-label={`WhatsApp de ${g.nome || 'cliente'}`}>
                    <MessageCircle className="size-4" aria-hidden />
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {guests.length > PAGE && (
        <button type="button" className="mt-3 text-[14px] font-semibold text-ardosia-950 underline underline-offset-4" onClick={() => setAll((v) => !v)} aria-expanded={all}>
          {all ? 'Mostrar menos' : `Ver todos (${guests.length})`}
        </button>
      )}
    </div>
  );
}
