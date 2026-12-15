import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();
  const registrar = useAuthStore((state) => state.registrar);
  const cargando = useAuthStore((state) => state.cargando);
  const error = useAuthStore((state) => state.error);
  const limpiarError = useAuthStore((state) => state.limpiarError);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    limpiarError();
  }, [limpiarError]);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    const user = await registrar({ nombre, email, password });
    if (user) navigate('/');
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="register-title">
        <p className="auth-eyebrow">Apañao</p>
        <h1 id="register-title" className="auth-title">
          Crea tu cuenta
        </h1>
        <p className="auth-subtitle">
          Organiza tu comida, tu despensa y tu lista de la compra.
        </p>

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={manejarEnvio}>
          <label className="auth-field">
            <span className="auth-label">Nombre</span>
            <input
              className="auth-input"
              type="text"
              name="nombre"
              autoComplete="name"
              required
              value={nombre}
              onChange={(evento) => setNombre(evento.target.value)}
            />
          </label>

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
              autoComplete="new-password"
              minLength={6}
              required
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
            />
          </label>

          <button className="auth-submit" type="submit" disabled={cargando}>
            {cargando ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-switch">
          ¿Ya tienes cuenta? <a href="/login">Inicia sesión</a>
        </p>
      </section>
    </main>
  );
}
