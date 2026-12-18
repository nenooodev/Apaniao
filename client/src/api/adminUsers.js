import { apiUrl } from './apiUrl.js';

const ADMIN_URL = apiUrl('/api/admin/users');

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
    res = await fetch(url, { ...opciones, credentials: 'include' });
  } catch {
    throw new Error('No se pudo conectar con el servidor.');
  }
  const datos = await leerJson(res);
  if (!res.ok && res.status === 500) {
    throw new Error('El servidor ha fallado. Inténtalo de nuevo en un momento.');
  } else if (!res.ok) {
    throw new Error(datos?.error ?? mensajePorDefecto);
  }
  return datos;
}

export async function listarUsuarios() {
  return peticion(ADMIN_URL, {}, 'No se pudieron cargar los usuarios.');
}

export async function cambiarRol(id, rol) {
  return peticion(
    `${ADMIN_URL}/${id}/rol`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rol })
    },
    'No se pudo cambiar el rol.'
  );
}

export async function cambiarEstado(id, activo) {
  return peticion(
    `${ADMIN_URL}/${id}/estado`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activo })
    },
    'No se pudo cambiar el estado.'
  );
}
