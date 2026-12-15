# ESTADO del proyecto — Apañao

> **Fuente única de progreso** (ver `AGENTS.md`). Léelo al empezar cada tarea,
> junto a la issue y al sprint activo. Punto de partida: el Sprint 3 de
> [`docs/sprint3.md`](docs/sprint3.md) (6 días) — planificado ≠ hecho.
> **Última actualización:** 2026-12-15 · **Issue:** [#105](https://github.com/nenooodev/Apaniao/issues/105) / [#101](https://github.com/nenooodev/Apaniao/issues/101) / [#102](https://github.com/nenooodev/Apaniao/issues/102) / [#117](https://github.com/nenooodev/Apaniao/issues/117)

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
| 1 | Registrarse, iniciar y cerrar sesión (§8.1–2) | P0 | Verificado | JWT + cookies httpOnly en `server/src/routes/auth.js` y `controllers/auth.js`; store, páginas y guards en `client/src/`; merge de #177 y #180; `npm test` 100 (server) + 63 (client), lint limpio | Cerrar #55–#58, #77–#80, #96 si no están ya cerradas |
| 2 | Editar perfil y preferencias/alérgenos (§8.3) | P0 | Verificado | `GET`/`PUT /api/users/me` con allowlist, errores 401/400/409 y hash de password; `/perfil` con guardado y cabecera sincronizada. Catálogo protegido `GET /api/alergenos` (14 UE), `POST`/`DELETE /api/users/me/alergias` idempotentes con 400 fuera de catálogo, validación en modelo y chips con etiquetas persistentes; `server/test/perfil.integration.test.js` (9), `client/test/perfil.test.jsx` (5), `server/test/alergenos.integration.test.js` (9) y `client/test/alergenos.test.jsx` (5) en verde; `npm test` 109 (server) + 68 (client), lint limpio | Cerrar #59/#60/#81/#82 y pasar al slice 3 (aislamiento, fila 3) |
| 3 | Aislamiento: nadie accede a datos de otro usuario (§8.4) | P0 | Verificado | `ListaCompra.usuario` (ObjectId ref `User`, índice, obligatorio) y `origen` opcional (`manual`); cuatro rutas con `autenticar`; `find`/`create` con filtro/dueño de la sesión y lista blanca; `findOneAndUpdate`/`findOneAndDelete` con `{ _id, usuario }` → 404 para ajenos; sin `populate`; documentos huérfanos invisibles sin borrarlos; `server/test/listaCompra.aislamiento.integration.test.js` (5 tests con dos cuentas, MongoDB temporal) y `server/test/listaCompra.test.js` (21) + modelo (12) en verde; `npm test` 116 (server) + 68 (client), lint limpio | #105/#101/#102/#117: revisar y commitear el slice 3; cerrar issues tras el merge |
| 4 | Lista de la compra CRUD con persistencia (§8.7) | P0 | Verificado | CRUD API+UI con cookies de sesión (`credentials: 'include'`) y `Cache-Control: no-store`; alta ignorando `usuario`/`comprado` inyectados; `comprado` persistido y conservado al recargar con base real; `client/test/shoppingList.test.jsx` (15) y tests de servidor en verde (116); `npm test`/`npm run lint` limpios en ambos proyectos | #168, #169: revisar y cerrar con el aislamiento probado en la fila 3 |
| 5 | Panel admin y gestión de usuarios (§8.5) | P1 | Verificado | Issue [#179](https://github.com/nenooodev/Apaniao/issues/179) en `feature/179-admin-usuarios`: API admin (`GET /api/admin/users`, `PATCH .../rol`, `PATCH .../estado`) con self-cambio 400 y semántica 2 (401 `Cuenta desactivada` con token vivo); panel `/admin` + `AdminRoute` + enlace solo-admin; `npm test` 91 (server) + 58 (client), lint limpio; **demo E2E 2026-12-15** con stack en memoria y Playwright: admin lista, cambia rol y desactiva, persistencia tras recargar (HTTP 200 en los PATCH) | Commit en la rama + PR a `develop` con revisión; cerrar #179 al mergear |
| 6 | Usuario normal sin acceso admin: 403 (§8.6) | P1 | Verificado | 403/401 en los tres endpoints admin (mocks y base real, `server/test/admin.users*`); guard de `/admin` y enlace oculto (`client/test/adminPanel.test.jsx`); **demo E2E 2026-12-15**: usuario normal redirigido de `/admin`, sin enlace, `GET`/`PATCH` admin → 403, y cuenta desactivada → 401 en me/refresh/login con credenciales correctas | Se cierra con #179 (NEW-QA-01 cubierto por los tests y la demo) |
| 7 | PWA instalable y standalone (§8.8) | P1 | Pendiente | Sin manifest, Service Worker ni plugin PWA en `client/` | NEW-PWA-01/02, NEW-QA-02 (Antonio) |
| 8 | Despliegue con HTTPS y variables de producción (§8.9) | P0 | Pendiente | Sin evidencia de despliegue verificado en el repo | #120–#130: comprobar flujo completo desplegado |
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
| 2026-12-15 | Slice 1 de #59/#81: `GET`/`PUT /api/users/me` solo con sesión, allowlist (`nombre`, `email`, `password`), 409 por email ajeno, 400 por formato/campos vacíos, password hasheado, `rol`/`activo` ignorados y `Cache-Control: no-store`; pantalla `/perfil` con datos reales, guardado y cabecera sincronizada; filas 1–2 actualizadas | `server/test/perfil.integration.test.js` (9 tests) y `client/test/perfil.test.jsx` (5 tests), rojo→verde; `npm test` 100 (server) + 63 (client) y `npm run lint` limpio en ambos; decisiones en `DECISIONES.md` |
| 2026-12-15 | Slice 2 de #60/#82: catálogo único de 14 alérgenos UE con `GET /api/alergenos` protegido; alta/baja idempotentes en `/api/users/me/alergias` con normalización, 400 fuera de catálogo, validación y duplicados también en el modelo `User`; editor en `/perfil` con etiquetas legibles, selector sin repetidos, chips con botón «Quitar», errores `role="alert"` y sesión resincronizada; fila 2 pasa a `Verificado` | `server/test/alergenos.integration.test.js` (9 tests) y `client/test/alergenos.test.jsx` (5 tests), rojo→verde; `npm test` 109 (server) + 68 (client) y `npm run lint` limpio en ambos; **commiteado por Aarón** en `7f59648` |
| 2026-12-15 | Slice 3 de #105/#101/#102/#117: lista de la compra privada por usuario sin cambiar el formato de la API; `usuario` ObjectId con `ref` e índice, `origen` opcional `manual`, `autenticar` en las cuatro rutas, dueño tomado de la sesión, 404 en productos ajenos y huérfanos invisibles; cliente con `credentials: 'include'`; filas 3–4 pasan a `Verificado` | `server/test/listaCompra.aislamiento.integration.test.js` (5 tests con dos cuentas reales y MongoDB temporal), `server/test/listaCompra.model.test.js` (12) y `server/test/listaCompra.test.js` (21), `client/test/shoppingList.test.jsx` (15), rojo→verde; `npm test` 116 (server) + 68 (client) y `npm run lint` limpio en ambos; decisiones en `DECISIONES.md`; sin commit ni push (revisión de Aarón) |
