# Checklist de despliegue — sesión de Apañao (Afri, Sprint 3)

Verificación pendiente en el entorno desplegado del bloque de
autenticación y sesión (#77–#80, #96, #110, #117). En local el flujo ya
está probado con `server/dev-memory.mjs` (MongoDB temporal) y por terminal.

## 1. Variables de entorno del backend (Render)

Configurar en el panel del proveedor, nunca en el repo:

| Variable | Para qué | Ejemplo |
|---|---|---|
| `MONGODB_URI` | URI de MongoDB Atlas | `mongodb+srv://…` (solo en el panel) |
| `JWT_ACCESS_SECRET` | Firma del access token (15 min) | secreto largo y aleatorio |
| `JWT_REFRESH_SECRET` | Firma del refresh token (7 días) | secreto largo y aleatorio, distinto del anterior |
| `JWT_ACCESS_TTL` | Caducidad del access token | `15m` |
| `JWT_REFRESH_TTL` | Caducidad del refresh token | `7d` |
| `PORT` | Puerto de escucha | el que asigne el proveedor |
| `NODE_ENV` | Modo producción (cookies `Secure; SameSite=None`) | `production` |
| `WEB_ORIGIN` | Origen del front en Vercel para CORS con credenciales | `https://tu-front.vercel.app` |

`server/.env.example` documenta los nombres; no poner valores reales ahí.

## 2. Frontend y cookies entre dominios (decisión de despliegue)

- El cliente usa `VITE_APP_API` como base de todas las rutas `/api/...`
  (`client/src/api/apiUrl.js`). Sin la variable, las rutas son relativas y las
  sirve el proxy de Vite a `127.0.0.1:3000`; en Vercel hay que definirla con la
  URL de Render, p. ej. `VITE_APP_API=https://apaniao.onrender.com`.
- Con frontend (Vercel) y backend (Render) en dominios distintos, el backend
  ya está preparado: `server/src/middlewares/cors.js` autoriza solo el origen
  exacto de `WEB_ORIGIN` con `Access-Control-Allow-Credentials` (y responde los
  preflight `OPTIONS` con 204); `server/src/controllers/auth.js` emite y limpia
  las cookies con `SameSite=None; Secure` cuando `NODE_ENV=production` (en
  desarrollo siguen `SameSite=Lax`). Queda verificar el flujo completo en el
  despliegue real (#124–#128).

## 3. Evidencia a recoger cuando exista la URL desplegada

Con dos cuentas ficticias (usuario A y usuario B), desde el navegador:

- [ ] `GET /api/health` → `200 {"status":"ok","db":"up"}`.
- [ ] Registro de A → entra en `/` con su nombre; cookies `httpOnly` en Network.
- [ ] Recargar la página → la sesión se restaura sin volver a entrar.
- [ ] Con el access caducado (o TTL corto) → secuencia `/me` 401 →
      `POST /refresh` 200 → `/me` 200.
- [ ] Logout → redirige a `/login`; entrar directo a `/` o
      `/lista-compra` sin sesión → redirige a `/login`.
- [ ] Login con contraseña incorrecta → error visible, sin entrar.
- [ ] A no puede ver ni tocar datos de B (depende del aislamiento #105).

Pasar el flujo también con las cuentas de A/B en la pestaña Network y
guardar capturas o respuestas como evidencia en las issues.

## 4. Bloqueos actuales

- La rama `feature/77-sesion` está commiteada en local pero **sin
  pushear** (faltan credenciales HTTPS en esta máquina): primer paso para
  que haya despliegue.
- Todavía no hay URL de despliegue (prevista: Vercel + Render).
- La decisión CORS/`SameSite` entre dominios queda para el bloque de
  despliegue (#124–#128, Antonio) con revisión del equipo.
