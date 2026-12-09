import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CircleAlert, Loader2, Minus, Plus, TriangleAlert } from 'lucide-react';
import { createAgendamento, getAgendaConfig, getOcupacao, trackPageAccess } from '../../services/api';
import {
  GRUPO_GRANDE,
  MAX_NOME,
  MAX_OBSERVACAO,
  MAX_PESSOAS,
  STATUS,
  dayMonth,
  formatPhone,
  getOpenDays,
  getSlotAvailability,
  isValidPhone,
  pessoasLabel,
  shortDateLabel,
  sortTimes,
  toDateKey,
  weekdayShort,
  whatsappLink,
} from '../../services/agenda';
import { notifyNewBooking } from '../../services/notify';
import BoardingPass from './BoardingPass';

const CONFIG_CACHE = 'cached_agenda_config';
const PEOPLE_KEYS = [1, 2, 3, 4, 5];

function readCachedConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_CACHE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const SLOT_NOTE = {
  poucos: 'últimos lugares',
  cheio: 'esgotado',
  bloqueado: 'fechado',
  passou: 'já passou',
};

/**
 * Widget de reserva do Marcianos. Independente da página: pode ser encaixado numa landing page.
 * @param {{ headingLevel?: 'h1' | 'h2' }} props
 */
export default function ReservaWidget({ headingLevel = 'h1' }) {
  const Heading = headingLevel;
  const uid = useId();
  const ids = {
    heading: `${uid}-heading`,
    name: `${uid}-name`,
    phone: `${uid}-phone`,
    notes: `${uid}-notes`,
    nameError: `${uid}-name-error`,
    phoneError: `${uid}-phone-error`,
    dateError: `${uid}-date-error`,
    timeError: `${uid}-time-error`,
  };

  const [config, setConfig] = useState(() => readCachedConfig());
  const [ocupacao, setOcupacao] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [guests, setGuests] = useState(2);
  const [bigGroup, setBigGroup] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [notesOpen, setNotesOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [timeCleared, setTimeCleared] = useState('');
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const daysRef = useRef(null);
  const timesRef = useRef(null);
  const nameRef = useRef(null);
  const phoneRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([getAgendaConfig(), getOcupacao()])
      .then(([cfg, occ]) => {
        if (!active) return;
        setConfig(cfg);
        setOcupacao(occ);
        localStorage.setItem(CONFIG_CACHE, JSON.stringify(cfg));
      })
      .catch((err) => console.error('[Reserva] Erro ao carregar a agenda:', err))
      .finally(() => active && setLoadingSlots(false));
    trackPageAccess();
    return () => {
      active = false;
    };
  }, []);

  const openDays = useMemo(() => (config ? getOpenDays(config) : []), [config]);
  const times = useMemo(() => sortTimes(config?.horarios_disponiveis || []), [config]);
  const todayKey = toDateKey(new Date());
  const tomorrowKey = toDateKey(new Date(Date.now() + 86400000));

  const availabilityOf = (slot, dayKey = date, people = guests) =>
    getSlotAvailability({ config, bookings: ocupacao, dateKey: dayKey, time: slot, guests: people });

  // Mudou o dia e o horário escolhido lotou: solta o horário e explica por quê
  useEffect(() => {
    if (!time || !date || !config) return;
    const { state } = availabilityOf(time);
    if (state !== 'livre' && state !== 'poucos') {
      setTimeCleared(`O horário ${time} não tem mais vagas nesse dia. Escolha outro.`);
      setTime('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, guests, config, ocupacao]);

  const isBig = guests >= GRUPO_GRANDE;
  const notesEnabled = config?.campo_observacoes_ativo ?? true;

  const chooseGuests = (value) => {
    setBigGroup(false);
    setGuests(value);
  };

  const chooseBigGroup = () => {
    setBigGroup(true);
    setGuests((g) => Math.max(g, GRUPO_GRANDE));
  };

  const chooseDate = (key) => {
    setDate(key);
    setTimeCleared('');
    setErrors((e) => ({ ...e, date: undefined }));
  };

  const chooseTime = (slot) => {
    setTime(slot);
    setTimeCleared('');
    setErrors((e) => ({ ...e, time: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!date) next.date = 'Escolha o dia.';
    if (!time) next.time = date ? 'Escolha o horário.' : 'Escolha o dia para ver os horários.';
    if (name.trim().length < 2) next.name = 'Diga seu nome para a reserva.';
    if (!isValidPhone(phone)) next.phone = 'Digite o WhatsApp com DDD, por exemplo (51) 99999-9999.';
    return next;
  };

  const focusFirstError = (next) => {
    const target = next.date ? daysRef.current : next.time ? timesRef.current : next.name ? nameRef.current : phoneRef.current;
    if (!target) return;
    target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    const focusable = target.matches('input, textarea') ? target : target.querySelector('button:not(:disabled)');
    focusable?.focus({ preventScroll: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setSubmitError(false);
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(next);
      return;
    }
    // Revalida o horário com a ocupação mais recente antes de gravar
    const { state } = availabilityOf(time);
    if (state !== 'livre' && state !== 'poucos') {
      setErrors({ time: 'Esse horário acabou de lotar. Escolha outro.' });
      setTime('');
      focusFirstError({ time: true });
      return;
    }

    setSending(true);
    const booking = { name: name.trim(), phone, guests, date, time, notes: notes.trim() };
    try {
      const res = await createAgendamento(booking);
      const status = res.data?.status || (isBig ? STATUS.PRE_RESERVA : STATUS.CONFIRMADA);
      notifyNewBooking({ booking: { ...booking, status }, config: config || {} });
      setConfirmed({ ...booking, status });
    } catch (err) {
      console.error('[Reserva] Erro ao salvar:', err);
      setSubmitError(true);
    } finally {
      setSending(false);
    }
  };

  const restart = () => {
    setConfirmed(null);
    setDate('');
    setTime('');
    setNotes('');
    setNotesOpen(false);
    setErrors({});
    getOcupacao().then(setOcupacao).catch(() => {});
  };

  const appName = config?.app_name || 'Marcianos';
  const restaurantWhatsapp = whatsappLink(config?.phone, `Olá! Quero falar sobre uma reserva no ${appName}.`);

  if (confirmed) {
    return (
      <section className="mx-auto w-full max-w-[1120px] px-5 pb-12 pt-10 sm:px-8 lg:pt-16" aria-labelledby={ids.heading}>
        <BoardingPass booking={confirmed} config={config || {}} headingId={ids.heading} Heading={Heading} onRestart={restart} />
      </section>
    );
  }

  // Resumo curto: o que já foi escolhido e só o próximo passo
  const summaryWhen = date ? `${shortDateLabel(date)}${time ? ` · ${time}` : ''}` : pessoasLabel(guests);
  const nextStep = !date ? 'falta escolher o dia' : !time ? 'falta o horário' : !name.trim() || !isValidPhone(phone) ? 'faltam seus dados' : isBig ? 'pré-reserva' : 'tudo pronto';
  const cols = Math.min(Math.max(times.length, 1), 8);

  return (
    <section className="mx-auto w-full max-w-[1120px]" aria-labelledby={ids.heading}>
      <form onSubmit={handleSubmit} noValidate>
        <header className="px-5 pb-8 pt-8 sm:px-8 lg:pb-10 lg:pt-14">
          <Heading id={ids.heading} className="text-[30px] font-semibold leading-tight tracking-[-0.02em] text-ardosia-950 sm:text-[38px]">
            Reserve sua mesa
          </Heading>
          <p className="mt-1 text-[16px] text-ardosia-800">Pessoas, dia e horário. Leva menos de um minuto.</p>
        </header>

        <div className="space-y-10 px-5 sm:px-8">
          {/* Pessoas: teclas redondas */}
          <Group title="Quantas pessoas?" value={pessoasLabel(guests)}>
            <div role="radiogroup" aria-label="Quantas pessoas" className="flex flex-wrap gap-3 sm:gap-5">
              {PEOPLE_KEYS.map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={!bigGroup && guests === n}
                  aria-label={pessoasLabel(n)}
                  onClick={() => chooseGuests(n)}
                  className="neu-key size-12 rounded-full text-lg font-semibold tabular-nums sm:size-16 sm:text-xl"
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                role="radio"
                aria-checked={bigGroup}
                aria-label="6 ou mais pessoas"
                onClick={chooseBigGroup}
                className="neu-key size-12 rounded-full text-lg font-semibold sm:size-16 sm:text-xl"
              >
                6+
              </button>
            </div>

            {bigGroup && (
              <div className="neu-card mo-rise mt-6 flex flex-col items-center gap-5 p-5 sm:flex-row sm:gap-8 sm:p-6">
                <div className="flex items-center gap-4" role="group" aria-labelledby={`${uid}-big-label`}>
                  <button
                    type="button"
                    className="neu-key size-12 rounded-full"
                    aria-label="Uma pessoa a menos"
                    disabled={guests <= GRUPO_GRANDE}
                    onClick={() => setGuests((g) => Math.max(GRUPO_GRANDE, g - 1))}
                  >
                    <Minus className="size-5" aria-hidden />
                  </button>
                  <GroupDial value={guests} min={GRUPO_GRANDE} max={MAX_PESSOAS} labelId={`${uid}-big-label`} />
                  <button
                    type="button"
                    className="neu-key size-12 rounded-full"
                    aria-label="Uma pessoa a mais"
                    disabled={guests >= MAX_PESSOAS}
                    onClick={() => setGuests((g) => Math.min(MAX_PESSOAS, g + 1))}
                  >
                    <Plus className="size-5" aria-hidden />
                  </button>
                </div>
                <p className="flex gap-2 text-[15px] leading-relaxed text-ardosia-800">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-ardosia-950" aria-hidden />
                  <span>
                    <span id={`${uid}-big-label`} className="sr-only">Quantas pessoas no grupo. </span>
                    Grupos a partir de {GRUPO_GRANDE} pessoas fazem <strong className="font-semibold text-ardosia-950">pré-reserva</strong>: a equipe do{' '}
                    {appName} confirma pelo WhatsApp. Mais de {MAX_PESSOAS} pessoas? Fale com a gente.
                  </span>
                </p>
              </div>
            )}
          </Group>

          {/* Dia: cartões em relevo */}
          <Group title="Que dia?" value={date ? shortDateLabel(date) : null}>
            <div
              ref={daysRef}
              role="radiogroup"
              aria-label="Dia da reserva"
              aria-describedby={errors.date ? ids.dateError : undefined}
              className="grid grid-cols-[repeat(auto-fit,minmax(92px,1fr))] gap-3 sm:gap-4"
            >
              {openDays.map((d) => {
                const key = toDateKey(d);
                const label = key === todayKey ? 'hoje' : key === tomorrowKey ? 'amanhã' : weekdayShort(d);
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={date === key}
                    aria-label={shortDateLabel(key)}
                    onClick={() => chooseDate(key)}
                    className="neu-key h-[84px] flex-col gap-1 px-2"
                  >
                    <span className="text-[13px] font-medium">{label}</span>
                    <span className="text-xl font-semibold leading-none tabular-nums">{dayMonth(d)}</span>
                  </button>
                );
              })}
              {!loadingSlots && openDays.length === 0 && (
                <p className="col-span-full text-[15px] text-ardosia-800">Não há dias abertos para reserva agora. Fale com o {appName} pelo WhatsApp.</p>
              )}
            </div>
            <FieldError id={ids.dateError} message={errors.date} />
          </Group>

          {/* Horário: teclas com a fileira de pontos das mesas livres */}
          <Group title="Que horário?" value={time || null}>
            <div ref={timesRef} aria-describedby={errors.time ? ids.timeError : undefined}>
              {!date ? (
                <SlotPlaceholder>Escolha o dia para ver os horários livres.</SlotPlaceholder>
              ) : loadingSlots ? (
                <SlotPlaceholder>
                  <span className="flex items-center gap-2" role="status">
                    <Loader2 className="size-4 animate-spin" aria-hidden /> Vendo os horários livres…
                  </span>
                </SlotPlaceholder>
              ) : times.length === 0 ? (
                <SlotPlaceholder>Nenhum horário de reserva cadastrado para esse dia.</SlotPlaceholder>
              ) : (
                <>
                <p className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-ardosia-800" aria-hidden>
                  <span>Cada ponto é uma mesa:</span>
                  <span className="flex items-center gap-1.5"><span className="neu-dot" data-lit="" /> livre</span>
                  <span className="flex items-center gap-1.5"><span className="neu-dot" /> reservada</span>
                </p>
                <div
                  key={date}
                  role="radiogroup"
                  aria-label="Horário da reserva"
                  style={{ '--cols': cols }}
                  className="grid grid-cols-4 gap-2.5 sm:gap-4 lg:grid-cols-[repeat(var(--cols),minmax(0,1fr))]"
                >
                  {times.map((slot, i) => {
                    const { state, remaining, limit } = availabilityOf(slot);
                    const disabled = state === 'cheio' || state === 'bloqueado' || state === 'passou';
                    const note = SLOT_NOTE[state];
                    const showDots = !disabled && limit > 0 && limit <= 8;
                    const free = `${remaining} ${remaining === 1 ? 'mesa livre' : 'mesas livres'}`;
                    return (
                      <button
                        key={slot}
                        type="button"
                        role="radio"
                        aria-checked={time === slot}
                        disabled={disabled}
                        aria-label={note ? `${slot}, ${note}` : `${slot}, ${free}`}
                        onClick={() => chooseTime(slot)}
                        style={{ '--i': i }}
                        className="neu-key mo-rise min-h-[92px] flex-col gap-2.5 px-2 py-3"
                      >
                        <span className={`text-lg font-semibold leading-none tabular-nums ${disabled ? 'line-through' : ''}`}>{slot}</span>
                        {showDots ? (
                          <span className="flex gap-1.5" aria-hidden>
                            {Array.from({ length: limit }, (_, k) => (
                              <span key={k} className="neu-dot" data-lit={k < remaining ? '' : undefined} />
                            ))}
                          </span>
                        ) : (
                          !disabled && <span className="text-[12px] font-medium">{free}</span>
                        )}
                        {note && <span className={`text-[12px] ${state === 'poucos' ? 'font-bold' : 'font-medium'}`}>{note}</span>}
                      </button>
                    );
                  })}
                </div>
                </>
              )}
            </div>
            {timeCleared && (
              <p className="mo-drop mt-3 flex items-center gap-2 text-sm font-semibold text-ardosia-950" role="status">
                <CircleAlert className="size-4 shrink-0" aria-hidden /> {timeCleared}
              </p>
            )}
            <FieldError id={ids.timeError} message={errors.time} />
          </Group>

          {/* Dados: campos afundados */}
          <Group title="Seus dados">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={ids.name} className="mb-2 block text-sm font-medium text-ardosia-950">
                  Nome para a reserva
                </label>
                <input
                  ref={nameRef}
                  id={ids.name}
                  type="text"
                  autoComplete="name"
                  maxLength={MAX_NOME}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
                  }}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? `${ids.nameError} ${ids.name}-count` : `${ids.name}-count`}
                  placeholder="Como devemos chamar você"
                  className="neu-field"
                />
                <p id={`${ids.name}-count`} className="mt-1.5 text-right text-xs tabular-nums text-ardosia-800">
                  {name.length}/{MAX_NOME}
                </p>
                <FieldError id={ids.nameError} message={errors.name} />
              </div>
              <div>
                <label htmlFor={ids.phone} className="mb-2 block text-sm font-medium text-ardosia-950">
                  WhatsApp
                </label>
                <input
                  ref={phoneRef}
                  id={ids.phone}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(e) => {
                    setPhone(formatPhone(e.target.value));
                    if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
                  }}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? ids.phoneError : undefined}
                  placeholder="(51) 99999-9999"
                  className="neu-field"
                />
                <FieldError id={ids.phoneError} message={errors.phone} />
              </div>
              {notesEnabled && (
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-4">
                    <span id={`${uid}-notes-label`} className="text-sm font-medium text-ardosia-950">
                      Alguma observação? <span className="font-normal text-ardosia-800">(aniversário, alergia, cadeirinha)</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notesOpen}
                      aria-labelledby={`${uid}-notes-label`}
                      onClick={() => setNotesOpen((v) => !v)}
                      className="neu-switch"
                    />
                  </div>
                  {notesOpen && (
                    <div className="mo-rise mt-3">
                      <label htmlFor={ids.notes} className="sr-only">
                        Observação
                      </label>
                      <textarea
                        id={ids.notes}
                        rows={2}
                        maxLength={MAX_OBSERVACAO}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Aniversário, alergia, cadeirinha para criança…"
                        className="neu-field resize-none"
                      />
                      <p className="mt-1.5 text-right text-xs tabular-nums text-ardosia-800" aria-hidden>
                        {notes.length}/{MAX_OBSERVACAO}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Group>

          {submitError && (
            <div role="alert" className="neu-card mo-rise p-5 text-[15px] leading-relaxed">
              <p className="flex items-center gap-2 font-semibold text-ardosia-950">
                <CircleAlert className="size-4 shrink-0" aria-hidden /> Não conseguimos salvar sua reserva.
              </p>
              <p className="mt-1 text-ardosia-800">
                Seus dados continuam aqui: tente de novo em instantes
                {restaurantWhatsapp ? (
                  <>
                    {' '}
                    ou{' '}
                    <a href={restaurantWhatsapp} target="_blank" rel="noreferrer" className="font-semibold text-ardosia-950 underline underline-offset-4">
                      reserve pelo WhatsApp
                    </a>
                  </>
                ) : null}
                .
              </p>
            </div>
          )}
        </div>

        {/* Placa do resumo em relevo, presa embaixo da tela, com a tecla escura de confirmar */}
        <div className="sticky bottom-0 z-10 mt-10 px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:px-8 sm:pb-6">
          <div className="neu-card flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
            <div className="min-w-0 flex-1" aria-live="polite">
              <p key={summaryWhen} className="mo-swap truncate text-[16px] font-semibold text-ardosia-950">
                {summaryWhen}
              </p>
              <p className="text-[14px] leading-snug text-ardosia-800">{date ? `${pessoasLabel(guests)} · ${nextStep}` : nextStep}</p>
            </div>
            <button type="submit" disabled={sending} className="neu-primary h-12 shrink-0 px-5 text-[15px] font-semibold sm:h-14 sm:px-8 sm:text-[16px]">
              {sending && <Loader2 className="size-4 animate-spin" aria-hidden />}
              <span key={sending ? 'sending' : isBig ? 'pre' : 'confirm'} className="mo-swap">
                {sending ? 'Reservando…' : isBig ? 'Enviar pré-reserva' : 'Confirmar reserva'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}

/** Dial do grupo grande: o número no disco em relevo e um anel de pontos, um aceso por pessoa (de min a max). */
function GroupDial({ value, min, max, labelId }) {
  const steps = max - min;
  return (
    <div className="neu-knob" role="meter" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-labelledby={labelId}>
      {Array.from({ length: steps + 1 }, (_, k) => {
        const angle = -135 + (270 * k) / steps;
        return (
          <span
            key={k}
            aria-hidden
            className="neu-dot"
            data-lit={min + k <= value ? '' : undefined}
            style={{ transform: `rotate(${angle}deg) translateY(-76px)` }}
          />
        );
      })}
      <div className="neu-knob-face">
        <output key={value} aria-live="polite" className="mo-swap text-[32px] font-bold leading-none tabular-nums text-ardosia-950">
          {value}
        </output>
        <span className="mt-1 text-[13px] font-medium text-ardosia-800">pessoas</span>
      </div>
    </div>
  );
}

function Group({ title, value = null, children }) {
  return (
    // min-w-0: um fieldset não encolhe abaixo do conteúdo
    <fieldset className="min-w-0">
      <legend className="mb-4 w-full">
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-[17px] font-semibold text-ardosia-950">{title}</span>
          {value && <span className="text-[15px] text-ardosia-800">{value}</span>}
        </span>
      </legend>
      {children}
    </fieldset>
  );
}

/** Lugar dos horários antes de haver horários: uma canaleta afundada com o aviso. */
function SlotPlaceholder({ children }) {
  return (
    <div className="flex min-h-[92px] items-center justify-center rounded-[22px] px-4 text-center text-[15px] text-ardosia-800 shadow-[var(--neu-sink)]">
      {children}
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mo-drop mt-2 flex items-center gap-1.5 text-sm font-semibold text-ardosia-950">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}
