import { useRef, useState } from 'react';
import { useShoppingList } from './useShoppingList.js';
import './ShoppingList.css';

export default function ShoppingList() {
  const { products, addProduct, toggleProduct, removeProduct } = useShoppingList();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');
  const nameRef = useRef(null);
  const quantityRef = useRef(null);

  const pending = products.filter((product) => !product.bought).length;

  function clearErrorIfNeeded(field) {
    if (errorField === field) {
      setError('');
      setErrorField('');
    }
  }

  function handleNameChange(event) {
    setName(event.target.value);
    clearErrorIfNeeded('name');
  }

  function handleQuantityChange(event) {
    setQuantity(event.target.value);
    clearErrorIfNeeded('quantity');
  }

  function showError(field, message, ref) {
    setErrorField(field);
    setError(message);
    ref.current?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity);

    if (!trimmedName) {
      showError('name', 'El nombre del producto es obligatorio.', nameRef);
      return;
    }

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      showError(
        'quantity',
        'La cantidad debe ser un número entero mayor que 0.',
        quantityRef
      );
      return;
    }

    addProduct({ name: trimmedName, quantity: parsedQuantity });
    setName('');
    setQuantity('1');
    setError('');
    setErrorField('');
    nameRef.current?.focus();
  }

  return (
    <section className="shopping" aria-labelledby="shopping-title">
      <h2 id="shopping-title" className="shopping__title">
        Productos
      </h2>

      <form
        id="shopping-form"
        className="shopping-form"
        onSubmit={handleSubmit}
        noValidate
        aria-label="Añadir producto"
      >
        <div className="shopping-form__field">
          <label className="shopping-form__label" htmlFor="product-name">
            Producto
          </label>
          <input
            ref={nameRef}
            id="product-name"
            className="shopping-form__input"
            type="text"
            name="product-name"
            value={name}
            onChange={handleNameChange}
            maxLength={60}
            autoComplete="off"
            placeholder="Por ejemplo, arroz"
            aria-invalid={errorField === 'name'}
            aria-describedby={error ? 'shopping-form-error' : undefined}
          />
        </div>

        <div className="shopping-form__field shopping-form__field--quantity">
          <label className="shopping-form__label" htmlFor="product-quantity">
            Cantidad
          </label>
          <input
            ref={quantityRef}
            id="product-quantity"
            className="shopping-form__input"
            type="number"
            name="product-quantity"
            min="1"
            step="1"
            inputMode="numeric"
            value={quantity}
            onChange={handleQuantityChange}
            aria-invalid={errorField === 'quantity'}
            aria-describedby={error ? 'shopping-form-error' : undefined}
          />
        </div>

        <button className="shopping-form__submit" type="submit">
          Añadir
        </button>

        {error && (
          <p id="shopping-form-error" className="shopping-form__error" role="alert">
            {error}
          </p>
        )}
      </form>

      <p className="shopping__summary" aria-live="polite">
        {products.length} {products.length === 1 ? 'producto' : 'productos'} ·{' '}
        {pending} {pending === 1 ? 'pendiente' : 'pendientes'}
      </p>

      {products.length === 0 ? (
        <p className="shopping__empty">
          Tu lista está vacía. Añade el primer producto para empezar.
        </p>
      ) : (
        <ul id="shopping-list" className="shopping-list">
          {products.map((product) => (
            <li
              key={product.id}
              className={`shopping-item ${
                product.bought ? 'shopping-item--bought' : 'shopping-item--pending'
              }`}
              data-product-id={product.id}
            >
              <div className="shopping-item__info">
                <h3 className="shopping-item__name">{product.name}</h3>
                <p className="shopping-item__quantity">Cantidad: {product.quantity}</p>
              </div>

              <label className="shopping-item__status">
                <input
                  type="checkbox"
                  checked={product.bought}
                  onChange={() => toggleProduct(product.id)}
                  data-action="toggle"
                  aria-label={`Cambiar estado de ${product.name}`}
                />
                <span>{product.bought ? 'Comprado' : 'Pendiente'}</span>
              </label>

              <button
                className="shopping-item__delete"
                type="button"
                onClick={() => removeProduct(product.id)}
                data-action="delete"
                aria-label={`Eliminar ${product.name}`}
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
