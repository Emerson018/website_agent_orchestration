import React from 'react';
import { GRUPO_GRANDE, STATUS } from '../../services/agenda';

/** Status sempre com a palavra. O tom vem da ardósia (.st-pill): confirmada afundada e cheia,
 *  chegou na tinta escura, pré-reserva em relevo, não veio e cancelada cavadas na superfície. */
export function StatusPill({ status, className = '' }) {
  const known = Object.values(STATUS).includes(status) ? status : STATUS.CONFIRMADA;
  return (
    <span data-status={known} className={`st-pill ${className}`}>
      {status}
    </span>
  );
}

/** O que o dono pode fazer a partir de cada status. A primeira ação é a principal. */
export function actionsFor(booking) {
  switch (booking.status) {
    case STATUS.PRE_RESERVA:
      return [
        { status: STATUS.CONFIRMADA, label: 'Confirmar', tone: 'confirm' },
        { status: STATUS.CANCELADA, label: 'Cancelar', tone: 'danger' },
      ];
    case STATUS.CONFIRMADA:
      return [
        { status: STATUS.CHEGOU, label: 'Chegou', tone: 'primary' },
        { status: STATUS.NAO_VEIO, label: 'Não veio', tone: 'ghost' },
        { status: STATUS.CANCELADA, label: 'Cancelar', tone: 'danger' },
      ];
    case STATUS.CHEGOU:
    case STATUS.NAO_VEIO:
      return [{ status: STATUS.CONFIRMADA, label: 'Voltar para confirmada', tone: 'ghost' }];
    case STATUS.CANCELADA:
      return [
        {
          status: booking.pessoas >= GRUPO_GRANDE ? STATUS.PRE_RESERVA : STATUS.CONFIRMADA,
          label: 'Reativar reserva',
          tone: 'ghost',
        },
      ];
    default:
      return [];
  }
}

export const toneClass = {
  primary: 'panel-btn-primary',
  confirm: 'panel-btn-confirm',
  soft: 'panel-btn-soft',
  ghost: '',
  danger: 'panel-btn-danger',
};
