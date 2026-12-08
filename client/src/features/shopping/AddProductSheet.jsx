import { useEffect, useRef, useState } from 'react';

export default function AddProductSheet({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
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

  async function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('El nombre del producto es obligatorio.');
      nameRef.current?.focus();
      return;
    }

    setSaving(true);
    setError('');

    try {
      await onAdd({
        name: trimmedName,
        quantity: quantity.trim() || '1 ud',
        note: 'Añadido ahora'
      });

      setName('');
      setQuantity('');
      setSaving(false);
      onClose();
    } catch (err) {
      setError(err.message);
      setSaving(false);
      nameRef.current?.focus();
    }
  }

  function handleNameChange(event) {
    setName(event.target.value);
    if (error) setError('');
  }

  return (
    <div
      className="shopping-sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shopping-sheet-title"
      onClick={onClose}
    >
      <div
        className="shopping-sheet__panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shopping-sheet__head">
          <h2 id="shopping-sheet-title" className="shopping-sheet__title">
            Añadir a la lista
          </h2>
          <button
            className="shopping-sheet__close"
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <form
          id="shopping-form"
          className="shopping-form"
          onSubmit={handleSubmit}
          aria-busy={saving}
          noValidate
        >
          <label className="shopping-form__field" htmlFor="product-name">
            <span className="shopping-form__label">Producto</span>
            <input
              ref={nameRef}
              id="product-name"
              className="shopping-form__input"
              type="text"
              name="product-name"
              value={name}
              onChange={handleNameChange}
              placeholder="Ej. Aguacates"
              autoComplete="off"
              maxLength={60}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'shopping-form-error' : undefined}
            />
          </label>

          <label className="shopping-form__field" htmlFor="product-quantity">
            <span className="shopping-form__label">Cantidad</span>
            <input
              id="product-quantity"
              className="shopping-form__input"
              type="text"
              name="product-quantity"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="Ej. 3 uds"
              autoComplete="off"
              maxLength={20}
            />
          </label>

          {error && (
            <p
              id="shopping-form-error"
              className="shopping-form__error"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            className="shopping-form__submit"
            type="submit"
            disabled={saving}
          >
            {saving ? 'Añadiendo…' : 'Añadir producto'}
          </button>
        </form>
      </div>
    </div>
  );
}
