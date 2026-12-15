# ESTADO del proyecto — Apañao

> **Fuente única de progreso** (ver `AGENTS.md`). Léelo al empezar cada tarea,
> junto a la issue y al sprint activo. Punto de partida: el Sprint 3 de
> [`docs/sprint3.md`](docs/sprint3.md) (6 días) — planificado ≠ hecho.
> **Última actualización:** 2026-12-15 · **Issue:** [#174](https://github.com/nenooodev/Apaniao/issues/174)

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
| 5 | Panel admin y gestión de usuarios (§8.5) | P1 | Pendiente | Sin rol en `User`, sin endpoints admin ni panel | NEW-BE-01/02, NEW-FE-01 (Manu) |
| 6 | Usuario normal sin acceso admin: 403 (§8.6) | P1 | Pendiente | Sin autorización por roles en servidor | NEW-QA-01: test permitido/denegado por rol |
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
