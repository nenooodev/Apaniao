# Criterios del Sprint 3 · estado y evidencia

> Guion de verificación para la demostración y la defensa del sprint.
> Última revisión: 2026-12-15. El detalle de cada objetivo vive en [`ESTADO.md`](../ESTADO.md).

## 1.b · Servidor: puesta en marcha, rutas y gestión de peticiones, respuestas y errores

**Estado: cubierto.**

- **Puesta en marcha:** `npm run dev` / `npm start` en `server/`; lanzador `server/dev-memory.mjs` (MongoDB temporal + secretos JWT efímeros); `GET /api/health` responde 200 y 503 degradado con MongoDB caído.
- **Rutas:** routers y controladores separados bajo `/api`: `auth`, `users` + `alergenos` (perfil), `lista-compra`, `admin` y `health`; contratos y decisiones en `DECISIONES.md`.
- **Peticiones y respuestas:** validación real de Mongoose mapeada a 400, códigos coherentes (400/401/403/404/409), cuerpo de error uniforme `{ error }`, `Cache-Control: no-store` en respuestas privadas y cookies httpOnly.
- **Errores:** `errorHandler` + `notFound`; casos cubiertos por tests: token caducado o inválido, token CSRF ausente o ajeno, id malformado, email duplicado, campos fuera de rango y consultas que fallan (500 con mensaje JSON).
- **Pendiente:** comprobar el mismo comportamiento contra la API desplegada (fila 8 de `ESTADO.md`).

## 3.b · Integración: comunicación real cliente–servidor e interfaz ante éxito y error

**Estado: cubierto** (pendiente el matiz del despliegue).

- **Comunicación real:** módulos de API en `client/src/api/` (`auth`, `perfil`, `alergenos`, `listaCompra`, `adminUsers`, `health`) con `fetch` y credenciales; proxy de Vite hacia la API.
- **Flujos de punta a punta:** registro/login/cierre, perfil y alérgenos, lista de la compra por usuario (con CSRF) y panel de administración. Demos de navegador con Playwright (#179 y #181) con códigos HTTP reales observados.
- **Interfaz ante éxito y error:** avisos `role="status"` y `role="alert"` con el mensaje de la API, estados de carga, guards que redirigen (401 → login), controles deshabilitados donde el servidor respondería 400 y recarga de datos tras cada cambio.
- **Pendiente:** dashboard de inicio con datos reales (hoy muestra datos de ejemplo) y verificación contra la API desplegada.

## 3.c · Pruebas: casos útiles, ejecución comprobable y corrección de defectos

**Estado: cubierto.**

- **Casos útiles:** `server/` con 134 tests (unitarios con mocks e integración con `mongodb-memory-server`) y `client/` con 71 tests (jsdom + Testing Library), cubriendo éxito y errores (400/401/403/404/409), aislamiento con dos cuentas, CSRF, roles de administrador y desactivación de cuentas.
- **Ejecución comprobable:** `npm test` y `npm run lint` en `client/` y `server/`; CI en `.github/workflows/test.yml` en cada push y PR.
- **Defectos corregidos con TDD (rojo → verde):** id malformado que devolvía 500 en admin, `setState` dentro de un effect, carreras de carga en el panel y los cinco artefactos del merge de la lista de la compra (commit `e8916b3`).
- **Pendiente:** automatizar la demo E2E de Playwright en CI (hoy se ejecuta de forma manual).

## Criterios del sprint (§8) → dónde vive la evidencia

| Criterio (§8) | Estado | Evidencia |
|---|---|---|
| 1–2. Registro, sesión y persistencia | ✅ | PR #177; `server/test/auth*`, `client/test/auth.test.jsx` |
| 3. Perfil y preferencias/alérgenos | ✅ en rama | `feat/perfil-aislamiento` (#59/#81, #60/#82) |
| 4. Dos usuarios no ven ni tocan datos ajenos | ✅ en rama | #105/#117/#181/#182; `listaCompra.aislamiento.integration.test.js` |
| 5. El admin gestiona usuarios desde el panel | ✅ | #179 (PR #180); demo E2E flujo A |
| 6. El usuario normal no accede al panel ni a la API admin | ✅ | #179; demo E2E flujo C (403) |
| 7. Lista CRUD con persistencia | ✅ | #168/#169/#181; demo E2E con recarga |
| 8. PWA instalable | ❌ pendiente | NEW-PWA-01/02, NEW-QA-02 (Antonio) |
| 9. Despliegue con HTTPS y variables de producción | ❌ pendiente | #120–#130 (OPS) |
