import { apiUrl } from './apiUrl.js';

const PERFIL_URL = apiUrl('/api/users/me');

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
  } else if (!res.ok) {
    throw new Error(datos?.error ?? mensajePorDefecto);
  }
  return datos;
}

export async function obtenerPerfil() {
  const datos = await peticion(
    PERFIL_URL,
    undefined,
    'No se pudo cargar el perfil.'
  );
  return datos.user;
}

export async function actualizarPerfil({ nombre, email, password }) {
  const cambios = {};
  if (nombre !== undefined) cambios.nombre = nombre;
  if (email !== undefined) cambios.email = email;
  if (password !== undefined) cambios.password = password;

  const datos = await peticion(
    PERFIL_URL,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cambios)
    },
    'No se pudo guardar el perfil.'
  );
  return datos.user;
}
