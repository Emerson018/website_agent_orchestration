import React, { useEffect, useId, useMemo, useState } from 'react';
import { Loader2, Minus, Plus, TriangleAlert } from 'lucide-react';
import { formatPhone, sortTimes, toDateKey, pad2 } from '../../services/agenda';
import { isWebhookDevUrl } from '../../services/notify';

const WEEK = [
  { day: 1, label: 'Seg' },
  { day: 2, label: 'Ter' },
  { day: 3, label: 'Qua' },
  { day: 4, label: 'Qui' },
  { day: 5, label: 'Sex' },
  { day: 6, label: 'Sáb' },
  { day: 0, label: 'Dom' },
];

const EDITABLE_KEYS = [
  'dias_funcionamento',
  'horarios_disponiveis',
  'vagas_padrao',
  'limites_customizados',
  'campo_observacoes_ativo',
  'antecedencia_maxima_dias',
  'app_name',
  'description',
  'address',
  'phone',
  'phone2',
];

const pick = (cfg) => Object.fromEntries(EDITABLE_KEYS.map((k) => [k, cfg[k]]));

// A grade de horários em três turnos. Horários fora da grade (ex.: 19:15) entram no turno certo mesmo assim.
const PERIODS = [
  { id: 'almoco', label: 'Almoço', from: 0, gridFrom: 11 * 60, to: 15 * 60 },
  { id: 'tarde', label: 'Tarde', from: 15 * 60, gridFrom: 15 * 60, to: 18 * 60 },
  { id: 'noite', label: 'Noite', from: 18 * 60, gridFrom: 18 * 60, to: 24 * 60 },
];
const STEPS = [
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '1 hora' },
];
const toMin = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const toTime = (min) => `${pad2(Math.floor(min / 60))}:${pad2(min % 60)}`;

function periodSlots(period, step, chosen) {
  const grid = [];
  for (let t = period.gridFrom; t < period.to; t += step) grid.push(toTime(t));
  const extra = chosen.filter((t) => toMin(t) >= period.from && toMin(t) < period.to);
  return sortTimes([...new Set([...grid, ...extra])]);
}

