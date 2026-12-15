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

`server/.env.example` documenta los nombres; no poner valores reales ahí.

## 2. Frontend y cookies entre dominios (decisión de despliegue)

- Hoy el cliente llama a rutas relativas (`/api/...`): en desarrollo las
  sirve el proxy de Vite a `127.0.0.1:3000`; en producción eso solo
  funciona con mismo origen o con un rewrite/proxy hacia el backend.
- Si frontend (Vercel) y backend (Render) van en dominios distintos,
  hay que revisar **CORS con credenciales** y las cookies
  (`SameSite=None; Secure` en ese caso): con `SameSite=Lax` el navegador
  puede no enviar la sesión en `fetch` entre sitios y el login no se
  restauraría al recargar. Es el punto a cerrar en #124–#128 (despliegue).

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
