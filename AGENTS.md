# AGENTS.md — Apañao

Instrucciones para el agente de OpenCode que trabaja en este repositorio.
El método de trabajo obligatorio del estudio está en la skill `metodo-dawfs`.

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
  de permisos de la issue.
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
  enseñar y comprobar que se entiende; cerrar con pregunta de defensa.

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

## Estado actual del repositorio

- Fase de documentación/propuesta: aún no hay código fuente, tests ni CI en el árbol
  (solo `README.md`, `client/README.md`, `server/README.md`, `docs/`, `.github/ISSUE_TEMPLATE`
  y `.opencode/`). Los scripts de npm son los previstos en los READMEs.
- Langfuse: registro activado por proyecto en `.opencode/opencode.json`
  (`@langfuse/opencode-observability-plugin@0.7.0`); clave personal en
  `~/.config/opencode/opencode-langfuse.json`.
- OpenCode debe abrirse en la raíz del repositorio para que cargue `AGENTS.md` y las skills.

## Referencias

- `README.md`, `client/README.md`, `server/README.md`, `docs/CONTRATO.md`,
  `docs/PROPUESTA.md`, `docs/propuesta/` y `docs/sprints/sprint1.md`.
