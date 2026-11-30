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

## Otras skills relacionadas ya instaladas

- `metodo-dawfs`: obligatoria para todo el equipo (flujo de trabajo DAWFS).
