# FUENTES.md — Fuentes de las skills

Fichero de registro de las skills de buenas prácticas que se han elegido para el proyecto. Por cada una queda anotado el **origen**, la **versión**, la **licencia** y el **motivo de la elección**.

## Skills elegidas

### Web Quality — `web-quality-audit`

La skill elegida para **cubrir las prácticas de SEO, accesibilidad y rendimiento** de la aplicación web.

- **Origen:** [`addyosmani/web-quality-skills`](https://github.com/addyosmani/web-quality-skills)
- **Versión:** 2.0
- **Licencia:** MIT
- **Autor:** web-quality-skills
- **Por qué la elegimos:** es la colección más completa de skills de calidad web basada en Lighthouse y Core Web Vitals. Agrupa rendimiento, accesibilidad (WCAG 2.2), SEO técnico y mejores prácticas, con un enfoque de auditoría basado en evidencia.

Incluye como sub-skills: `performance`, `core-web-vitals`, `accessibility`, `seo` y `best-practices`.

### MongoDB — `mongodb-schema-design`

La skill elegida para **aplicar las mejores prácticas de MongoDB** en el modelado de datos.

- **Origen:** [`mongodb/agent-skills`](https://github.com/mongodb/agent-skills) (plugin `mongodb`)
- **Ruta:** `plugins/mongodb/skills/mongodb-schema-design`
- **Versión:** 1.1.0
- **Licencia:** Apache-2.0
- **Por qué la elegimos:** centraliza patrones y antipatrones de modelado (embebido vs referencia, modelo de documento, validación de esquema, límite de 16MB, etc.) y se aplica sobre diseño, revisión o migración de esquemas.

### Modern Web Guidance — `modern-web-guidance`

La skill elegida como **complementaria con la de Web Quality**: aporta guías sobre APIs web modernas, HTML, CSS y JavaScript, y compatibilidad con navegadores.

- **Origen:** [`GoogleChrome/modern-web-guidance`](https://github.com/GoogleChrome/modern-web-guidance)
- **Versión:** 1.0.2
- **Licencia:** Apache-2.0 (código); CC-BY 4.0 (guías)
- **Por qué la elegimos:** complementa a Web Quality con guías actualizadas sobre APIs modernas del navegador, patrones de layout/animation y rendimiento, con enfoque de progressive enhancement y fallbacks ligeros.

### React — `composition-patterns`

La skill elegida para **cubrir las buenas prácticas de React**.

- **Origen:** [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) (skill `composition-patterns`)
- **Nombre:** `vercel-composition-patterns`
- **Versión:** 1.0.0
- **Licencia:** MIT
- **Autor:** Vercel
- **Por qué la elegimos:** evita la proliferación de props booleanas y aplica patrones de composición (compound components, state lifting, render props/context) y cambios de API de React 19.

### Security — `security-best-practices`

La skill elegida para **aplicar las buenas prácticas de seguridad** en el desarrollo.

- **Origen:** [`openai/skills`](https://github.com/openai/skills) (curated: `security-best-practices`)
- **Ruta:** `skills/.curated/security-best-practices`
- **Versión:** No especificada en el skill
- **Licencia:** No especificada en el repositorio
- **Por qué la elegimos:** aplicar buenas prácticas de seguridad (secure-by-default) en el código, con revisiones específicas por lenguaje/framework y modo pasivo de detección de vulnerabilidades.

### TDD y tests — `test-driven-development`, `vitest-skill`, `webapp-testing`

Skills obligatorias junto a `metodo-dawfs` para trabajar con TDD (ver `AGENTS.md`).

- **`test-driven-development`** — Origen: [`mouadja02/skills`](https://github.com/mouadja02/skills) (commit `0be37bf348fa4c6e8704b6129cb0de90232ba2db`), a su vez de Addy Osmani. Licencia: MIT. Por qué: impone el ciclo red → green → refactor y escribir el test antes que el código.
- **`vitest-skill`** — Origen: [`LambdaTest/agent-skills`](https://github.com/LambdaTest/agent-skills) (commit `255b20e66d02f44c40c832b7712272ce76b9fd81`). Licencia: no especificada en el skill. Por qué: patrones de Vitest (`vi.mock`, `vi.stubGlobal`, Testing Library) que ya usa la suite del proyecto, incluida la integración con `supertest` en servidor.
- **`webapp-testing`** — Origen: [`anthropics/skills`](https://github.com/anthropics/skills) (commit `c82f95bc9d46711013adb11f692bcd915f559ce0`). Licencia: Apache-2.0. Por qué: tests E2E de navegador con Playwright para verificar flujos completos frontend→API.

## Otras skills relacionadas ya instaladas

- `metodo-dawfs`: obligatoria para todo el equipo (flujo de trabajo DAWFS).
