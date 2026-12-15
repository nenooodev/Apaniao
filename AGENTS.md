# AGENTS.md — Apañao

Instrucciones para el agente de OpenCode que trabaja en este repositorio.
El método de trabajo obligatorio del estudio está en la skill `metodo-dawfs`.

## TDD — forma de trabajar (junto a `metodo-dawfs`)

- Carga **siempre** `test-driven-development` y `vitest-skill`
  (`.opencode/skills/<nombre>/SKILL.md`) antes de implementar, corregir un bug o
  refactorizar comportamiento. Carga además `webapp-testing` para tests E2E o de
  navegador (Playwright). Si una no carga, avisa y espera; no sigas sin ella.
- Toda feature o bugfix sigue **red → green → refactor**: (1) escribe primero un
  test que falla por el comportamiento esperado, incluido un caso de error o de
  permiso denegado; (2) código mínimo para pasarlo; (3) refactoriza con la suite
  en verde. Sin test en rojo previo no hay feature terminada.
- Vitest es el runner (`npm test` en `client/` y `server/`). Si falta en un
  proyecto, instálalo como dependencia de desarrollo (`npm install --save-dev vitest`).
  La documentación o configuración sin cambio de comportamiento queda exenta del ciclo.
- Los tests se organizan **siempre como los ya existentes**: en `client/test/` y
  `server/test/` (nunca en `src/`), fichero `*.test.js(x)` nombrado por
  funcionalidad o módulo (`health`, `listaCompra.model`), imports explícitos de
  `vitest`, y casos con nombre descriptivo del comportamiento, error incluido.
- Cliente: jsdom (config en `client/vite.config.js`), React Testing Library,
  `afterEach(cleanup)` (+ `vi.unstubAllGlobals()` si se stubbea `fetch`) y
  consultas por rol/texto. Servidor: `supertest` contra `src/app.js` (sin puerto
  fijo; no necesita skill propia, basta `vitest-skill`), `vi.mock`/`vi.hoisted`
  de la persistencia (`mongoose`/modelos) y validación real del esquema con
  `vi.importActual` cuando aplique. Los E2E de navegador van con
  `webapp-testing` (Playwright), fuera de la suite Vitest.

## Proyecto

Apañao es una app fullstack (stack MERN: MongoDB, Express, React, Node) para ayudar
a estudiantes y jóvenes que viven solos a gestionar su alimentación diaria
(despensa, menús, lista de la compra, alergias).

- `client/` — SPA React + Vite (puerto 5173). Dentro de `src/`: `api/`, `store/`,
  `hooks/`, `components/`, `features/`, `pages/`, `routes/`, `utils/`, `styles/`.
- `server/` — API REST Express + Mongoose (puerto 3000 por defecto, prefijo `/api/v1`).
  Dentro de `server/src/`: `config/`, `models/`, `routes/`, `controllers/`,
  `services/`, `middlewares/`, `validators/`, `utils/`.

## Comandos y verificación

- Dos proyectos independientes: `cd server && npm install && npm run dev` y
  `cd client && npm install && npm run dev` (dos terminales).
- Servidor: `npm run dev` (nodemon) / `npm start`; cliente: `npm run dev` / `npm run build` / `npm run preview`.
- Verificación: desde el/los proyecto(s) afectado(s), `npm test` y `npm run lint`.
  Cada cambio de API debe cubrir el caso correcto y al menos un error o denegación
  de permisos de la issue. El workflow `.github/workflows/test.yml` ejecuta lo
  mismo en CI para `client/` y `server/` en `push`/`pull_request` a `main`/`develop`.
- Salud: `GET /api/health` → `200` si la base de datos responde, `503` si no.

## Entorno

- `server/.env` (variables como `MONGODB_URI`, `JWT_SECRET`, ...) y `client/.env`
  (URL de la API). El `.env` no se versiona; `.env.example` solo lleva nombres de
  variables y valores de ejemplo. No subir secretos ni pegar credenciales o datos
  personales reales en el chat (las sesiones se registran en Langfuse).

## Skills y método DAWFS

