import React, { useEffect, useId, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, TriangleAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import logo from '../logo.png';

function LoginPage() {
  const uid = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const { user, loading, login, loginDev } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const target = location.state?.from || '/admin';

  useEffect(() => {
    document.title = 'Entrar no painel · Marcianos';
  }, []);

  if (!loading && user) return <Navigate to={target} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Digite o e-mail e a senha do painel.');
      return;
    }
    setSending(true);
    setError('');
    const message = await login(email.trim(), password);
    setSending(false);
    if (message) {
      setError(message);
      return;
    }
    navigate(target, { replace: true });
  };

  return (
    <div className="neu-root panel-root grid min-h-dvh place-items-center px-4 py-10">
      <main className="w-full max-w-[400px]">
        <div className="mb-8 flex items-center gap-3">
          <img src={logo} alt="" width="48" height="48" className="size-12 rounded-[14px] object-cover shadow-[var(--neu-raise-sm)]" />
          <div>
            <p className="text-[17px] font-semibold leading-tight text-ardosia-950">Marcianos</p>
            <p className="text-[14px] text-ardosia-800">Painel de reservas</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="neu-card p-6 sm:p-7">
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.02em] text-ardosia-950">Entrar no painel</h1>
          <p className="mt-1 text-[15px] text-ardosia-800">Entre com o e-mail e a senha do dono do Marcianos.</p>

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor={`${uid}-email`} className="mb-2 block text-[14px] font-medium text-ardosia-950">
                E-mail
              </label>
              <input
                id={`${uid}-email`}
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="neu-field"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${uid}-error` : undefined}
              />
            </div>
            <div>
              <label htmlFor={`${uid}-password`} className="mb-2 block text-[14px] font-medium text-ardosia-950">
                Senha
              </label>
              <input
                id={`${uid}-password`}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="neu-field"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${uid}-error` : undefined}
              />
            </div>
          </div>

          {error && (
            <p id={`${uid}-error`} role="alert" className="mo-drop mt-4 flex items-start gap-2 text-sm font-semibold text-ardosia-950">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {error}
            </p>
          )}

          <button type="submit" disabled={sending} className="neu-primary mt-7 h-14 w-full text-[16px] font-semibold">
            {sending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {sending ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className="panel-well mt-8 p-5 text-sm text-ardosia-800">
            <p>
              <strong className="font-semibold text-ardosia-950">Só no computador de desenvolvimento:</strong> entre sem senha para testar o painel. Este botão não
              existe no site publicado.
            </p>
            <button
              type="button"
              onClick={() => {
                loginDev();
                navigate(target, { replace: true });
              }}
              className="panel-btn mt-4"
            >
              Entrar em modo de desenvolvimento
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default LoginPage;
