import React, { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ExternalLink, Loader2, LogOut, TriangleAlert, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePainel } from '../components/painel/usePainel';
import HojeView from '../components/painel/HojeView';
import SemanaView from '../components/painel/SemanaView';
import ConfigView from '../components/painel/ConfigView';
import HistoricoView from '../components/painel/HistoricoView';
// O Dashboard (e a biblioteca de gráficos) só carrega quando o dono abre a aba
const DashboardView = lazy(() => import('../components/painel/dashboard/DashboardView'));
import ReservaDialog from '../components/painel/ReservaDialog';
import GuestDialog from '../components/painel/GuestDialog';
import logo from '../logo.png';

// Duas famílias: o serviço (Hoje, Semana, Dashboard) e a gestão (Configurações, Histórico), separadas por um sulco
const TABS = [
  { id: 'hoje', label: 'Hoje' },
  { id: 'semana', label: 'Semana' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'config', label: 'Configurações', startsGroup: true },
  { id: 'historico', label: 'Histórico' },
];

/** Painel do dono: a noite de serviço primeiro; semana, configurações e histórico nas abas. */
function AdminDashboard() {
  const { logout, isDevSession } = useAuth();
  const painel = usePainel();
  const { bookings, config, loading, loadError, usingDb, logs, toasts, dismissToast, changeStatus, saveConfig, reload } = painel;

  const [tab, setTab] = useState('hoje');
  const [selected, setSelected] = useState(null);
  const [guestPhone, setGuestPhone] = useState(null);
  const [configDirty, setConfigDirty] = useState(false);
  const [pendingTab, setPendingTab] = useState(null);
  const leaveRef = useRef(null);
  const tabRefs = useRef({});
  const tabListRef = useRef(null);
  // A peça escura das abas desliza até a aba escolhida (em vez de pular de uma para outra)
  const [thumb, setThumb] = useState(null);
  useLayoutEffect(() => {
    const place = () => {
      const el = tabRefs.current[tab];
      if (el) setThumb((prev) => ({ x: el.offsetLeft, w: el.offsetWidth, moved: prev !== null }));
    };
    place();
    const ro = new ResizeObserver(place);
    if (tabListRef.current) ro.observe(tabListRef.current);
    return () => ro.disconnect();
  }, [tab]);

  useEffect(() => {
    document.title = 'Painel de reservas · Marcianos';
  }, []);

  // A reserva aberta acompanha as mudanças (status alterado, tempo real)
  const selectedBooking = selected ? bookings.find((b) => b.id === selected.id) || selected : null;

  const goTo = (next) => {
    if (next === tab) return;
    if (tab === 'config' && configDirty) {
      setPendingTab(next);
      leaveRef.current?.showModal();
      return;
    }
    setTab(next);
  };

  // Setas do teclado entre as abas, como num grupo de abas nativo
  const onTabKey = (e, index) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = TABS[(index + delta + TABS.length) % TABS.length].id;
    goTo(next);
    tabRefs.current[next]?.focus();
  };

  const handleDirty = useCallback((d) => setConfigDirty(d), []);

  return (
    <div className="neu-root panel-root min-h-dvh">
      {isDevSession && (
        <p className="bg-ardosia-900 px-4 py-2 text-center text-sm font-medium text-ardosia-200">
          Modo de desenvolvimento: você entrou sem senha. No site publicado, o painel pede e-mail e senha.
        </p>
      )}

      <header>
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <img src={logo} alt="" width="44" height="44" className="size-11 rounded-[14px] object-cover shadow-[var(--neu-raise-sm)]" />
            <div className="min-w-0">
              <p className="text-[17px] font-semibold leading-tight text-ardosia-950">{config?.app_name || 'Marcianos'}</p>
              <p className="truncate text-[14px] text-ardosia-800">Painel de reservas</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" target="_blank" rel="noreferrer" className="panel-btn hidden sm:inline-flex">
              <ExternalLink className="size-4" aria-hidden /> Página de reserva
            </a>
            <button type="button" className="panel-btn" onClick={logout}>
              <LogOut className="size-4" aria-hidden /> Sair
            </button>
          </div>
        </div>

        <nav className="mx-auto max-w-[1240px] px-5 pb-2 sm:px-8" aria-label="Seções do painel">
          <div ref={tabListRef} role="tablist" aria-label="Seções do painel" data-sliding={thumb ? '' : undefined} className="panel-tabs scroll-row relative flex gap-0.5 overflow-x-auto sm:inline-flex sm:gap-1">
            {thumb && (
              <span
                className="panel-tabs-thumb"
                data-moved={thumb.moved ? '' : undefined}
                style={{ transform: `translateX(${thumb.x}px)`, width: thumb.w }}
                aria-hidden
              />
            )}
            {TABS.map((t, i) => (
              <React.Fragment key={t.id}>
              {t.startsGroup && <span className="panel-tabs-divider" aria-hidden />}
              <button
                ref={(el) => (tabRefs.current[t.id] = el)}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => goTo(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                className="panel-btn relative shrink-0 px-2.5 sm:px-5 sm:text-[15px]"
              >
                {t.label}
                {t.id === 'config' && configDirty && (
                  <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-current" aria-label="(alterações não salvas)" />
                )}
              </button>
              </React.Fragment>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 pb-10 pt-6 sm:px-8">
        {loading ? (
          <p className="flex items-center gap-2 text-[15px] text-ardosia-800" role="status">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Carregando as reservas…
          </p>
        ) : loadError || !config ? (
          <div role="alert" className="neu-card mo-drop p-5 sm:p-6">
            <p className="flex items-center gap-2 text-[17px] font-semibold"><TriangleAlert className="size-5 shrink-0" aria-hidden />Não foi possível carregar as reservas.</p>
            <p className="mt-1 text-[15px] text-ardosia-800">Confira a internet e tente de novo.</p>
            <button type="button" className="panel-btn mt-4" onClick={reload}>
              Tentar de novo
            </button>
          </div>
        ) : (
          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={-1}>
            {tab === 'hoje' && <HojeView bookings={bookings} config={config} onStatus={changeStatus} onOpen={setSelected} />}
            {tab === 'semana' && <SemanaView bookings={bookings} config={config} onOpen={setSelected} />}
            {tab === 'dashboard' && (
              <Suspense
                fallback={
                  <p className="flex items-center gap-2 text-[15px] text-ardosia-800" role="status">
                    <Loader2 className="size-4 animate-spin" aria-hidden /> Carregando o dashboard…
                  </p>
                }
              >
                <DashboardView bookings={bookings} config={config} onGuest={setGuestPhone} />
              </Suspense>
            )}
            {tab === 'config' && <ConfigView config={config} usingDb={usingDb} onSave={saveConfig} onDirtyChange={handleDirty} />}
            {tab === 'historico' && <HistoricoView logs={logs} />}
          </div>
        )}
      </main>

      <ReservaDialog booking={selectedBooking} onClose={() => setSelected(null)} onStatus={changeStatus} onGuest={setGuestPhone} />
      <GuestDialog
        bookings={bookings}
        phone={guestPhone}
        appName={config?.app_name || 'Marcianos'}
        onClose={() => setGuestPhone(null)}
        onOpenBooking={(b) => {
          setGuestPhone(null);
          setSelected(b);
        }}
      />

      <dialog ref={leaveRef} className="panel-dialog m-auto" aria-labelledby="leave-title" onClose={() => setPendingTab(null)}>
        <div className="p-6">
          <h2 id="leave-title" className="text-[24px] font-semibold leading-tight tracking-[-0.02em]">
            Sair sem salvar?
          </h2>
          <p className="mt-2 text-[15px] text-ardosia-800">As alterações nas configurações ainda não foram salvas e vão se perder.</p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" className="panel-btn" onClick={() => leaveRef.current.close()}>
              Continuar editando
            </button>
            <button
              type="button"
              className="panel-btn panel-btn-danger"
              onClick={() => {
                const next = pendingTab;
                setConfigDirty(false);
                leaveRef.current.close();
                if (next) setTab(next);
              }}
            >
              Sair sem salvar
            </button>
          </div>
        </div>
      </dialog>

      {/* Avisos: confirmação de cada ação, com desfazer */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 px-3 pb-[max(16px,env(safe-area-inset-bottom))]" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : 'status'}
            className={`panel-toast panel-plate pointer-events-auto flex w-full max-w-[520px] items-center gap-3 px-4 py-3 ${tab === 'config' && configDirty ? 'mb-20' : ''}`}
          >
            {t.tone === 'error' && <TriangleAlert className="size-5 shrink-0" aria-hidden />}
            <p className={`min-w-0 flex-1 text-[15px] ${t.tone === 'error' ? 'font-semibold' : ''}`}>{t.message}</p>
            {t.action && (
              <button
                type="button"
                className="panel-btn"
                onClick={() => {
                  t.action.run();
                  dismissToast(t.id);
                }}
              >
                {t.action.label}
              </button>
            )}
            <button type="button" className="grid size-9 place-items-center rounded-[12px] transition-colors hover:bg-ardosia-800" onClick={() => dismissToast(t.id)} aria-label="Fechar aviso">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;