/** Configurações da agenda em termos simples. Nada é salvo até "Salvar alterações". */
export default function ConfigView({ config, usingDb, onSave, onDirtyChange }) {
  const uid = useId();
  const [draft, setDraft] = useState(() => pick(config));
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [newTime, setNewTime] = useState('');
  const [timeError, setTimeError] = useState('');
  const [step, setStep] = useState(() => ((config.horarios_disponiveis || []).every((t) => t.endsWith(':00') || t.endsWith(':30')) ? 30 : 15));
  const [exDate, setExDate] = useState(() => toDateKey(new Date()));

  const dirty = useMemo(() => JSON.stringify(draft) !== JSON.stringify(pick(config)), [draft, config]);
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);

  // Avisa antes de fechar a aba com alterações pendentes
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const times = sortTimes(draft.horarios_disponiveis || []);

  const toggleTime = (t) =>
    setDraft((d) => {
      const list = d.horarios_disponiveis || [];
      return { ...d, horarios_disponiveis: list.includes(t) ? list.filter((x) => x !== t) : sortTimes([...list, t]) };
    });
  const setPeriod = (slots, open) =>
    set('horarios_disponiveis', open ? sortTimes([...new Set([...times, ...slots])]) : times.filter((t) => !slots.includes(t)));

  const toggleDay = (day) => {
    const days = draft.dias_funcionamento || [];
    set('dias_funcionamento', days.includes(day) ? days.filter((d) => d !== day) : [...days, day]);
  };

  const addTime = () => {
    if (!/^\d{2}:\d{2}$/.test(newTime)) {
      setTimeError('Escolha um horário, por exemplo 19:30.');
      return;
    }
    if (times.includes(newTime)) {
      setTimeError(`${newTime} já está na lista.`);
      return;
    }
    set('horarios_disponiveis', sortTimes([...times, newTime]));
    setNewTime('');
    setTimeError('');
  };

  const exceptions = draft.limites_customizados?.[exDate] || {};
  // Muda as vagas de um horário no dia escolhido a partir do rascunho atual: cliques rápidos não se perdem.
  // Voltar ao número padrão apaga a exceção.
  const stepException = (time, delta) =>
    setDraft((d) => {
      const base = Number(d.vagas_padrao) || 0;
      const all = { ...(d.limites_customizados || {}) };
      const day = { ...(all[exDate] || {}) };
      const next = Math.max(0, Math.min(500, (day[time] ?? base) + delta));
      if (next === base) delete day[time];
      else day[time] = next;
      if (Object.keys(day).length === 0) delete all[exDate];
      else all[exDate] = day;
      return { ...d, limites_customizados: all };
    });
  const closeWholeDay = () => {
    set('limites_customizados', { ...(draft.limites_customizados || {}), [exDate]: Object.fromEntries(times.map((t) => [t, 0])) });
  };
  const resetDay = () => {
    const all = { ...(draft.limites_customizados || {}) };
    delete all[exDate];
    set('limites_customizados', all);
  };
  const daysWithExceptions = Object.keys(draft.limites_customizados || {})
    .filter((k) => k >= toDateKey(new Date()))
    .sort();

  const save = async () => {
    setSaving(true);
    setSaveError('');
    try {
      await onSave({ ...config, ...draft, horarios_disponiveis: times });
    } catch (err) {
      console.error('[Configurações] Erro ao salvar:', err);
      setSaveError('Não foi possível salvar. Suas alterações continuam aqui; tente de novo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-labelledby="config-title" className="space-y-6 pb-28">
      <h2 id="config-title" className="text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ardosia-950 sm:text-[30px]">
        Configurações
      </h2>

      <Sheet title="Dias de funcionamento" hint="Só os dias marcados aparecem para reserva.">
        <div role="group" aria-label="Dias de funcionamento" className="flex flex-wrap gap-3">
          {WEEK.map(({ day, label }) => {
            const on = (draft.dias_funcionamento || []).includes(day);
            return (
              <button
                key={day}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDay(day)}
                className="panel-btn min-w-14"
              >
                {label}
              </button>
            );
          })}
        </div>
      </Sheet>

      <Sheet
        title="Horários de reserva"
        hint="Toque num horário para abrir ou fechar. Valem para todos os dias abertos."
        aside={`${times.length} ${times.length === 1 ? 'horário aberto' : 'horários abertos'}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Intervalo da grade" className="panel-tabs inline-flex gap-1">
            {STEPS.map((o) => (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={step === o.value}
                onClick={() => setStep(o.value)}
                className="panel-btn min-h-9 px-3 text-[13px]"
              >
                {o.label}
              </button>
            ))}
          </div>
          {times.length === 0 && (
            <p className="flex items-center gap-2 text-[15px] font-semibold text-ardosia-950">
              <TriangleAlert className="size-4 shrink-0" aria-hidden />
              Nenhum horário aberto: ninguém consegue reservar.
            </p>
          )}
        </div>

        <div className="mt-6 space-y-6">
          {PERIODS.map((period) => {
            const slots = periodSlots(period, step, times);
            const open = slots.filter((t) => times.includes(t)).length;
            const all = open === slots.length;
            return (
              <div key={period.id} role="group" aria-labelledby={`${uid}-p-${period.id}`}>
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h4 id={`${uid}-p-${period.id}`} className="text-[15px] font-semibold text-ardosia-950">
                    {period.label} <span className="font-normal text-ardosia-800">· {open} de {slots.length}</span>
                  </h4>
                  <button type="button" className="text-[14px] font-semibold text-ardosia-950 underline underline-offset-4" onClick={() => setPeriod(slots, !all)}>
                    {all ? 'Fechar todos' : 'Abrir todos'}
                  </button>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-3">
                  {slots.map((t, i) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={times.includes(t)}
                      onClick={() => toggleTime(t)}
                      style={{ '--i': i }}
                      className="panel-btn mo-rise min-h-12 px-0 text-[16px] tabular-nums"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <span className="neu-groove mt-7" aria-hidden />
        <div className="pt-5">
          <label htmlFor={`${uid}-new-time`} className="mb-2 block text-sm font-semibold">
            Outro horário, fora da grade
          </label>
          <div className="flex gap-3">
            <input
              id={`${uid}-new-time`}
              type="time"
              step="300"
              value={newTime}
              onChange={(e) => {
                setNewTime(e.target.value);
                setTimeError('');
              }}
              className="neu-field max-w-40"
              aria-invalid={Boolean(timeError)}
              aria-describedby={timeError ? `${uid}-time-error` : undefined}
            />
            <button type="button" className="panel-btn" onClick={addTime}>
              <Plus className="size-4" aria-hidden /> Abrir
            </button>
          </div>
          {timeError && (
            <p id={`${uid}-time-error`} className="mo-drop mt-2 flex items-center gap-1.5 text-sm font-semibold text-ardosia-950">
              <TriangleAlert className="size-4 shrink-0" aria-hidden />
              {timeError}
            </p>
          )}
        </div>
      </Sheet>

      <Sheet title="Vagas e regras">
        <div className="grid gap-8 lg:grid-cols-2">
          <AmountPicker
            label="Reservas por horário"
            hint="Quantas reservas (mesas) cabem em cada horário. Cada reserva ocupa 1 vaga, seja de 2 ou de 5 pessoas."
            value={Number(draft.vagas_padrao) || 0}
            min={1}
            max={200}
            unit={(v) => (v === 1 ? 'mesa' : 'mesas')}
            presets={[2, 4, 6, 8, 10, 15, 20]}
            onChange={(v) => set('vagas_padrao', v)}
          />
          <AmountPicker
            label="Reservas com antecedência de até"
            hint="Quantos dias à frente o cliente pode reservar, contando hoje."
            value={Number(draft.antecedencia_maxima_dias) || 7}
            min={1}
            max={60}
            unit={(v) => (v === 1 ? 'dia' : 'dias')}
            presets={[7, 14, 21, 30, 60]}
            onChange={(v) => set('antecedencia_maxima_dias', v)}
          />
        </div>
        <span className="neu-groove mt-7" aria-hidden />
        <div className="mt-6 flex items-start gap-4">
          <button
            type="button"
            role="switch"
            aria-checked={draft.campo_observacoes_ativo ?? true}
            aria-labelledby={`${uid}-obs`}
            aria-describedby={`${uid}-obs-hint`}
            onClick={() => set('campo_observacoes_ativo', !(draft.campo_observacoes_ativo ?? true))}
            className="neu-switch mt-0.5"
          />
          <span>
            <span id={`${uid}-obs`} className="block text-[15px] font-semibold">Campo de observação na reserva</span>
            <span id={`${uid}-obs-hint`} className="block text-sm text-ardosia-800">O cliente pode avisar aniversário, alergia ou cadeirinha.</span>
          </span>
        </div>
      </Sheet>

      <Sheet title="Exceções de um dia" hint="Feriado, evento ou casa cheia: mude as vagas só daquele dia. Em 0 o horário fecha.">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block text-sm font-semibold">
            Dia
            <input type="date" min={toDateKey(new Date())} value={exDate} onChange={(e) => setExDate(e.target.value)} className="neu-field mt-1.5 block w-48" />
          </label>
          <button type="button" className="panel-btn panel-btn-danger" onClick={closeWholeDay} disabled={times.length === 0}>
            Fechar o dia inteiro
          </button>
          {Object.keys(exceptions).length > 0 && (
            <button type="button" className="panel-btn" onClick={resetDay}>
              Voltar ao padrão
            </button>
          )}
        </div>
        {exDate && times.length > 0 && (
          <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
            {times.map((t) => {
              const value = exceptions[t];
              const base = Number(draft.vagas_padrao) || 0;
              const shown = value ?? base;
              return (
                <li key={t} className="panel-well px-3 pb-3 pt-2.5" role="group" aria-labelledby={`${uid}-ex-${t}`}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span id={`${uid}-ex-${t}`} className="text-[17px] font-semibold tabular-nums">
                      {t}
                    </span>
                    <span className={`text-[13px] ${value === undefined ? 'text-ardosia-800' : 'font-bold text-ardosia-950'}`}>
                      {value === 0 ? 'Fechado' : value !== undefined ? 'Alterado' : 'Padrão'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <button type="button" className="panel-btn size-9 rounded-full px-0" onClick={() => stepException(t, -1)} disabled={shown <= 0} aria-label={`Menos uma vaga às ${t}`}>
                      <Minus className="size-4" aria-hidden />
                    </button>
                    <output key={shown} aria-live="polite" className="mo-swap text-center text-[18px] font-bold tabular-nums">
                      {shown}
                      <span className="sr-only"> {shown === 1 ? 'vaga' : 'vagas'}</span>
                    </output>
                    <button type="button" className="panel-btn size-9 rounded-full px-0" onClick={() => stepException(t, 1)} disabled={shown >= 500} aria-label={`Mais uma vaga às ${t}`}>
                      <Plus className="size-4" aria-hidden />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {daysWithExceptions.length > 0 && (
          <p className="mt-4 text-sm text-ardosia-800">
            Dias com exceção:{' '}
            {daysWithExceptions.map((k, i) => (
              <React.Fragment key={k}>
                {i > 0 && ', '}
                <button type="button" className="font-semibold text-ardosia-950 underline underline-offset-4" onClick={() => setExDate(k)}>
                  {k.split('-').reverse().slice(0, 2).join('/')}
                </button>
              </React.Fragment>
            ))}
          </p>
        )}
      </Sheet>

      <Sheet title="Dados do restaurante" hint="Aparecem na página de reserva e no cartão de embarque do cliente.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Nome" value={draft.app_name || ''} onChange={(v) => set('app_name', v)} />
          <TextField label="Endereço" value={draft.address || ''} onChange={(v) => set('address', v)} />
          <TextField label="WhatsApp do restaurante" type="tel" value={draft.phone || ''} onChange={(v) => set('phone', formatPhone(v))} />
          <TextField label="Outro telefone (opcional)" type="tel" value={draft.phone2 || ''} onChange={(v) => set('phone2', formatPhone(v))} />
          <TextField className="sm:col-span-2" label="Descrição" value={draft.description || ''} onChange={(v) => set('description', v)} />
        </div>
      </Sheet>

      <Sheet title="Sistema">
        <ul className="space-y-2 text-[15px]">
          <li>
            <strong className="font-semibold">Onde ficam as reservas:</strong>{' '}
            {usingDb ? 'no banco de dados (Supabase).' : 'só neste navegador (modo local). As tabelas do Supabase ainda não foram criadas; peça para quem cuida do site.'}
          </li>
          {isWebhookDevUrl() && (
            <li className="font-medium text-ardosia-950">
              <strong className="font-semibold">Aviso de reserva pelo WhatsApp:</strong> ainda aponta para o computador de desenvolvimento, então as mensagens
              automáticas não saem no site publicado.
            </li>
          )}
          <li>
            <strong className="font-semibold">Visitas à página de reserva:</strong> {Number(config.acessos_pagina_agenda) || 0}
          </li>
        </ul>
      </Sheet>

      {/* Barra de salvar: só aparece com alteração pendente */}
      {dirty && (
        <div className="fixed inset-x-0 bottom-0 z-20 px-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <div className="panel-toast panel-plate mx-auto flex max-w-[720px] flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
            <p className="min-w-0 flex-1 text-[15px]" role="status">
              {saveError || 'Você tem alterações não salvas.'}
            </p>
            <button type="button" className="panel-btn panel-btn-quiet" onClick={() => setDraft(pick(config))} disabled={saving}>
              Descartar
            </button>
            <button type="button" className="panel-btn" onClick={save} disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {saving ? 'Salvando…' : 'Salvar alterações'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Sheet({ title, hint, aside, children }) {
  return (
    <section className="neu-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-[20px] font-semibold text-ardosia-950">{title}</h3>
        {aside && <p className="text-[14px] text-ardosia-800">{aside}</p>}
      </div>
      {hint && <p className="mt-1 text-[15px] text-ardosia-800">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Um número escolhido como no agendamento: o valor grande num disco em relevo, teclas redondas de menos e mais,
 *  e atalhos para os valores mais usados. */
function AmountPicker({ label, hint, value, min, max, unit, presets, onChange }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="text-[15px] font-semibold">
        {label}
      </p>
      {hint && <p className="mt-1 text-[13px] text-ardosia-800">{hint}</p>}
      <div className="mt-4 flex items-center gap-5">
        <button type="button" className="panel-btn size-12 rounded-full px-0" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Diminuir">
          <Minus className="size-5" aria-hidden />
        </button>
        <div className="grid size-[104px] shrink-0 place-items-center content-center rounded-full shadow-[var(--neu-raise)]">
          <output key={value} aria-live="polite" className="mo-swap text-[32px] font-bold leading-none tabular-nums text-ardosia-950">
            {value}
          </output>
          <span className="mt-1 text-[13px] font-medium text-ardosia-800">{unit(value)}</span>
        </div>
        <button type="button" className="panel-btn size-12 rounded-full px-0" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Aumentar">
          <Plus className="size-5" aria-hidden />
        </button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={`Atalhos: ${label}`}>
        {presets.map((v) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className="panel-btn min-w-11 px-3 tabular-nums">
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

function TextField({ label, value, onChange, type = 'text', className = '' }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="neu-field" />
    </div>
  );
}
