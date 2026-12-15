import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const iniciarSesion = useAuthStore((state) => state.iniciarSesion);
  const cargando = useAuthStore((state) => state.cargando);
  const error = useAuthStore((state) => state.error);
  const limpiarError = useAuthStore((state) => state.limpiarError);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    limpiarError();
  }, [limpiarError]);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    const user = await iniciarSesion({ email, password });
    if (user) navigate('/');
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-title">
        <p className="auth-eyebrow">Apañao</p>
        <h1 id="login-title" className="auth-title">
          Inicia sesión
        </h1>
        <p className="auth-subtitle">
          Vuelve a tu comida, tu despensa y tu lista de la compra.
        </p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={manejarEnvio}>
          <label className="auth-field">
            <span className="auth-label">Email</span>
            <input
              className="auth-input"
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
            />
          </label>

          <label className="auth-field">
            <span className="auth-label">Contraseña</span>
            <input
              className="auth-input"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
            />
          </label>

          <button className="auth-submit" type="submit" disabled={cargando}>
            {cargando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>

        <p className="auth-switch">
          ¿Todavía no tienes cuenta? <a href="/registro">Regístrate</a>
        </p>
      </section>
    </main>
  );
}
