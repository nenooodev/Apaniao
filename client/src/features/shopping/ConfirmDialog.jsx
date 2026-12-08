import { useEffect, useRef } from 'react';

/**
 * Dialogo de confirmacion para acciones destructivas.
 * Reutiliza los estilos de la hoja inferior de la pantalla.
 */
export default function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onCancel();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div className="shopping-sheet" onClick={onCancel}>
      <div
        className="shopping-sheet__panel shopping-confirm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shopping-confirm-title"
        aria-describedby="shopping-confirm-message"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shopping-sheet__head">
          <h2 id="shopping-confirm-title" className="shopping-sheet__title">
            {title}
          </h2>
        </div>

        <p id="shopping-confirm-message" className="shopping-confirm__text">
          {message}
        </p>

        <div className="shopping-confirm__actions">
          <button
            ref={cancelRef}
            type="button"
            className="shopping-confirm__cancel"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="shopping-confirm__delete"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
