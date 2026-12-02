import React, { useEffect, useId, useRef, useState } from 'react';
import { CalendarPlus, ChevronDown, Download, MapPin, MessageCircle } from 'lucide-react';
import {
  STATUS,
  buildIcs,
  googleCalendarUrl,
  longDateLabel,
  outlookCalendarUrl,
  pessoasLabel,
  whatsappLink,
} from '../../services/agenda';

/** O fim da reserva: uma placa em relevo com tudo para chegar lá. */
export default function BoardingPass({ booking, config, headingId, Heading = 'h1', onRestart }) {
  const headingRef = useRef(null);
  const isPre = booking.status === STATUS.PRE_RESERVA;
  const appName = config.app_name || 'Marcianos';
  const firstName = booking.name.split(' ')[0];

  // Leva o foco (e o leitor de tela) para o resultado
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const mapsUrl = config.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${appName}, ${config.address}`)}` : null;
  const restaurantWhatsapp = whatsappLink(config.phone, `Olá! Tenho uma reserva no ${appName} para ${longDateLabel(booking.date)} às ${booking.time}.`);

  const [calendarOpen, setCalendarOpen] = useState(false);
  const calendarPanelId = useId();
  const calendarEvent = {
    title: `Reserva no ${appName} (${pessoasLabel(booking.guests)})`,
    dateKey: booking.date,
    time: booking.time,
    location: config.address,
    description: `${isPre ? 'Pré-reserva' : 'Reserva confirmada'} em nome de ${booking.name}.`,
  };

  // iPhone (Agenda da Apple) e qualquer outro app de agenda abrem o arquivo .ics
  const downloadIcs = () => {
    const url = URL.createObjectURL(new Blob([buildIcs(calendarEvent)], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `reserva-${appName.toLowerCase()}-${booking.date}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div>
      <Heading
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="text-[30px] font-semibold leading-tight tracking-[-0.02em] text-ardosia-950 outline-none sm:text-[36px]"
      >
        {isPre ? `Pré-reserva enviada, ${firstName}!` : `Reserva confirmada, ${firstName}!`}
      </Heading>
      <p className="mt-2 text-[16px] leading-relaxed text-ardosia-800">
        {isPre
          ? `A equipe do ${appName} vai confirmar sua mesa para ${pessoasLabel(booking.guests)} pelo WhatsApp ${booking.phone}.`
          : 'Sua mesa está garantida. Até lá!'}
      </p>

      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10">
      <article aria-label="Sua reserva" className="reserva-card neu-card overflow-hidden">
        <div className="flex items-end justify-between gap-4 bg-ardosia-900 px-6 pb-5 pt-6 text-ardosia-200">
          <div>
            <p className="text-[14px] font-medium">{longDateLabel(booking.date)}</p>
            <p className="text-[52px] font-semibold leading-none tracking-[-0.02em] tabular-nums">{booking.time}</p>
          </div>
          <span className="rounded-full bg-ardosia-800 px-3.5 py-1.5 text-[13px] font-semibold shadow-[inset_2px_2px_5px_rgb(6_20_27/0.6)]">
            {isPre ? 'Pré-reserva' : 'Confirmada'}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 px-6 py-6">
          <div>
            <dt className="text-[13px] text-ardosia-800">Nome</dt>
            <dd className="text-[17px] font-semibold text-ardosia-950">{booking.name}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ardosia-800">Pessoas</dt>
            <dd className="text-[17px] font-semibold text-ardosia-950">{pessoasLabel(booking.guests)}</dd>
          </div>
          {booking.notes && (
            <div className="col-span-2">
              <dt className="text-[13px] text-ardosia-800">Observação</dt>
              <dd className="text-[15px] text-ardosia-950">{booking.notes}</dd>
            </div>
          )}
          {config.address && (
            <div className="col-span-2">
              <dt className="text-[13px] text-ardosia-800">Endereço</dt>
              <dd className="text-[15px] text-ardosia-950">{config.address}</dd>
            </div>
          )}
        </dl>
      </article>

      <div className="mt-7 lg:mt-0">
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-1">
        <button
          type="button"
          onClick={() => setCalendarOpen((open) => !open)}
          aria-expanded={calendarOpen}
          aria-controls={calendarPanelId}
          className="neu-key min-h-12 gap-2 px-4 text-[15px] font-semibold"
        >
          <CalendarPlus className="size-5" aria-hidden /> Salvar data
          <ChevronDown
            className={`size-4 transition-transform duration-200 ${calendarOpen ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
        {calendarOpen && (
          <div id={calendarPanelId} className="calendar-options neu-card p-4 sm:order-last sm:col-span-3 lg:order-none lg:col-span-1">
            <p className="mb-3 text-[14px] text-ardosia-800">Em qual agenda?</p>
            <ul className="grid gap-2.5">
              <li>
                <a
                  href={googleCalendarUrl(calendarEvent)}
                  target="_blank"
                  rel="noreferrer"
                  className="neu-key min-h-12 w-full gap-2 px-4 text-[15px] font-semibold"
                >
                  Google Agenda
                </a>
              </li>
              <li>
                <a
                  href={outlookCalendarUrl(calendarEvent)}
                  target="_blank"
                  rel="noreferrer"
                  className="neu-key min-h-12 w-full gap-2 px-4 text-[15px] font-semibold"
                >
                  Outlook
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={downloadIcs}
                  className="neu-key min-h-12 w-full gap-2 px-4 text-[15px] font-semibold"
                >
                  <Download className="size-4" aria-hidden /> iPhone e outras agendas
                </button>
              </li>
            </ul>
          </div>
        )}
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noreferrer" className="neu-key min-h-12 gap-2 px-4 text-[15px] font-semibold">
            <MapPin className="size-5" aria-hidden /> Como chegar
          </a>
        )}
        {restaurantWhatsapp && (
          <a href={restaurantWhatsapp} target="_blank" rel="noreferrer" className="neu-key min-h-12 gap-2 px-4 text-[15px] font-semibold">
            <MessageCircle className="size-5" aria-hidden /> WhatsApp
          </a>
        )}
      </div>

      <p className="mt-7 text-[15px] leading-relaxed text-ardosia-800">
        Precisa mudar ou cancelar? Fale com o {appName} pelo WhatsApp{config.phone ? ` ${config.phone}` : ''}.
      </p>
      <button
        type="button"
        onClick={onRestart}
        className="mt-3 min-h-11 text-[15px] font-semibold text-ardosia-950 underline underline-offset-4"
      >
        Fazer outra reserva
      </button>
      </div>
      </div>
    </div>
  );
}
