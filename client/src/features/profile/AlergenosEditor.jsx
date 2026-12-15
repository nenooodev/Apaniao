import { useState } from 'react';

/** Selector del catálogo y chips editables de los alérgenos del usuario. */
export function AlergenosEditor({
  catalogo,
  alergias,
  error,
  onAnadir,
  onQuitar
}) {
  const [seleccionado, setSeleccionado] = useState('');
  const disponibles = catalogo.filter(
    ({ codigo }) => !alergias.includes(codigo)
  );
  const etiquetas = new Map(
    catalogo.map(({ codigo, etiqueta }) => [codigo, etiqueta])
  );

  function manejarEnvio(evento) {
    evento.preventDefault();
    if (!seleccionado) return;
    onAnadir(seleccionado);
    setSeleccionado('');
  }

  return (
    <div className="perfil-alergenos">
      <h2 className="perfil-subtitle">Mis alérgenos</h2>

      {error && (
        <p className="perfil-error" role="alert">
          {error}
        </p>
      )}

      <form className="perfil-alergenos-form" onSubmit={manejarEnvio}>
        <label className="perfil-field" htmlFor="perfil-alergeno">
          <span className="perfil-label">Añadir alérgeno</span>
          <select
            id="perfil-alergeno"
            className="perfil-select"
            value={seleccionado}
            onChange={(evento) => setSeleccionado(evento.target.value)}
          >
            <option value="">Selecciona un alérgeno</option>
            {disponibles.map(({ codigo, etiqueta }) => (
              <option key={codigo} value={codigo}>
                {etiqueta}
              </option>
            ))}
          </select>
        </label>
        <button className="perfil-button" type="submit" disabled={!seleccionado}>
          Añadir
        </button>
      </form>

      {alergias.length > 0 ? (
        <ul className="perfil-chips" aria-label="Alérgenos añadidos">
          {alergias.map((alergeno) => {
            const etiqueta = etiquetas.get(alergeno) ?? alergeno;
            return (
              <li className="perfil-chip" key={alergeno}>
                {etiqueta}
                <button
                  className="perfil-chip-remove"
                  type="button"
                  aria-label={`Quitar ${etiqueta}`}
                  onClick={() => onQuitar(alergeno)}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="perfil-empty">Todavía no has añadido alérgenos.</p>
      )}
    </div>
  );
}
