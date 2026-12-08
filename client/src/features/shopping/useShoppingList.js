import { useState } from 'react';

// Datos de ejemplo para revisar la pantalla sin API.
// Antonio sustituirá este estado local por las llamadas a /api/v1/shopping-lists.
const PRODUCTOS_INICIALES = [
  { id: 'demo-1', name: 'Leche entera', quantity: 2, bought: false },
  { id: 'demo-2', name: 'Pan de molde', quantity: 1, bought: true },
  { id: 'demo-3', name: 'Tomates', quantity: 6, bought: false }
];

let siguienteId = 4;

export function useShoppingList() {
  const [products, setProducts] = useState(PRODUCTOS_INICIALES);

  function addProduct({ name, quantity }) {
    const product = {
      id: `demo-${siguienteId}`,
      name,
      quantity,
      bought: false
    };
    siguienteId += 1;
    setProducts((current) => [...current, product]);
  }

  function toggleProduct(id) {
    setProducts((current) =>
      current.map((product) =>
        product.id === id ? { ...product, bought: !product.bought } : product
      )
    );
  }

  function removeProduct(id) {
    setProducts((current) => current.filter((product) => product.id !== id));
  }

  return { products, addProduct, toggleProduct, removeProduct };
}
