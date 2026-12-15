import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore.js';
import {
  listarUsuarios,
  cambiarRol,
  cambiarEstado
} from '../api/adminUsers.js';
import './Admin.css';

export default function Admin() {
  const user = useAuthStore((state) => state.user);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    let activo = true;

    listarUsuarios()
      .then(({ users }) => {
        if (!activo) return;
        setUsuarios(users);
      })
      .catch((err) => {
        if (!activo) return;
        setAviso({ tipo: 'error', texto: err.message });
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  async function manejarRol(usuario, rol) {
    try {
      await cambiarRol(usuario.id, rol);
      const { users } = await listarUsuarios();
      setUsuarios(users);
      setAviso({ tipo: 'estado', texto: 'Rol actualizado' });
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
    }
  }

  async function manejarEstado(usuario) {
    try {
      await cambiarEstado(usuario.id, !usuario.activo);
      const { users } = await listarUsuarios();
      setUsuarios(users);
      setAviso({ tipo: 'estado', texto: 'Estado actualizado' });
    } catch (err) {
      setAviso({ tipo: 'error', texto: err.message });
    }
  }

  return (
    <section className="admin-page" aria-labelledby="admin-title">
      <header className="admin-header">
        <p className="admin-eyebrow">Gestión de usuarios</p>
        <h1 id="admin-title" className="admin-title">
          Administración
        </h1>
      </header>

      {cargando && <p role="status">Cargando usuarios…</p>}

      {aviso && (
        <p
          className={`admin-aviso admin-aviso--${aviso.tipo}`}
          role={aviso.tipo === 'error' ? 'alert' : 'status'}
        >
          {aviso.texto}
        </p>
      )}

      {!cargando && usuarios.length === 0 && <p>No hay usuarios.</p>}

      <ul className="admin-list">
        {usuarios.map((usuario) => {
          const esPropio = usuario.id === user.id;
          return (
            <li key={usuario.id} className="admin-row">
              <div className="admin-row__datos">
                <span className="admin-row__nombre">{usuario.nombre}</span>
                <span className="admin-row__email">{usuario.email}</span>
              </div>
              <div className="admin-row__acciones">
                <select
                  className="admin-row__rol"
                  aria-label={`Rol de ${usuario.nombre}`}
                  value={usuario.rol}
                  disabled={esPropio}
                  onChange={(event) => manejarRol(usuario, event.target.value)}
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
                <button
                  className="admin-row__estado"
                  type="button"
                  disabled={esPropio}
                  onClick={() => manejarEstado(usuario)}
                >
                  {usuario.activo ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