```markdown
Carga y aplica siempre la skill `metodo-dawfs` de `.opencode/skills/metodo-dawfs/SKILL.md`
antes de diseñar, implementar, dividir trabajo en issues o depurar en este proyecto.
Si no puedes cargarla, avisa al estudio y espera a que esté disponible antes de continuar con esa tarea.
```

- Carga la skill `mongodb-schema-design` (`.opencode/skills/mongodb-schema-design/SKILL.md`) cuando
  diseñes modelos de datos o decidas entre *embed* y *referencia*.
- Carga la skill `security-best-practices` (`.opencode/skills/security-best-practices/SKILL.md`) cuando
  toques entradas de usuario, autenticación, permisos o datos, o si se pide una revisión o
  código seguro por defecto.

## Flujo DAWFS

- Con la issue: resumirla en una frase, comprobar criterios de aceptación y al menos
  un caso de error. Si falta algo, ayudar a redactarla y esperar a que se concrete.
- Decisiones con consecuencias: `[PREGUNTA]` → esperar; `[ALTERNATIVAS]` → esperar;
  `[DECISIÓN]` → registrar y confirmar. **Termina el turno y espera la respuesta.**
- Trozo pequeño: `[PLAN]` con ficheros a crear/modificar y primer resultado verificable →
  pregunta «¿Apruebas este primer trozo?» → **esperar aprobación antes de editar**.
- Implementar solo el trozo aprobado. Si algo sale fuera del plan o hay contradicciones,
  parar y exponer la duda.
- Ante un fallo: investigar la causa, proponer el arreglo mínimo en `[PLAN]` y esperar.
- Cierre con `[COMPROBACIÓN]`: mostrar el cambio, recorrer el flujo real del dato,
  `npm test` y `npm run lint` en los proyectos afectados, probar el caso de error,
  **actualizar `ESTADO.md`**, enseñar y comprobar que se entiende; cerrar con
  pregunta de defensa.

## Git y permisos

- Rama `feature/<n.º>-<tarea>` desde `develop` por cada issue; PR a `develop` con
  revisión de otra persona. `develop` y `main` protegidos (PR obligatoria y aprobación
  de otra persona).
- El agente solo hace commit o push si se le pide.
- Los commits siguen la convención de mensajes profesionales: tipo (`feat`, `fix`,
  `docs`, `chore`, ...) + resumen en minúsculas y sin acentos, p. ej.
  `feat: add pantry endpoint`.
- Pregunta antes de añadir dependencias, cambiar la API o el modelo, borrar datos o
  ficheros, o tocar trabajo ajeno, `AGENTS.md`, las skills o la CI.

## Estilo

- JavaScript con módulos ES (`import` / `export`). Explicaciones en español; nombres de
  código, rutas y mensajes de commit en inglés. Un fichero del proyecto sirve de ejemplo
  de estilo.

## Estado y seguimiento — `ESTADO.md`

- `ESTADO.md` (raíz) es la **fuente única de progreso**; este archivo no describe
  el estado del repo. Al empezar cualquier tarea, léelo junto a la issue y al
  sprint activo. Forma de trabajar obligatoria junto a `metodo-dawfs` y TDD.
- Al terminar **cualquier objetivo** (y al detectar un bloqueo), actualiza
  `ESTADO.md` en el mismo trozo: objetivo/issue, estado (`Pendiente`, `En curso`,
  `Verificado`, `Bloqueado`), evidencia comprobable (test, PR/commit, comando) y
  siguiente paso. Sin evidencia no se marca `Verificado`.
- Langfuse: registro activado por proyecto en `.opencode/opencode.json`
  (`@langfuse/opencode-observability-plugin@0.7.0`); clave personal en
  `~/.config/opencode/opencode-langfuse.json`.
- OpenCode debe abrirse en la raíz del repositorio para que cargue `AGENTS.md` y las skills.

## Referencias

- `ESTADO.md`, `README.md`, `client/README.md`, `server/README.md`, `docs/CONTRATO.md`,
  `docs/PROPUESTA.md`, `docs/propuesta/`, `docs/sprint3.md` y `docs/sprints/sprint1.md`.
