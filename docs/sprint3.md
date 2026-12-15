# Planning del Sprint 3 — Apañao

> **Duración:** 6 días  
> **Equipo:** Afri, Manu, Aarón y Antonio  
> **Stack:** React + Vite · Node.js + Express · MongoDB Atlas + Mongoose  
> **Objetivo:** consolidar el sistema de usuarios, implementar la administración básica, completar la lista de la compra y preparar Apañao como PWA instalable.

---

## 1. Objetivo del sprint

Al finalizar el Sprint 3, una persona debe poder registrarse, iniciar y cerrar sesión, mantener sus datos aislados, editar su perfil y preferencias, y utilizar la aplicación desde el móvil.

Además, debe existir un acceso administrativo protegido y la lista de la compra debe funcionar conectada a la API.

El trabajo se organizará por **funcionalidades completas (vertical slices)**. Cada integrante participará en frontend, backend, persistencia en MongoDB e integración/despliegue. No se dividirá el equipo en personas que trabajen exclusivamente en una capa.

## 2. Alcance y prioridades

### Prioridad P0 — Imprescindible

- Registro, inicio y cierre de sesión.
- Persistencia y restauración de la sesión.
- Protección de rutas privadas y endpoints.
- Roles de usuario y administrador.
- Aislamiento de datos: cada usuario solo puede consultar y modificar sus propios datos.
- Perfil y preferencias/alérgenos.
- Integración funcional de la lista de la compra con la API.
- Despliegue integrado y comprobación del flujo completo.

### Prioridad P1 — Objetivo del sprint

- Panel de administración básico.
- Gestión administrativa de usuarios: consultar, modificar lo permitido y desactivar.
- Configuración PWA: manifest, iconos y modo standalone.
- Service Worker con estrategia de caché básica y segura.
- Comprobación de instalación y experiencia móvil.

### Fuera del alcance obligatorio

Si P0 y P1 no están terminados, no se añadirá trabajo nuevo de favoritos, recuperación de contraseña, notificaciones push, estadísticas avanzadas ni funcionalidades extra de recetas. Podrán pasar a otro sprint.

---

## 3. Issues existentes que debemos reutilizar

Las siguientes issues aparecían abiertas en el repositorio al preparar este planning. **Abierta no significa necesariamente que el trabajo no esté hecho**: antes de empezar, hay que revisar código, commits, PRs y criterios de aceptación para actualizar su estado real.

### Backend

