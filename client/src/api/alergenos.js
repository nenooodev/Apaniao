import { apiUrl } from './apiUrl.js';

const CATALOGO_URL = apiUrl('/api/alergenos');
const ALERGIAS_URL = apiUrl('/api/users/me/alergias');

async function leerJson(res) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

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
    throw new Error('El servidor ha fallado. Inténtalo de nuevo en un momento.');
  }
  if (!res.ok) {
    throw new Error(datos?.error ?? mensajePorDefecto);
  }
  return datos;
}

/** Catálogo único de alérgenos, expuesto por el servidor. */
export function obtenerCatalogo() {
  return peticion(
    CATALOGO_URL,
    undefined,
    'No se pudo cargar el catálogo de alérgenos.'
  ).then((datos) => datos.alergenos);
}

/** Añade un código al perfil del usuario autenticado. */
export function anadirAlergeno(alergeno) {
  return peticion(
    ALERGIAS_URL,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alergeno })
    },
    'No se pudo añadir el alérgeno.'
  );
}

/** Quita un código del perfil del usuario autenticado. */
export function quitarAlergeno(alergeno) {
  return peticion(
    `${ALERGIAS_URL}/${encodeURIComponent(alergeno)}`,
    { method: 'DELETE' },
    'No se pudo quitar el alérgeno.'
  );
}
