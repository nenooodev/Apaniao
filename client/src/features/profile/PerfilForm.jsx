import { useState } from 'react';
import { usePerfil } from './usePerfil.js';
import './Perfil.css';

function FormularioPerfil({ perfil, guardando, error, guardar }) {
  const [nombre, setNombre] = useState(perfil.nombre);
  const [email, setEmail] = useState(perfil.email);

  function manejarEnvio(evento) {
    evento.preventDefault();
    guardar({ nombre, email });
  }

  return (
    <section className="perfil-card" aria-labelledby="perfil-title">
      <h1 id="perfil-title" className="perfil-title">
        Mi perfil
      </h1>

      {error && (
        <p className="perfil-error" role="alert">
          {error}
        </p>
      )}

      <form className="perfil-form" onSubmit={manejarEnvio}>
        <label className="perfil-field" htmlFor="perfil-nombre">
          <span className="perfil-label">Nombre</span>
          <input
            id="perfil-nombre"
            className="perfil-input"
            type="text"
            required
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
          />
        </label>

        <label className="perfil-field" htmlFor="perfil-email">
          <span className="perfil-label">Email</span>
          <input
            id="perfil-email"
            className="perfil-input"
            type="email"
            required
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
          />
        </label>

        <button className="perfil-submit" type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>

      <div className="perfil-alergenos">
        <h2 className="perfil-subtitle">Mis alérgenos</h2>
        {perfil.alergias?.length ? (
          <ul className="perfil-chips">
            {perfil.alergias.map((alergeno) => (
              <li className="perfil-chip" key={alergeno}>
                {alergeno}
              </li>
            ))}
          </ul>
        ) : (
          <p className="perfil-empty">Todavía no has añadido alérgenos.</p>
        )}
      </div>
    </section>
  );
}

export default function PerfilForm() {
  const { perfil, cargando, guardando, error, guardar } = usePerfil();

  return (
    <main className="perfil-page">
      {cargando || !perfil ? (
        <p role="status">Cargando perfil…</p>
      ) : (
        <FormularioPerfil
          perfil={perfil}
          guardando={guardando}
          error={error}
          guardar={guardar}
        />
      )}
    </main>
  );
}
