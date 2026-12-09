import React, { useEffect, useState } from 'react';
import { Clock, MapPin, Phone } from 'lucide-react';
import ReservaWidget from '../components/reserva/ReservaWidget';
import { getAgendaConfig } from '../services/api';
import { telLink } from '../services/agenda';
import aiConfig from '../../ai_config.json';

/** Toque em relevo: a tecla afunda e volta, inteira, mesmo num toque rápido (o :active some antes de dar para ver). */
function tapKey(event) {
  const key = event.target.closest?.('.neu-key, .neu-primary');
  if (!key || key.disabled) return;
  key.classList.remove('neu-tap');
  void key.offsetWidth; // reinicia a animação em toques seguidos
  key.classList.add('neu-tap');
}

function endTap(event) {
  if (event.animationName === 'neu-tap') event.target.classList.remove('neu-tap');
}

/** Página pública de reserva: o widget, e embaixo o essencial para chegar ao Marcianos. */
function BookingPage() {
  const [info, setInfo] = useState({
    app_name: aiConfig.app_name,
    address: aiConfig.address,
    phone: aiConfig.phone,
  });

  useEffect(() => {
    document.title = `Reserve sua mesa · ${aiConfig.app_name || 'Marcianos'}`;
    getAgendaConfig()
      .then((cfg) => setInfo({ app_name: cfg.app_name, address: cfg.address, phone: cfg.phone }))
      .catch(() => {});
  }, []);

  return (
    <div className="neu-root min-h-dvh" onPointerDown={tapKey} onAnimationEnd={endTap}>
      <main>
        <ReservaWidget />
      </main>
      <footer className="mx-auto w-full max-w-[1120px] px-5 pb-10 pt-2 text-[15px] text-ardosia-800 sm:px-8">
        <span className="neu-groove" aria-hidden />
        <ul className="flex flex-col gap-x-10 gap-y-2 pt-6 lg:flex-row lg:flex-wrap">
          {info.address && (
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{info.address}</span>
            </li>
          )}
          {aiConfig.working_hours && (
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{aiConfig.working_hours}</span>
            </li>
          )}
          {info.phone && (
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0" aria-hidden />
              <a href={telLink(info.phone)} className="underline underline-offset-4 hover:text-ardosia-950">
                {info.phone}
              </a>
            </li>
          )}
        </ul>
        <p className="mt-6 text-[13px]">© {new Date().getFullYear()} {info.app_name || 'Marcianos'}</p>
      </footer>
    </div>
  );
}

export default BookingPage;
