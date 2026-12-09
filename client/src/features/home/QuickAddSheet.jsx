import { useEffect, useRef, useState } from 'react';
import { TUPPER_STATUSES } from './homeData.js';

export default function QuickAddSheet({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState('ready');
  const [servings, setServings] = useState('2');
  const [error, setError] = useState('');
  const nameRef = useRef(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('El nombre del plato es obligatorio.');
      nameRef.current?.focus();
      return;
    }

    onAdd({
      name: trimmedName,
      status,
      servings: Number(servings) || 1
    });

    onClose();
  }

  return (
    <div
      className="home-sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="home-sheet-title"
      onClick={onClose}
    >
      <div
        className="home-sheet__panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="home-sheet__head">
          <h2 id="home-sheet-title" className="home-sheet__title">
            Añadir comida rápida
          </h2>
          <button
            className="home-sheet__close"
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form className="home-form" onSubmit={handleSubmit} noValidate>
          <label className="home-form__field" htmlFor="tupper-name">
            <span className="home-form__label">Nombre del plato</span>
            <input
              ref={nameRef}
              id="tupper-name"
              className="home-form__input"
              type="text"
              name="tupper-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (error) setError('');
              }}
              placeholder="Ej. Arroz con verduras"
              autoComplete="off"
              maxLength={60}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'home-form-error' : undefined}
            />
          </label>

          <div className="home-form__row">
            <label className="home-form__field" htmlFor="tupper-status">
              <span className="home-form__label">Estado</span>
              <select
                id="tupper-status"
                className="home-form__input"
                name="tupper-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                {TUPPER_STATUSES.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="home-form__field" htmlFor="tupper-servings">
              <span className="home-form__label">Raciones</span>
              <input
                id="tupper-servings"
                className="home-form__input home-form__input--number"
                type="number"
                name="tupper-servings"
                min="1"
                max="10"
                value={servings}
                onChange={(event) => setServings(event.target.value)}
              />
            </label>
          </div>

          {error && (
            <p id="home-form-error" className="home-form__error" role="alert">
              {error}
            </p>
          )}

          <button className="home-form__submit" type="submit">
            Guardar tupper
          </button>
        </form>
      </div>
    </div>
  );
}
