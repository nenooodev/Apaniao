# ESTADO del proyecto — Apañao

> **Fuente única de progreso** (ver `AGENTS.md`). Léelo al empezar cada tarea,
> junto a la issue y al sprint activo. Punto de partida: el Sprint 3 de
> [`docs/sprint3.md`](docs/sprint3.md) (6 días) — planificado ≠ hecho.
> **Última actualización:** 2026-12-15 · **Issue:** [#181](https://github.com/nenooodev/Apaniao/issues/181)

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
| 1 | Registrarse, iniciar y cerrar sesión (§8.1–2) | P0 | Verificado | PR [#177](https://github.com/nenooodev/Apaniao/pull/177) (Afri): JWT + cookies httpOnly (access/refresh con rotación), `/api/auth` (register/login/refresh/logout/me), páginas de registro y login, guards `PrivateRoute`/`GuestRoute` y restauración de sesión al recargar; `server/test/auth.test.js` + `auth.integration.test.js` y `client/test/auth.test.jsx`; probado además en navegador en las demos E2E de #179 y #181 | Cerrar las issues #55–#58, #77–#80 y #96 en GitHub (el trabajo ya está mergeado) |
| 2 | Editar perfil y preferencias/alérgenos (§8.3) | P0 | En curso | Rama `feat/perfil-aislamiento` (Aarón): #59/#81 `GET`/`PUT /api/users/me` con `client/src/pages/Perfil.jsx` + `PerfilForm`; #60/#82 catálogo de alérgenos (`/api/alergenos`) y añadir/quitar desde perfil con `AlergenosEditor`; tests `perfil.integration.test.js`, `alergenos.integration.test.js`, `client/test/perfil.test.jsx` y `alergenos.test.jsx` | Revisión y merge de la rama; cerrar #59–#60 y #81–#82 |
| 3 | Aislamiento: nadie accede a datos de otro usuario (§8.4) | P0 | En curso | #181: lista con propietario obligatorio, cuatro rutas autenticadas; `server/test/listaCompra.integration.test.js` verifica con MongoDB temporal dos cuentas, `401` sin sesión y `404` ante producto ajeno; servidor 109 tests y lint en verde (2026-12-15) | #105/#117: revisar despensa, menús y perfil; protección CSRF en otros módulos con cookies se acuerda aparte |
| 4 | Lista de la compra CRUD con persistencia (§8.7) | P0 | En curso | #181 / [PR #182](https://github.com/nenooodev/Apaniao/pull/182), commit `7762e33`: cookies y CSRF en cambios; MongoDB temporal y Playwright en móvil (375 px) con dos cuentas: POST 201, PATCH 200, DELETE 200, lectura tras recarga, otra cuenta vacía, sin errores JS; capturas en `/tmp/opencode/e2e-181/`. `npm test` servidor 109/109, cliente 61/61 y lint limpio en ambos (2026-12-15) | Revisión ajena y merge de PR #182 a `develop`, luego verificación de despliegue; sin datos antiguos visibles ni borrados |
| 5 | Panel admin y gestión de usuarios (§8.5) | P1 | Verificado | Issue [#179](https://github.com/nenooodev/Apaniao/issues/179) en `feature/179-admin-usuarios`: API admin (`GET /api/admin/users`, `PATCH .../rol`, `PATCH .../estado`) con self-cambio 400 y semántica 2 (401 `Cuenta desactivada` con token vivo); panel `/admin` + `AdminRoute` + enlace solo-admin; `npm test` 91 (server) + 58 (client), lint limpio; **demo E2E 2026-12-15** con stack en memoria y Playwright: admin lista, cambia rol y desactiva, persistencia tras recargar (HTTP 200 en los PATCH) | Commit en la rama + PR a `develop` con revisión; cerrar #179 al mergear |
| 6 | Usuario normal sin acceso admin: 403 (§8.6) | P1 | Verificado | 403/401 en los tres endpoints admin (mocks y base real, `server/test/admin.users*`); guard de `/admin` y enlace oculto (`client/test/adminPanel.test.jsx`); **demo E2E 2026-12-15**: usuario normal redirigido de `/admin`, sin enlace, `GET`/`PATCH` admin → 403, y cuenta desactivada → 401 en me/refresh/login con credenciales correctas | Se cierra con #179 (NEW-QA-01 cubierto por los tests y la demo) |
| 7 | PWA instalable y standalone (§8.8) | P1 | Pendiente | Sin manifest, Service Worker ni plugin PWA en `client/` | NEW-PWA-01/02, NEW-QA-02 (Antonio) |
| 8 | Despliegue con HTTPS y variables de producción (§8.9) | P0 | Pendiente | Sin evidencia de despliegue verificado en el repo | #120–#130: comprobar flujo completo desplegado; al existir API desplegada, repetir contra ella los flujos B y C de la demo de #179 (403 a usuario normal y 401 de cuenta desactivada con token vivo) y dejar las capturas en #179 |
| 9 | Workflow TDD + seguimiento (esta issue) | — | En curso | Skills `test-driven-development`, `vitest-skill` y `webapp-testing` (E2E) en `.opencode/skills/` (origen y commit en `.opencode/skills/FUENTES.md`); Vitest ya en `devDependencies` de `client/` y `server/`; CI en `.github/workflows/test.yml` (`lint`+`test` de ambos proyectos); `npm test`/`lint` en verde | Revisar y mergear este cambio; desde aquí, TDD y actualizar este archivo en cada `[COMPROBACIÓN]` |

## Base de partida verificada (2026-12-15)

- **Sí existe:** `GET /api/health`; autenticación JWT con cookies httpOnly y
  rutas protegidas; rol/admin y panel (`/api/admin`, `/admin`); consulta y
  edición de perfil propio (`/api/users/me`, `/perfil`); home y lista de la
  compra (UI + API CRUD); tests Vitest en `client/test/` y `server/test/`.
- **Aún no existe:** PWA y despliegue verificado. El catálogo, la edición de
  alérgenos y el aislamiento de la lista de la compra ya están implementados.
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
| 2026-12-15 | #181, primer trozo: acceso autenticado y propiedad en GET/POST/PATCH/DELETE de lista; cliente envía cookies; decisión de PWA y lista personal registrada | `server/test/listaCompra.test.js` (dos cuentas, 401 y 404), `server/test/listaCompra.model.test.js`, `client/test/shoppingList.test.jsx`; `npm test` 103 (server) y 59 (client), `npm run lint` limpio en ambos. Falta prueba de MongoDB real antes de marcar verificado |
| 2026-12-15 | #181, segundo trozo: prueba de integración de la lista con dos cuentas y MongoDB temporal; productos sin propietario invisibles, sin borrar datos | `server/test/listaCompra.integration.test.js`: 3 casos OK; `npm test` 106/106 y `npm run lint` limpio en `server/`. Antes de producción quedan revisión CSRF y verificación en navegador |
| 2026-12-15 | #181, token CSRF de la lista: GET autenticado no cacheable y comprobación en POST/PATCH/DELETE; frontend pide token por cada cambio | Pruebas nuevas en rojo→verde: `server/test/listaCompra.test.js` 33/33; `client/test/shoppingList.test.jsx` 18/18; cliente completo 61/61, lint ambos limpio. **Bloqueo:** servidor completo 107/109; integración anterior omite el token en dos casos y obtiene 403 |
| 2026-12-15 | #181, desbloqueada integración: los cambios válidos en MongoDB temporal obtienen y envían el token CSRF, conservando casos `401`/`404` | `server/test/listaCompra.integration.test.js` 3/3; `npm test` servidor 109/109 y `npm run lint` limpio. Suite cliente previa 61/61 y lint limpio; pendiente demo en navegador y PR |
| 2026-12-15 | #181, bloqueo al preparar demo E2E: el entorno no tiene Playwright Python ni Chromium; tampoco `pip`. Sin cambios de aplicación ni datos | `python -c 'import playwright'` → `ModuleNotFoundError`; `which chromium` sin resultado. Siguiente paso: acordar herramientas de prueba aisladas antes de ejecutar Playwright |
| 2026-12-15 | #181, demo de navegador completada con Playwright/Chromium instalados solo en `/tmp/opencode/e2e-181/`, dos cuentas ficticias, MongoDB temporal y frontend/API reales | `with_server.py` + `demo.py` en `/tmp/opencode/e2e-181/`: POST 201, PATCH 200, DELETE 200, recarga y separación de cuentas OK; 0 errores JS, capturas `ana-lista.png` y `manu-lista.png`. `npm test`: server 109/109, client 61/61; lint limpio en ambos |
| 2026-12-15 | #181 publicada para revisión mediante [PR #182](https://github.com/nenooodev/Apaniao/pull/182) hacia `develop` | Commit `7762e33` en `feature/181-lista-personal` y PR abierta; a la espera de revisión de otra persona, merge y verificación desplegada |
| 2026-12-15 | Arreglo de los artefactos del merge `25df57a` en la lista de la compra: restaurada `sinCache` (cabecera `no-store`) en los cuatro handlers, eliminado el import duplicado de `autenticar`, tests de aislamiento enviando token CSRF y alineada la constante `mocks.USUARIO_ID` perdida a `USER_ID` | `npm test` en `server/` 134/134 (12 ficheros) y `npm run lint` limpio; antes 11 tests y 4 errores de lint en rojo |
| 2026-12-15 | Documentación de cierre: filas 1–2 y 8 de `ESTADO.md` al día con el estado real (sesión mergeada por #177, perfil/alérgenos en `feat/perfil-aislamiento`, recordatorio de 401/403 contra la API desplegada) y nuevo `docs/criterios-sprint3.md` con criterios 1.b/3.b/3.c y §8 → evidencia | `docs/criterios-sprint3.md`; `npm test` 134 (server) + 71 (client) y `npm run lint` limpio en ambos |
