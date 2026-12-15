import { useMemo, useState } from 'react';
import AddProductSheet from './AddProductSheet.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import BottomNav from '../../components/BottomNav.jsx';
import { CATEGORIES } from './shoppingData.js';
import { useShoppingList } from './useShoppingList.js';
import './ShoppingList.css';

function buildSummary(products) {
  if (products.length === 0) return 'Tu lista está vacía.';

  const pending = products.filter((product) => !product.bought).length;

  if (pending === 0) return '¡Compra completada! Todo en el carrito.';
  if (pending === 1) return 'Te falta 1 cosa para la semana';
  return `Te faltan ${pending} cosas para la semana`;
}

export default function ShoppingList() {
  const {
    products,
    loading,
    error,
    offline,
    readOnly,
    reload,
    savingId,
    feedback,
    addProduct,
    toggleProduct,
    removeProduct
  } = useShoppingList();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const sections = useMemo(
    () =>
      CATEGORIES.map((category) => ({
        ...category,
        products: products.filter((product) => product.category === category.id)
      })).filter((section) => section.products.length > 0),
    [products]
  );

  return (
    <div className="shopping-page">
      <main className="shopping-main">
        <header className="shopping-header">
          <div className="shopping-header__top">
            <a className="shopping-back" href="/">
              <span className="material-symbols-outlined" aria-hidden="true">
                arrow_back
              </span>
              <span>Inicio</span>
            </a>

            {!readOnly && (
              <button
                className="shopping-add"
                type="button"
                onClick={() => setSheetOpen(true)}
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  add_circle
                </span>
                <span>Añadir</span>
              </button>
            )}
          </div>

          <div className="shopping-header__titles">
            <h1 className="shopping-header__title">Lista de la compra</h1>
            <p className="shopping-header__summary" aria-live="polite">
              {loading || error ? '' : buildSummary(products)}
            </p>
          </div>
        </header>

        {!offline && (
          <section
            className="shopping-banner"
            aria-label="Sugerencia del planificador"
          >
            <span
              className="shopping-banner__icon material-symbols-outlined"
              aria-hidden="true"
            >
              auto_awesome
            </span>
            <div className="shopping-banner__text">
              <p className="shopping-banner__title">Todo al día con tu menú</p>
              <p className="shopping-banner__body">
                Incluye lo que falta del planificador y lo que caduca pronto.
              </p>
            </div>
          </section>
        )}

        {offline && !error && (
          <p className="shopping-feedback" role="status">
            Copia sin conexión: puede estar desactualizada. Solo lectura.
          </p>
        )}

        {feedback && (
          <p
            className={`shopping-feedback shopping-feedback--${feedback.type}`}
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            {feedback.text}
          </p>
        )}

        {loading && (
          <p className="shopping-status" role="status">
            Cargando tu lista…
          </p>
        )}

        {!loading && error && (
          <div className="shopping-error" role="alert">
            <p className="shopping-error__text">{error}</p>
            <button
              className="shopping-error__retry"
              type="button"
              onClick={reload}
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && sections.length === 0 ? (
          <div className="shopping-empty">
            <span className="material-symbols-outlined" aria-hidden="true">
              shopping_basket
            </span>
            <p>Tu lista está vacía. Añade tu primer producto para empezar.</p>
          </div>
        ) : (
          <div id="shopping-list" className="shopping-sections">
            {sections.map((section) => (
              <section
                key={section.id}
                className="shopping-section"
                aria-labelledby={`${section.id}-heading`}
              >
                <div className="shopping-section__head">
                  <h2
                    id={`${section.id}-heading`}
                    className="shopping-section__title"
                  >
                    {section.label}
                  </h2>
                  <span className="shopping-section__count">
                    {section.products.length}{' '}
                    {section.products.length === 1 ? 'ud' : 'uds'}
                  </span>
                </div>

                <ul className="shopping-list">
                  {section.products.map((product) => (
                    <li
                      key={product.id}
                      className={`shopping-item${
                        product.bought ? ' shopping-item--bought' : ''
                      }`}
                      aria-busy={savingId === product.id}
                    >
                      {readOnly ? (
                        <span className="shopping-item__toggle">
                          <span className="shopping-item__check" aria-hidden="true">
                            {product.bought && (
                              <span className="material-symbols-outlined">
                                check
                              </span>
                            )}
                          </span>
                          <span className="shopping-item__text">
                            <span className="shopping-item__name">{product.name}</span>
                            {product.note && (
                              <span className="shopping-item__note">{product.note}</span>
                            )}
                          </span>
                        </span>
                      ) : (
                        <button
                          className="shopping-item__toggle"
                          type="button"
                          onClick={() => toggleProduct(product.id)}
                          disabled={savingId === product.id}
                          aria-pressed={product.bought}
                          aria-label={`Marcar ${product.name} como ${
                            product.bought ? 'pendiente' : 'comprado'
                          }`}
                        >
                          <span className="shopping-item__check" aria-hidden="true">
                            {product.bought && (
                              <span className="material-symbols-outlined">
                                check
                              </span>
                            )}
                          </span>
                          <span className="shopping-item__text">
                            <span className="shopping-item__name">{product.name}</span>
                            {product.note && (
                              <span className="shopping-item__note">{product.note}</span>
                            )}
                          </span>
                        </button>
                      )}

                      <span className="shopping-item__quantity">
                        {product.quantity}
                      </span>

                      {!readOnly && (
                        <button
                          className="shopping-item__delete"
                          type="button"
                          onClick={() => setProductToDelete(product)}
                          disabled={savingId === product.id}
                          aria-label={`Eliminar ${product.name}`}
                        >
                          <span
                            className="material-symbols-outlined"
                            aria-hidden="true"
                          >
                            delete
                          </span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>

      {sheetOpen && (
        <AddProductSheet
          onClose={() => setSheetOpen(false)}
          onAdd={addProduct}
        />
      )}

      {productToDelete && (
        <ConfirmDialog
          title="Eliminar producto"
          message={`¿Seguro que quieres eliminar «${productToDelete.name}» de la lista?`}
          confirmLabel="Eliminar"
          onCancel={() => setProductToDelete(null)}
          onConfirm={() => {
            const product = productToDelete;
            setProductToDelete(null);
            removeProduct(product.id);
          }}
        />
      )}

      <BottomNav active="compra" />
    </div>
  );
}
