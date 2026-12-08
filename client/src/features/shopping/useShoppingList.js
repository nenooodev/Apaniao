import { useEffect, useState } from 'react';
import {
  actualizarComprado,
  crearProducto,
  eliminarProducto,
  fetchListaCompra
} from '../../api/listaCompra.js';
import { mapearProducto, parseCantidad } from './productMapping.js';

const FEEDBACK_MS = 4000;

/**
 * Estado de la lista de la compra.
 * Lee, añade, marca como comprado y elimina contra /api/lista-compra.
 *
 * Producto: { id, name, quantity, note, category, bought }
 * feedback: { type: 'success' | 'error', text } | null
 */
export function useShoppingList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [savingId, setSavingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!feedback) return;

    const timeout = setTimeout(() => setFeedback(null), FEEDBACK_MS);

    return () => clearTimeout(timeout);
  }, [feedback]);

  useEffect(() => {
    let active = true;

    fetchListaCompra()
      .then((productos) => {
        if (!active) return;
        setProducts(productos.map(mapearProducto));
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  function reload() {
    setLoading(true);
    setError('');
    setFeedback(null);
    setReloadKey((key) => key + 1);
  }

  async function addProduct({ name, quantity = '1 ud', note = '' }) {
    const { cantidad, unidad } = parseCantidad(quantity);

    setFeedback(null);

    const creado = await crearProducto({ nombre: name, cantidad, unidad });
    const product = { ...mapearProducto(creado), note };

    setProducts((current) => [...current, product]);
    setFeedback({
      type: 'success',
      text: `${product.name} añadido a la lista.`
    });

    return product;
  }

  async function toggleProduct(id) {
    const product = products.find((item) => item.id === id);

    if (!product || savingId) return;

    const comprado = !product.bought;

    setSavingId(id);
    setFeedback(null);

    try {
      const actualizado = await actualizarComprado(id, comprado);

      setProducts((current) =>
        current.map((item) =>
          item.id === id ? mapearProducto(actualizado) : item
        )
      );
      setFeedback({
        type: 'success',
        text: comprado
          ? `${product.name} marcado como comprado.`
          : `${product.name} vuelve a la lista.`
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSavingId(null);
    }
  }

  async function removeProduct(id) {
    const product = products.find((item) => item.id === id);

    if (!product || savingId) return;

    setSavingId(id);
    setFeedback(null);

    try {
      await eliminarProducto(id);

      setProducts((current) => current.filter((item) => item.id !== id));
      setFeedback({
        type: 'success',
        text: `${product.name} eliminado de la lista.`
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSavingId(null);
    }
  }

  return {
    products,
    loading,
    error,
    reload,
    savingId,
    feedback,
    addProduct,
    toggleProduct,
    removeProduct
  };
}
