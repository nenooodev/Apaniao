/**
 * Base de la API configurable por entorno.
 *
 * En desarrollo y en los tests `VITE_APP_API` está vacía y las rutas siguen siendo
 * relativas (`/api/...`), servidas por el proxy de Vite. En producción (Vercel)
 * se define `VITE_APP_API` con la URL pública del backend (Render).
 */
export function apiUrl(path) {
  const base = (import.meta.env.VITE_APP_API ?? '').replace(/\/+$/, '');
  return `${base}${path}`;
}
