import React, { useEffect, useRef } from 'react';
import { MessageCircle, Phone, UserRound, X } from 'lucide-react';
import { longDateLabel, pessoasLabel, shortDateLabel, telLink, whatsappLink } from '../../services/agenda';
import { StatusPill, actionsFor, toneClass } from './status';

/** Detalhes de uma reserva, com todas as mudanças de status. Usa o <dialog> nativo: Esc fecha e o foco fica preso. */
export default function ReservaDialog({ booking, onClose, onStatus, onGuest }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (booking && !dialog.open) dialog.showModal();
    if (!booking && dialog.open) dialog.close();
  }, [booking]);

  const wa = booking && whatsappLink(booking.telefone, `Olá, ${booking.nome?.split(' ')[0] || ''}! Aqui é do Marcianos, sobre sua reserva de ${shortDateLabel(booking.data)} às ${booking.horario}.`);
  const tel = booking && telLink(booking.telefone);

  return (
    <dialog
      ref={ref}
      className="panel-dialog m-auto"
      aria-labelledby="reserva-dialog-title"
      onClose={onClose}
      onClick={(e) => {
        // Clique fora da janela fecha
        if (e.target === ref.current) ref.current.close();
      }}
    >
      {booking && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id="reserva-dialog-title" className="text-[24px] font-semibold leading-tight tracking-[-0.02em]">
                {booking.nome || 'Nome não informado'}
              </h2>
              <p className="mt-1 text-[15px] text-ardosia-800">
                {longDateLabel(booking.data)} às {booking.horario}
              </p>
            </div>
            <button type="button" onClick={() => ref.current.close()} className="panel-btn size-10 shrink-0 px-0" aria-label="Fechar">
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <dl className="panel-well mt-5 grid grid-cols-2 gap-4 p-5 text-[15px]">
            <div>
              <dt className="text-[13px] text-ardosia-800">Status</dt>
              <dd className="mt-1">
                <StatusPill status={booking.status} />
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-ardosia-800">Pessoas</dt>
              <dd className="mt-1 text-[17px] font-semibold">{pessoasLabel(booking.pessoas)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[13px] text-ardosia-800">WhatsApp</dt>
              <dd className="mt-1 text-[17px] font-semibold">{booking.telefone || 'Não informado'}</dd>
            </div>
            {booking.observacoes && (
              <div className="col-span-2">
                <dt className="text-[13px] text-ardosia-800">Observação</dt>
                <dd className="mt-1">{booking.observacoes}</dd>
              </div>
            )}
          </dl>

          {(wa || tel || onGuest) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {onGuest && booking.telefone && (
                <button
                  type="button"
                  className="panel-btn"
                  onClick={() => {
                    const phone = booking.telefone;
                    ref.current.close();
                    onGuest(phone);
                  }}
                >
                  <UserRound className="size-4" aria-hidden /> Ver cliente
                </button>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noreferrer" className="panel-btn panel-btn-soft">
                  <MessageCircle className="size-4" aria-hidden /> Conversar no WhatsApp
                </a>
              )}
              {tel && (
                <a href={tel} className="panel-btn">
                  <Phone className="size-4" aria-hidden /> Ligar
                </a>
              )}
            </div>
          )}

          <span className="neu-groove mt-6" aria-hidden />
          <div className="pt-5">
            <p className="text-[15px] font-semibold">Mudar status</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {actionsFor(booking).map((action) => (
                <button
                  key={action.status + action.label}
                  type="button"
                  className={`panel-btn ${toneClass[action.tone]}`}
                  onClick={() => {
                    onStatus(booking, action.status);
                    ref.current.close();
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[13px] text-ardosia-800">Cancelar não apaga a reserva: ela continua no histórico e pode ser reativada.</p>
          </div>
        </div>
      )}
    </dialog>
  );
}
