import { apiUrl } from './apiUrl.js';

const AUTH_URL = apiUrl('/api/auth');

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
    res = opciones ? await fetch(url, { ...opciones, credentials: 'include' }) : await fetch(url, { credentials: 'include' });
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

export async function registrar({ nombre, email, password }) {
  return peticion(
    `${AUTH_URL}/register`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, email, password })
    },
    'No se pudo registrar el usuario.'
  );
}

export async function login({ email, password }) {
  return peticion(
    `${AUTH_URL}/login`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    },
    'Credenciales inválidas.'
  );
}

export async function refresh() {
  return peticion(
    `${AUTH_URL}/refresh`,
    { method: 'POST' },
    'No se pudo renovar la sesión.'
  );
}

export async function logout() {
  return peticion(
    `${AUTH_URL}/logout`,
    { method: 'POST' },
    'No se pudo cerrar la sesión.'
  );
}

/**
 * Pide el usuario autenticado sin lanzar en 401.
 * El store lo usa al arrancar: un 401 es la señal para intentar renovar
 * la sesión con refresh, no un error que mostrar.
 * Devuelve { status, user } con user solo en 200.
 */
export async function obtenerMe() {
  let res;
  try {
    res = await fetch(`${AUTH_URL}/me`, { credentials: 'include' });
  } catch {
    return { status: 0, user: null };
  }
  const datos = await leerJson(res);
  return { status: res.status, user: datos?.user ?? null };
}