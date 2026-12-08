import ShoppingList from '../features/shopping/ShoppingList.jsx';

export default function ShoppingListPage() {
  return (
    <main className="shopping-page">
      <header className="shopping-header">
        <p className="shopping-header__eyebrow">Apañao</p>
        <h1 className="shopping-header__title">Lista de la compra</h1>
        <p className="shopping-header__subtitle">
          Añade lo que falta y marca lo que ya tienes en el carrito.
        </p>
      </header>

      <ShoppingList />
    </main>
  );
}
