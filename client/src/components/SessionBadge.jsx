import { useAuthStore } from '../store/authStore.js';
import './SessionBadge.css';

export default function SessionBadge() {
  const user = useAuthStore((state) => state.user);
  const cargando = useAuthStore((state) => state.cargando);
  const cerrarSesion = useAuthStore((state) => state.cerrarSesion);

  if (!user) {
    return (
      <a className="session-badge session-badge--entrar" href="/login">
        <span className="material-symbols-outlined" aria-hidden="true">
          account_circle
        </span>
        <span>Entrar</span>
      </a>
    );
  }

  return (
    <div className="session-badge">
      <span className="material-symbols-outlined" aria-hidden="true">
        account_circle
      </span>
      <span className="session-badge__name">{user.nombre}</span>
      <a className="session-badge__perfil" href="/perfil">
        <span className="material-symbols-outlined" aria-hidden="true">
          person
        </span>
        <span>Mi perfil</span>
      </a>
      {user.rol === 'admin' && (
        <a className="session-badge__admin" href="/admin">
          <span className="material-symbols-outlined" aria-hidden="true">
            admin_panel_settings
          </span>
          <span>Administración</span>
        </a>
      )}
      <button
        className="session-badge__logout"
        type="button"
        onClick={cerrarSesion}
        disabled={cargando}
      >
        Salir
      </button>
    </div>
  );
}