- [#55 — Modelo de usuario](https://github.com/nenooodev/Apaniao/issues/55)
- [#56 — Registro de usuarios](https://github.com/nenooodev/Apaniao/issues/56)
- [#57 — Inicio de sesión con JWT](https://github.com/nenooodev/Apaniao/issues/57)
- [#58 — Middleware de autenticación](https://github.com/nenooodev/Apaniao/issues/58)
- [#59 — Consulta y actualización del perfil](https://github.com/nenooodev/Apaniao/issues/59)
- [#60 — Gestión de alérgenos](https://github.com/nenooodev/Apaniao/issues/60)
- [#165 — Preparación de la API](https://github.com/nenooodev/Apaniao/issues/165)

### Frontend

- [#77 — Gestión global de sesión](https://github.com/nenooodev/Apaniao/issues/77)
- [#78 — Página de registro](https://github.com/nenooodev/Apaniao/issues/78)
- [#79 — Página de inicio de sesión](https://github.com/nenooodev/Apaniao/issues/79)
- [#80 — Protección de rutas privadas](https://github.com/nenooodev/Apaniao/issues/80)
- [#81 — Página de perfil](https://github.com/nenooodev/Apaniao/issues/81)
- [#82 — Gestión de alérgenos](https://github.com/nenooodev/Apaniao/issues/82)
- [#93 — Diseño responsive](https://github.com/nenooodev/Apaniao/issues/93)
- [#95 — Conexión de vistas con la API](https://github.com/nenooodev/Apaniao/issues/95)
- [#96 — Cierre y persistencia de sesión](https://github.com/nenooodev/Apaniao/issues/96)

### Base de datos

- [#97 — Esquema de usuarios](https://github.com/nenooodev/Apaniao/issues/97)
- [#105 — Aislamiento de datos por usuario](https://github.com/nenooodev/Apaniao/issues/105)
- [#101 — Esquema de listas de la compra](https://github.com/nenooodev/Apaniao/issues/101)
- [#102 — Relaciones entre documentos](https://github.com/nenooodev/Apaniao/issues/102)

### Lista de la compra

- [#168 — Conectar la lista de la compra con la API](https://github.com/nenooodev/Apaniao/issues/168)
- [#169 — Actualizar estado y eliminar productos (PATCH y DELETE)](https://github.com/nenooodev/Apaniao/issues/169)

### QA y despliegue

- [#109 — Entorno de pruebas del backend](https://github.com/nenooodev/Apaniao/issues/109)
- [#110 — Pruebas de registro y autenticación](https://github.com/nenooodev/Apaniao/issues/110)
- [#111 — Pruebas de perfil](https://github.com/nenooodev/Apaniao/issues/111)
- [#112 — Pruebas de alérgenos](https://github.com/nenooodev/Apaniao/issues/112)
- [#117 — Protección de rutas y datos privados](https://github.com/nenooodev/Apaniao/issues/117)
- [#118 — Pruebas de integración frontend-backend](https://github.com/nenooodev/Apaniao/issues/118)
- [#119 — Pruebas funcionales del MVP](https://github.com/nenooodev/Apaniao/issues/119)
- [#120–#130 — Preparación, despliegue y verificación](https://github.com/nenooodev/Apaniao/issues/120)

No se deben duplicar estas tareas. Se comprobará especialmente el estado real de #168 y #169 antes de volver a implementar operaciones de la lista.

---

## 4. Nuevas issues propuestas

Crear únicamente después de revisar que no estén ya cubiertas por otra issue o por código existente.

| ID propuesto | Título | Criterio de aceptación |
|---|---|---|
| NEW-BE-01 | Implementar roles y autorización de administrador | El usuario tiene un rol persistido y el servidor comprueba permisos en cada endpoint protegido. |
| NEW-BE-02 | Crear endpoints de gestión administrativa de usuarios | Un administrador puede listar usuarios y realizar las acciones permitidas; un usuario normal recibe 403. |
| NEW-FE-01 | Crear panel de administración | El panel muestra los usuarios y permite las acciones administrativas definidas. |
| NEW-PWA-01 | Configurar manifest e instalación PWA | La aplicación tiene nombre, iconos, colores y modo standalone correctamente configurados. |
| NEW-PWA-02 | Implementar Service Worker y caché básica | Los recursos estáticos se sirven mediante una estrategia definida; no se cachean respuestas privadas ni datos sensibles. |
| NEW-QA-01 | Probar roles, permisos y aislamiento | Se verifica el acceso permitido/denegado y que dos cuentas no puedan acceder a los datos de la otra. |
| NEW-QA-02 | Validar instalación y funcionamiento PWA | Se comprueba instalación y navegación en dispositivos y navegadores compatibles. |

**Reutilizar en lugar de duplicar:** #93 ya contempla responsive; #117 cubre rutas y datos privados; #118 y #119 contemplan integración y pruebas funcionales; #127 trata HTTPS si corresponde. Ampliar sus criterios si hace falta, en vez de abrir issues repetidas.

---

## 5. Reparto de trabajo

Los responsables indicados son referentes de cada funcionalidad, no propietarios exclusivos de una capa. Las asignaciones actuales de GitHub no se cambian automáticamente: el equipo debe acordar los cambios al iniciar el sprint.

### Afri — Autenticación y sesión

- **Frontend:** completar registro, login, contexto de sesión, persistencia y cierre de sesión (#77–#80 y coordinación con #96).
- **Backend:** trabajar en registro, login, JWT y middleware (#55–#58).
- **MongoDB:** revisar el modelo de usuario y la persistencia de credenciales y rol (#97 y NEW-BE-01).
- **Integración/despliegue:** comprobar variables de entorno, flujo completo y restauración de sesión en el entorno desplegado.
- **Pruebas:** validar registro, login, logout, token caducado y rutas privadas (#110 y #117).

### Manu — Administración

- **Frontend:** construir el panel y las vistas de gestión (NEW-FE-01).
- **Backend:** colaborar en los endpoints administrativos y control de permisos (NEW-BE-01 y NEW-BE-02).
- **MongoDB:** integrar el rol del usuario y comprobar las consultas administrativas.
- **Integración/despliegue:** conectar el panel con la API desplegada y verificar respuestas 401/403.
- **Pruebas:** comprobar que un usuario normal no puede ejecutar acciones de administrador (NEW-QA-01).

### Aarón — Perfil, preferencias y datos

- **Frontend:** completar edición del perfil y preferencias/alérgenos (#81 y #82).
- **Backend:** completar consulta y actualización de perfil y alérgenos (#59 y #60).
- **MongoDB:** revisar esquema, validaciones y aislamiento de datos (#97 y #105).
- **Integración/despliegue:** verificar persistencia real en MongoDB Atlas desde el entorno desplegado.
- **Pruebas:** validar cambios de perfil, preferencias y separación entre cuentas (#111, #112 y #117).

### Antonio — PWA y lista de la compra

- **Frontend:** implementar manifest, iconos, instalación y Service Worker (NEW-PWA-01 y NEW-PWA-02); revisar responsive junto al equipo (#93).
- **Backend:** colaborar en la integración de operaciones de la lista con la API (#165, #168 y #169).
- **MongoDB:** revisar que los elementos de la lista estén relacionados con su usuario y persistan correctamente (#101 y #102).
- **Integración/despliegue:** comprobar HTTPS, configuración de producción y comportamiento de la PWA desplegada (#124–#128).
- **Pruebas:** validar lista de la compra y experiencia PWA en móvil (NEW-QA-02).

### Responsabilidad compartida

- Cada funcionalidad debe tener al menos una persona que implemente y otra que revise.
- Nadie debe dar por terminada una tarea sin probar la integración con las otras capas.
- Todos deben participar en revisión de PRs, pruebas cruzadas y despliegue.
- Los responsables actuales de las issues deben coordinarse antes de cambiar asignaciones.

---

## 6. Calendario de los seis días

| Día | Objetivo | Entregables |
|---|---|---|
| **Día 1 — Auditoría y diseño** | Revisar issues y código; comprobar qué está realmente terminado; acordar contratos API, roles, modelo de usuario y criterios PWA. | Issues actualizadas, nuevas issues aprobadas, tareas asignadas, ramas creadas y contratos definidos. |
| **Día 2 — Base funcional** | Completar estructura de autenticación, roles, perfil y PWA; comenzar panel administrativo y conexión de lista. | Modelos y endpoints iniciales; pantallas y navegación base; manifest inicial. |
| **Día 3 — Persistencia e integración** | Conectar frontend, API y MongoDB; aplicar autorización y aislamiento; continuar lista y Service Worker. | Registro/login conectados; perfil persistente; endpoints protegidos; lista conectada parcialmente. |
| **Día 4 — Completar funcionalidades** | Terminar panel básico, gestión de perfil/alérgenos, operaciones de lista y configuración PWA. | Flujos principales completos en entorno de desarrollo; instalación PWA preparada. |
| **Día 5 — Pruebas y correcciones** | Ejecutar pruebas de integración, permisos, aislamiento, responsive y PWA; corregir errores. | Casos de prueba superados, bugs críticos resueltos y PRs revisadas. |
| **Día 6 — Entrega** | Verificación final, despliegue, documentación y demostración. | Versión desplegada, documentación actualizada, issues cerradas solo si cumplen DoD y demo preparada. |

---

## 7. Definition of Done (DoD)

Una issue solo se cierra cuando:

- [ ] Cumple todos sus criterios de aceptación.
- [ ] El frontend está conectado a la API cuando corresponde.
- [ ] Los datos se guardan y recuperan correctamente desde MongoDB.
- [ ] Se validan entradas y se gestionan errores.
- [ ] Se comprueban autenticación, autorización y propiedad de los datos.
- [ ] Se han ejecutado las pruebas correspondientes.
- [ ] Está integrada en la rama acordada y ha sido revisada mediante PR.
- [ ] No introduce errores críticos en otras funcionalidades.
- [ ] La documentación y configuración necesarias están actualizadas.

No se cerrarán issues solo porque exista una pantalla o un endpoint: el flujo debe funcionar de extremo a extremo.

---

## 8. Criterios de aceptación del sprint

El sprint se considerará satisfactorio si se puede demostrar todo lo siguiente:

1. Una persona nueva puede registrarse e iniciar sesión.
2. La sesión se mantiene al recargar y se puede cerrar correctamente.
3. Un usuario puede editar su perfil y sus preferencias.
4. Dos usuarios distintos no pueden consultar ni modificar los datos privados del otro.
5. Un administrador puede acceder al panel y gestionar usuarios según los permisos definidos.
6. Un usuario normal no puede acceder al panel ni a endpoints administrativos.
7. La lista de la compra permite consultar, añadir, actualizar y eliminar productos, con persistencia.
8. Apañao se puede instalar como PWA en los entornos compatibles y abre en modo aplicación.
9. La versión desplegada funciona con HTTPS y las variables de producción correctas.

---

## 9. Riesgos y decisiones técnicas

- **Alcance:** seis días es un plazo ajustado. Si la autenticación, aislamiento o lista de la compra no están estables, se priorizarán antes que extras visuales.
- **Seguridad:** ocultar botones en el frontend no protege una ruta. Los permisos deben validarse siempre en el backend.
- **PWA:** el Service Worker requiere un contexto seguro (HTTPS en producción; localhost durante desarrollo). No se deben cachear respuestas privadas, tokens ni información personal.
- **iOS:** la instalación se comprobará desde Safari mediante «Añadir a pantalla de inicio»; el comportamiento puede diferir del de Android.
- **Datos:** cualquier consulta de datos privados debe filtrar por el usuario autenticado en el servidor.
- **Despliegue:** no se publicarán secretos ni credenciales en el repositorio.

---

## 10. Seguimiento diario

Al final de cada día, cada integrante actualizará sus issues y dejará constancia de:

- Qué ha terminado.
- Qué queda pendiente.
- Qué bloqueos tiene.
- Qué necesita de otra persona.
- Enlace a PR o commit relacionado.

**Regla del sprint:** terminar e integrar menos funcionalidades correctamente es preferible a acumular pantallas o endpoints sin conectar.
