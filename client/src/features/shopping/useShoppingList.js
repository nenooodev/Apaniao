import { useEffect, useState } from 'react';
import {
  actualizarComprado,
  crearProducto,
  eliminarProducto,
  fetchListaCompra
} from '../../api/listaCompra.js';
import { useAuthStore } from '../../store/authStore.js';
import {
  readOfflineList,
  saveOfflineList
} from '../../store/offlineShoppingList.js';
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
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;
  const [products, setProducts] = useState([]);
  const [ownerId, setOwnerId] = useState(userId);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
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
        setOwnerId(userId);
        setOffline(false);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        if (err.code === 'NETWORK_ERROR' && userId) {
          const snapshot = readOfflineList(userId);
          setProducts(snapshot?.products ?? []);
          setOwnerId(userId);
          setOffline(true);
          setError(snapshot ? '' : 'Sin conexión y sin lista guardada. Conéctate para cargar tu lista.');
          return;
        }
        setProducts([]);
        setOwnerId(userId);
        setOffline(false);
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey, userId]);

  const readOnly = offline || (user?.offline && loading) || ownerId !== userId;
  const visibleProducts = ownerId === userId ? products : [];

  useEffect(() => {
    if (userId && ownerId === userId && !offline && !loading && !error) {
      saveOfflineList(userId, products);
    }
  }, [userId, ownerId, products, offline, loading, error]);

  function reload() {
    setLoading(true);
    setError('');
    setFeedback(null);
    setReloadKey((key) => key + 1);
  }

  async function addProduct({ name, quantity = '1 ud', note = '' }) {
    if (readOnly) throw new Error('La copia sin conexión es de solo lectura.');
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
    if (readOnly) return;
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
    if (readOnly) return;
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
    products: visibleProducts,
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
  };
}
