# ESTADO del proyecto — Apañao

> **Fuente única de progreso** (ver `AGENTS.md`). Léelo al empezar cada tarea,
> junto a la issue y al sprint activo. Punto de partida: el Sprint 3 de
> [`docs/sprint3.md`](docs/sprint3.md) (6 días) — planificado ≠ hecho.
> **Última actualización:** 2026-12-15 · **Issue:** [#179](https://github.com/nenooodev/Apaniao/issues/179)

## Cómo actualizar este archivo (obligatorio para todo agente)

Al terminar **cualquier objetivo** —y al detectar un bloqueo— actualiza en el
mismo trozo: estado, evidencia comprobable (test, PR/commit, comando y
resultado) y siguiente paso. Sin evidencia no se marca `Verificado`.

- **Estados:** `Pendiente` · `En curso` · `Verificado` · `Bloqueado`
- Cambia la fecha al tocar una fila; no borres el histórico: añade una línea
  en «Historial». Al cerrar un sprint, añade su sección nueva y deja la anterior.
- Una fila por objetivo del sprint, enlazando su/sus issues. Nada de secretos.

## Sprint 3 — objetivo

Consolidar usuarios (registro/sesión, perfil y alérgenos, datos aislados),
administración básica protegida, lista de la compra conectada a la API y
Apañao como PWA instalable, desplegado con HTTPS. Detalle y DoD:
[`docs/sprint3.md`](docs/sprint3.md) §2, §7 y §8. Equipo: Afri, Manu, Aarón, Antonio.

## Tablero del Sprint 3

| # | Objetivo (criterio de aceptación §8) | Prior. | Estado | Evidencia | Siguiente paso |
|---|---|---|---|---|---|
| 1 | Registrarse, iniciar y cerrar sesión (§8.1–2) | P0 | Pendiente | Solo existe el modelo `User` con hash (`server/src/models/User.js`); sin endpoints, JWT ni UI de sesión | #55–#58, #77–#80, #96 (Afri) — TDD: test rojo de registro/login y de credenciales inválidas |
| 2 | Editar perfil y preferencias/alérgenos (§8.3) | P0 | Pendiente | Campo `alergias` en el modelo; sin API ni pantalla de perfil | #59, #60, #81, #82 (Aarón) |
| 3 | Aislamiento: nadie accede a datos de otro usuario (§8.4) | P0 | Pendiente | `ListaCompra` no tiene campo de usuario y sus endpoints no exigen auth (`server/src/controllers/listaCompra.js`) | #105; vincular lista a usuario + test con dos cuentas (#117, NEW-QA-01) |
| 4 | Lista de la compra CRUD con persistencia (§8.7) | P0 | En curso | CRUD API+UI y tests: `server/src/routes/listaCompra.js`, `client/src/api/listaCompra.js`; suite en verde 2026-12-15 (server 40, client 36 tests). **Falta:** auth y aislamiento (fila 3) | #168, #169: verificar estado real y cerrar solo con aislamiento probado |
| 5 | Panel admin y gestión de usuarios (§8.5) | P1 | Verificado | Issue [#179](https://github.com/nenooodev/Apaniao/issues/179) en `feature/179-admin-usuarios`: API admin (`GET /api/admin/users`, `PATCH .../rol`, `PATCH .../estado`) con self-cambio 400 y semántica 2 (401 `Cuenta desactivada` con token vivo); panel `/admin` + `AdminRoute` + enlace solo-admin; `npm test` 91 (server) + 58 (client), lint limpio; **demo E2E 2026-12-15** con stack en memoria y Playwright: admin lista, cambia rol y desactiva, persistencia tras recargar (HTTP 200 en los PATCH) | Commit en la rama + PR a `develop` con revisión; cerrar #179 al mergear |
| 6 | Usuario normal sin acceso admin: 403 (§8.6) | P1 | Verificado | 403/401 en los tres endpoints admin (mocks y base real, `server/test/admin.users*`); guard de `/admin` y enlace oculto (`client/test/adminPanel.test.jsx`); **demo E2E 2026-12-15**: usuario normal redirigido de `/admin`, sin enlace, `GET`/`PATCH` admin → 403, y cuenta desactivada → 401 en me/refresh/login con credenciales correctas | Se cierra con #179 (NEW-QA-01 cubierto por los tests y la demo) |
| 7 | PWA instalable y standalone (§8.8) | P1 | Pendiente | Sin manifest, Service Worker ni plugin PWA en `client/` | NEW-PWA-01/02, NEW-QA-02 (Antonio) |
| 8 | Despliegue con HTTPS y variables de producción (§8.9) | P0 | Pendiente | Sin evidencia de despliegue verificado en el repo | #120–#130: comprobar flujo completo desplegado |
| 9 | Workflow TDD + seguimiento (esta issue) | — | En curso | Skills `test-driven-development`, `vitest-skill` y `webapp-testing` (E2E) en `.opencode/skills/` (origen y commit en `.opencode/skills/FUENTES.md`); Vitest ya en `devDependencies` de `client/` y `server/`; CI en `.github/workflows/test.yml` (`lint`+`test` de ambos proyectos); `npm test`/`lint` en verde | Revisar y mergear este cambio; desde aquí, TDD y actualizar este archivo en cada `[COMPROBACIÓN]` |

## Base de partida verificada (2026-12-15)

- **Sí existe:** `GET /api/health`; home y lista de la compra (UI + API CRUD sin
  auth); modelo `User` (nombre, email único, password con hash, `alergias`);
  tests Vitest en `client/test/` y `server/test/`.
- **Aún no existe:** autenticación/JWT y rutas protegidas, rol/admin y panel,
  perfil/alérgenos por API o UI, aislamiento por usuario, PWA, despliegue verificado.
- **Auditoría previa (Día 1 del sprint):** revisar el estado real de las issues
  #55–#130 antes de implementar; abierta en GitHub no significa sin hacer.

## Bloqueos y riesgos

- Plazo el sprint: 6 días (§9) — priorizar auth, aislamiento y lista sobre extras.
- Permisos siempre en servidor; nunca cachear respuestas privadas en la PWA (§9).

## Historial

| Fecha | Cambio | Evidencia |
|---|---|---|
| 2026-12-15 | Creado `ESTADO.md` desde `docs/sprint3.md`; `AGENTS.md` pasa a TDD + `metodo-dawfs` + este archivo; skills instaladas; `origin/main` integrado en la rama actual | [#174](https://github.com/nenooodev/Apaniao/issues/174); `npm test` y `npm run lint` en verde en `client/` (36 tests) y `server/` (40 tests) |
| 2026-12-15 | Añadidos workflow CI de tests y skill `webapp-testing` (E2E); la organización existente de tests (`client/test/`, `server/test/`, `supertest`+mocks) queda fijada como norma en `AGENTS.md` | `.github/workflows/test.yml`; `.opencode/skills/webapp-testing/`; YAML validado y `npm test`/`npm run lint` en verde en ambos proyectos |
| 2026-12-15 | Rama `feature/179-admin-usuarios` desde `develop`: issue #179 (panel admin), campo `activo` en `User.js`, `GET /api/admin/users` protegido con `autenticar`+`esAdmin` y decisión de gestión admin en `DECISIONES.md` | [#179](https://github.com/nenooodev/Apaniao/issues/179); `server/test/admin.users.test.js` y `user.model.test.js`; `npm test` (67 tests) y `npm run lint` en verde en `server/` |
| 2026-12-15 | Trozo 2 de #179: `PATCH /api/admin/users/:id/rol` con bloqueo de cualquier cambio de rol sobre uno mismo (400), validación de `rol` (400) y de id (404); pruebas unitarias y de integración con MongoDB temporal | `server/test/admin.users.test.js`, `server/test/admin.users.integration.test.js`; `npm test` (78 tests) y `npm run lint` en verde en `server/` |
| 2026-12-15 | Trozo 3 de #179: `PATCH /api/admin/users/:id/estado` (self-cambio 400) y semántica 2 de desactivación en login, refresh y `autenticar` (401 `Cuenta desactivada` con token vivo) | `server/test/admin.users.test.js`, `auth.test.js`, `admin.users.integration.test.js`; `npm test` (91 tests) y `npm run lint` en verde en `server/` |
| 2026-12-15 | Trozo 4 de #179: panel `/admin` con guard `AdminRoute`, API cliente `adminUsers.js`, controles de rol/estado deshabilitados en la fila propia y enlace solo-admin en `SessionBadge` | `client/test/adminPanel.test.jsx` (8 tests, rojo→verde); `npm test` (58 tests) y `npm run lint` en verde en `client/` |
| 2026-12-15 | Trozo 5 de #179 (NEW-QA-01): demo E2E de los flujos admin, semántica 2 y bloqueo del usuario normal sobre el stack real (MongoDB temporal + API + Vite) con Playwright; filas 5–6 pasan a `Verificado` | Flujos A/B/C: 11 comprobaciones OK; HTTP observado: 403 en admin para usuario normal, 200 en los PATCH del admin, 401 en me/refresh/login de la cuenta desactivada; capturas en `%TEMP%\opencode\e2e-179\capturas\` |
