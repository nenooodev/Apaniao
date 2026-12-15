import { useState } from 'react';
import { usePerfil } from './usePerfil.js';
import { AlergenosEditor } from './AlergenosEditor.jsx';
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

        <button className="perfil-button" type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </section>
  );
}

/** Página de perfil: datos personales y edición del catálogo de alérgenos. */
export default function PerfilForm() {
  const {
    perfil,
    catalogo,
    cargando,
    guardando,
    error,
    errorAlergenos,
    guardar,
    anadir,
    quitar
  } = usePerfil();

  if (cargando) {
    return <main className="perfil-page">Cargando perfil…</main>;
  }

  if (!perfil) {
    return (
      <main className="perfil-page">
        <p className="perfil-error" role="alert">
          {error || 'No se pudo cargar el perfil'}
        </p>
      </main>
    );
  }

  return (
    <main className="perfil-page">
      <FormularioPerfil
        perfil={perfil}
        guardando={guardando}
        error={error}
        guardar={guardar}
      />
      <AlergenosEditor
        catalogo={catalogo}
        alergias={perfil.alergias ?? []}
        error={errorAlergenos}
        onAnadir={anadir}
        onQuitar={quitar}
      />
    </main>
  );
}
