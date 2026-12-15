const LISTA_COMPRA_URL = '/api/lista-compra';

async function leerJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Peticion a la API con el reparto de errores comun a todas las llamadas.
 * El 500 se traduce a un mensaje propio para no enseñar el error interno;
 * el resto de codigos muestran el mensaje que envia el backend.
 */
async function peticion(url, opciones, mensajePorDefecto) {
  let res;

  try {
    res = opciones
      ? await fetch(url, { ...opciones, credentials: 'include' })
      : await fetch(url, { credentials: 'include' });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }

  const datos = await leerJson(res);

  if (!res.ok && res.status === 500) {
    throw new Error(
      'El servidor ha fallado. Inténtalo de nuevo en un momento.'
    );
  } else if (!res.ok) {
    throw new Error(datos?.error ?? mensajePorDefecto);
  }

  return datos;
}

/**
 * Listado completo de la lista de la compra.
 * Devuelve los documentos tal y como los envia el servidor.
 */
export async function fetchListaCompra() {
  const datos = await peticion(
    LISTA_COMPRA_URL,
    undefined,
    'No se pudo cargar la lista de la compra.'
  );

  return datos?.productos ?? [];
}

/**
 * Crea un producto en la lista.
 * Recibe los campos del modelo: nombre, cantidad (numero) y unidad.
 */
export async function crearProducto({ nombre, cantidad, unidad }) {
  return peticion(
    LISTA_COMPRA_URL,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, cantidad, unidad })
    },
    'No se pudo añadir el producto.'
  );
}

/**
 * Marca o desmarca un producto como comprado.
 * Devuelve el producto actualizado por el servidor.
 */
export async function actualizarComprado(id, comprado) {
  return peticion(
    `${LISTA_COMPRA_URL}/${id}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ comprado })
    },
    'No se pudo actualizar el producto.'
  );
}

/**
 * Elimina un producto de la lista.
 */
export async function eliminarProducto(id) {
  return peticion(
    `${LISTA_COMPRA_URL}/${id}`,
    { method: 'DELETE' },
    'No se pudo eliminar el producto.'
  );
}
