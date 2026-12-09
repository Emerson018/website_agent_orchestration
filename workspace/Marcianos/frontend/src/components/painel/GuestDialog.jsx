import React, { useEffect, useMemo, useRef } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { guestProfile } from '../../services/dashboard';
import { pessoasLabel, shortDateLabel, whatsappLink } from '../../services/agenda';
import { StatusPill } from './status';
import { formatNum } from './dashboard/format';

/** Ficha do Cliente da Reserva: quem é, quantas vezes veio e todas as reservas, numa janela de vidro. */
export default function GuestDialog({ bookings, phone, appName = 'Marcianos', onClose, onOpenBooking }) {
  const ref = useRef(null);
  const profile = useMemo(() => (phone ? guestProfile(bookings, phone, new Date()) : null), [bookings, phone]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (profile && !dialog.open) dialog.showModal();
    if (!profile && dialog.open) dialog.close();
  }, [profile]);

  const wa = profile && whatsappLink(profile.telefone, `Olá, ${profile.nome?.split(' ')[0] || ''}! Aqui é do ${appName}.`);

  return (
    <dialog
      ref={ref}
      className="panel-dialog glass-dialog m-auto"
      aria-labelledby="guest-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
    >
      {profile && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[14px] font-medium text-ardosia-800">Cliente</p>
              <h2 id="guest-dialog-title" className="mt-0.5 text-[24px] font-semibold leading-tight tracking-[-0.02em]">
                {profile.nome || 'Nome não informado'}
              </h2>
              <p className="mt-1 text-[15px] tabular-nums text-ardosia-800">{profile.telefone}</p>
            </div>
            <button type="button" onClick={() => ref.current.close()} className="panel-btn size-10 shrink-0 px-0" aria-label="Fechar">
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-3">
            <Stat label="Visitas" value={profile.visitas} />
            <Stat label="Faltas" value={profile.faltas} tone={profile.faltas ? 'text-tone-vermelho' : ''} />
            <Stat label="Cancelamentos" value={profile.cancelamentos} />
            <Stat label="Grupo médio" value={profile.mediaPessoas === null ? '—' : formatNum(profile.mediaPessoas)} />
            <Stat label="Primeira visita" value={profile.primeiraVisita ? shortDateLabel(profile.primeiraVisita) : '—'} small />
            <Stat label="Última visita" value={profile.ultimaVisita ? shortDateLabel(profile.ultimaVisita) : '—'} small />
          </dl>

          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="panel-btn mt-5">
              <MessageCircle className="size-4" aria-hidden /> Conversar no WhatsApp
            </a>
          )}

          <span className="neu-groove mt-6" aria-hidden />
          <h3 className="pt-5 text-[15px] font-semibold">
            Reservas <span className="font-normal text-ardosia-800">· {profile.reservas.length}</span>
          </h3>
          <ul className="mt-3 max-h-[40dvh] space-y-2 overflow-y-auto pr-1">
            {profile.reservas.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => onOpenBooking?.(r)}
                  className="panel-week-item flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left text-[14px]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold tabular-nums">
                      {shortDateLabel(r.data)} às {r.horario}
                    </span>
                    <span className="block text-[13px] text-ardosia-800">{pessoasLabel(r.pessoas)}</span>
                  </span>
                  <StatusPill status={r.status} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </dialog>
  );
}

function Stat({ label, value, tone = '', small = false }) {
  return (
    <div className="glass-panel px-3 py-2.5">
      <dt className="text-[12px] font-medium text-ardosia-800">{label}</dt>
      <dd className={`mt-1 font-semibold tabular-nums ${small ? 'text-[15px]' : 'text-[22px] leading-none'} ${tone || 'text-ardosia-950'}`}>{value}</dd>
    </div>
  );
}
