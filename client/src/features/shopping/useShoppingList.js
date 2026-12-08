import { useState } from 'react';
import { DEFAULT_CATEGORY } from './shoppingData.js';

let nextId = 1;

/**
 * Estado local de la lista de la compra.
 * Antonio sustituirá el interior de estas funciones por las llamadas
 * a /api/v1/shopping-lists. La pantalla no necesita cambiar.
 *
 * Producto: { id, name, quantity, note, category, bought }
 */
export function useShoppingList() {
  const [products, setProducts] = useState([]);

  function addProduct({
    name,
    quantity = '1 ud',
    note = '',
    category = DEFAULT_CATEGORY
  }) {
    const product = {
      id: `local-${nextId}`,
      name,
      quantity,
      note,
      category,
      bought: false
    };

    nextId += 1;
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
