# Decisiones

Registro de decisiones con consecuencias del proyecto (método DAWFS).

## 2026-12-09 · #55-58 · Estrategia JWT y registro

El equipo elige **access token (15 min) + refresh token (7 días) en cookies httpOnly** con rotación de refresh token, por ser el estándar seguro y enseñable. Registro valida solo `nombre`, `email`, `password`; `alergias` se configura en perfil.
Ayuda de la IA: comparó tres patrones y recomendó el usado en producción.

## 2026-12-01 · #health-503 · Estado degradado de la API

El estudio eligió (1) mantener el `ping` real a MongoDB (`mongoose.connection.db.command({ ping: 1 })`) además de comprobar `readyState === 1` en `/api/health`, porque `readyState` solo refleja el último estado en memoria por Mongoose y el ping detecta al instante una base caída en caliente, sin falsos positivos; y (2) que el servidor arranque aunque MongoDB esté caído al inicio (registrando el error en consola, sin `process.exit(1)`, y con reintento de conexión), para poder demostrar el HTTP 503 de punta a punta con Express levantado y MongoDB parado, tanto en caída en caliente como en arranque sin base.

Ayuda de la IA: revisó `server/src/` y encontró que el cuerpo 503 usaba `"error"` en lugar de `"degraded"` y que el arranque abortaba con `process.exit(1)`, haciendo inalcanzable el estado 503.

## 2026-12-01 · #162 vs #163 · Tests de la portada

El estudio eligió **borrar `client/src/App.test.jsx`** (traído por el PR #162 de la rama `feature/4-cliente`) y conservar `client/test/health.test.jsx`, porque los tests de #162 afirman el contrato antiguo (`status: 'error'`) y literales con punto final que no coinciden con el cuerpo `degraded` que devuelve el servidor actualmente ni con los literales exactos del criterio de La Cata. En la fusión de `develop` también se conservó el `App.jsx` de la rama `#5` (que renderiza `Home` y compara por código HTTP) frente al de #162, por el mismo motivo.

Ayuda de la IA: detectó los 8 conflictos de fusión y la divergencia semántica entre el `App.jsx` de #162 y el contrato actual de `/api/health`.

## 2026-12-06 · #164 · Interfaz de la lista de la compra

Afri eligió implementar la pantalla con React + Vite (stack MERN) en `client/src/features/shopping/`, con CSS normal y estado local en un hook, en lugar de una maqueta HTML/JS vanilla. Motivo: el proyecto exige frameworks y el cliente ya dispone de scaffold React en `develop`. La ruta `/lista-compra` usa React Router (previsto en el stack) y Antonio sustituirá el estado local del hook por las llamadas a `/api/v1/shopping-lists`.

Ayuda de la IA: comprobó que la rama #164 partía de `main` sin el scaffold React, localizó el scaffold en `origin/develop` y comparó las opciones de integración.

Tras recibir el diseño de Stitch, el estudio decidió rehacer la pantalla con la paleta y tipografías de Apañao (Alatsi, Instrument Sans y Spline Sans Mono), cantidad como texto libre (`200 g`, `2 uds`), secciones Frescos/Despensa, hoja inferior para añadir y barra de navegación. La lista arranca vacía: se quitan los datos demo para que el usuario añada sus propios productos y Antonio sustituya el estado del hook por la API.

## 2026-12-08 · #164 · Inicio y barra de navegación

El estudio decidió rediseñar la portada con el diseño `dashboard.html` de Stitch (saludo, comida de hoy, avisos de descongelación y próximos tuppers) manteniendo datos de ejemplo en `useDashboard` hasta que Antonio conecte la API. El indicador de salud de la API se movió de la portada a la ruta `/estado` para no ensuciar el inicio. La barra inferior pasa a cinco pestañas: Inicio, Mis tuppers, Planificador, Despensa y **Compra** (bolsa de la compra, activa en `/lista-compra`); Mis tuppers y Planificador quedan deshabilitados hasta que existan sus pantallas.
## 2026-12-08 · #165 · Modelo y rutas de la lista de la compra

El estudio eligió (1) guardar **cada producto como documento independiente** en la colección `listaCompra`, con campos obligatorios `nombre` (String, trim, no vacío) y `cantidad` (Number > 0), y opcionales `comprado` (Boolean, default `false`) y `unidad` (String, default `'ud'`), modelo acordado con Aarón; y (2) exponer `GET` y `POST` en **`/api/lista-compra` sin prefijo `/v1`**, manteniendo la convención actual de `app.js` frente al `/api/v1/shopping-lists` que preveía `server/README.md`. Añadió además el requisito de rechazar también tipos no numéricos raros en `cantidad` (booleanos, arrays, cadenas) antes de guardar.

Ayuda de la IA: comparó la issue con `server/README.md` y `app.js` para localizar la discrepancia de rutas; verificó con un experimento que el cast por defecto de Mongoose convertiría `true` en `1` y que `cast: false` lo rechaza en la validación, mecanismo elegido para el requisito extra.

## 2026-12-08 · #168 · Cantidad y secciones en la lista de la compra

El estudio eligió normalizar en el cliente la cantidad escrita como texto libre (`200 g`, `2 uds`) antes del `POST /api/lista-compra`: se extrae el número, el resto del texto se envía como `unidad`, y si no hay cifra se usa `1` + `ud` (los valores por defecto del modelo). Motivo: no cambiar el modelo acordado en #165 ni el formulario de #164 mientras se valora con la responsable del frontend pasar a cantidad numérica más selector de unidad. Consideró esa refactorización y ampliar el modelo con `categoria`, y quedan pendientes de hablar con ella. Mientras el modelo no tenga `categoria`, la pantalla asigna Frescos/Despensa con una lista fija de alimentos frescos y manda el resto a Despensa. PATCH y DELETE no entran en esta issue: los implementa otro compañero en el backend.

Ayuda de la IA: comparó el contrato de `client/src/features/shopping/useShoppingList.js` con `server/src/models/ListaCompra.js`, propuso tres alternativas y comprobó que el modelo rechaza cantidades no numéricas con `cast: false`.

## 2026-12-08 · #168 · Confirmación al eliminar y avisos de resultado

El estudio eligió un diálogo propio (`ConfirmDialog`) en lugar de `window.confirm` para confirmar el borrado de un producto, por coherencia con la hoja inferior de añadir, por accesibilidad (dialog modal con foco inicial en Cancelar y cierre con Escape o clic fuera) y para poder reutilizarlo en futuras acciones destructivas. Coste asumido: un componente más que mantener. Los avisos de éxito y error se muestran bajo la cabecera con `role="status"` / `role="alert"` y se borran solos a los 4 segundos, sin añadir librerías de notificaciones.

Ayuda de la IA: implementó el diálogo reutilizando los estilos de la hoja, conectó `PATCH` y `DELETE` con estados de guardado y comparó el coste de `window.confirm` frente al componente propio.

## 2026-12-15 · #96 · Restaurar la sesión al recargar

Afri eligió `GET /api/auth/me` protegido por `autenticar` para recuperar al usuario al recargar, reutilizando el middleware y manteniendo `{ ok: true }` en `refresh`; si el access expiró, el cliente llama a `refresh` y repite `me`. Consideró que `refresh` devuelva el usuario (rota siempre al recargar y mezcla renovar con identificar) y que `me` renueve dentro del servidor (un `GET` con efecto secundario).

Ayuda de la IA: comparó las tres opciones, su coste en peticiones y su encaje con el contrato actual. Detectó además que `User.js` no tenía campo `rol` aunque el controller y `esAdmin` ya lo usaban, así que se añadió con enum `['user', 'admin']` y default `'user'` en este mismo trozo.

## 2026-12-15 · #80 · Protección de rutas

Afri eligió guards explícitos: `PrivateRoute` para `/` y `/lista-compra`, y `GuestRoute` para `/login` y `/registro`, con `Navigate replace` y sin redirigir mientras `iniciando === true`. `/estado` queda pública. Consideró conservar la ruta intentada tras el login, que deja como mejora futura, y un guard global por `pathname`, innecesariamente complejo para las rutas actuales.

Ayuda de la IA: comparó ambas alternativas, su coste de mantenimiento y los riesgos de bucles o flashes durante la restauración de sesión.

## 2026-12-15 · #110/#117 · Estrategia de pruebas de autenticación

Afri eligió Supertest con el modelo `User` mockeado, siguiendo el patrón de `listaCompra.test.js`: las rutas, controladores, middleware, JWT y cookies son reales; solo se simula la persistencia. Para los datos inválidos se aplicará la validación real del esquema de Mongoose. Consideró MongoDB en memoria, descartado por añadir una dependencia, y una base de pruebas en Atlas, descartada por requerir credenciales y ser menos reproducible.

Ayuda de la IA: comparó las opciones y su cobertura sobre persistencia real, índices y hash de contraseñas.

## 2026-12-15 · #110/#117 · Integración con MongoDB temporal

Afri eligió `mongodb-memory-server` para probar la autenticación contra una base de datos temporal y aislada, con usuarios ficticios; al finalizar se cierra la conexión y se elimina la base. Consideró lanzar el `mongod` local con un directorio temporal, dependiente del binario instalado y con limpieza manual, y usar una base `*_test` en Atlas, que requiere credenciales y presenta riesgo de datos residuales.

Ayuda de la IA: comparó las opciones por aislamiento, reproducibilidad, mantenimiento y riesgo para la base compartida.

## 2026-12-15 · #110/#117 · Comprobación E2E local con MongoDB temporal

Afri eligió `mongodb-memory-server` también para la comprobación manual completa: un lanzador local levanta la base temporal, pasa su URI y secretos JWT efímeros por variables de entorno al backend, y Vite sirve el frontend con su proxy a `127.0.0.1:3000`. Nada de ello se guarda en el repo ni toca Atlas. Consideró el `mongod` local con directorio temporal, dependiente del binario instalado y con limpieza manual, y Atlas con usuario desechable, que toca la base compartida y exige limpieza posterior.

Ayuda de la IA: verificó que `server/src/config/env.js` lee el entorno al importar, por lo que el lanzador debe fijar las variables antes de cargar `server.js`, y que el cliente usa rutas relativas con proxy, sin necesitar `client/.env`.

## 2026-12-15 · #179 · Gestión administrativa de usuarios

Manu eligió tres acciones administrativas (listar usuarios, cambiar rol entre `user`/`admin` y activar/desactivar con `activo: Boolean` en `User.js`), con desactivación que bloquea login, refresh y sesión activa (401/403) aunque el JWT siga sin caducar. Motivo: cumple §8.5 y §8.6 sin dejar referencias huérfanas en MongoDB ni disparar el alcance en un sprint corto, y evita que un usuario recién desactivado siga operando con su cookie. Fuera de alcance: editar perfil/contraseña ajenos y borrado físico.

Ayuda de la IA: comparó soft-disable vs borrado físico vs CRUD ampliado y planteó la semántica de `activo` en el flujo de autenticación.

## 2026-12-15 · #59/#81 · Contrato de perfil

Aarón eligió crear `GET` y `PUT /api/users/me` para consultar y editar el perfil, y dejar `GET /api/auth/me` únicamente para restaurar la sesión. Motivo: cumple el contrato de las issues y separa autenticación de gestión de perfil sin editar los ficheros de Afri (`routes/auth.js`, `controllers/auth.js`). Consideró ampliar `auth/me` con `PUT` y un alias que delegara, descartados por mezclar responsabilidades y acoplar módulos.

Ayuda de la IA: revisó el diff del PR #180 y confirmó que `me` sigue intacto y que `autenticar` ya rechaza cuentas desactivadas, por lo que las rutas nuevas heredan esa protección.

## 2026-12-15 · #105 · Documentos huérfanos de la lista

Aarón eligió no migrar ni borrar los documentos antiguos de `listaCompra` sin usuario: las consultas filtrarán siempre por `usuario: req.user._id`, de modo que esos documentos queden inaccesibles. Motivo: cumple #105 sin asignar datos a una cuenta equivocada ni tocar persistencia. Consideró borrarlos y asignarlos a una cuenta semilla, descartados por ser destructivos y por riesgo de mostrar datos ajenos.

Ayuda de la IA: comprobará con un test de dos cuentas que ningún documento sin dueño aparece en la lista.

## 2026-12-15 · #81 · Sincronización de la cabecera

Aarón eligió añadir una acción `actualizarPerfil` en `authStore` que guarda el usuario devuelto por `PUT /api/users/me`, para que `SessionBadge` muestre el nombre nuevo al instante y mantener una única fuente de verdad. Consideró estado local en la página más un refetch de `/api/auth/me`, descartado por dos fuentes de verdad y riesgo de desincronización.

Ayuda de la IA: verificó que el PR #180 no tocó el store y que el enlace de administración de Manu debe conservarse.

## 2026-12-15 · #60/#82 · Catálogo y edición de alérgenos

Aarón eligió (1) `POST /api/users/me/alergias` con `{ alergeno }` y `DELETE /api/users/me/alergias/:alergeno`, en lugar de ampliar la lista blanca del `PUT /api/users/me` con un reemplazo completo; (2) un catálogo único en el servidor (`validators/alergenos.js`) expuesto por `GET /api/alergenos` y protegido con `autenticar`, guardando solo códigos estables en MongoDB; (3) alta y baja idempotentes que devuelven `200` con la lista actual, frente a `409`/`404`; y (4) los 14 alérgenos estándar de etiquetado de la UE. Motivo: cumple las issues sin sobreescribir cambios de otras pestañas, evita duplicados y mantiene una sola fuente de verdad para etiquetas y validación.

Ayuda de la IA: presentó tres alternativas por decisión, recomendó la opción A en todas y aplicó TDD; añadió `enum` y validación de duplicados al modelo `User` como defensa en profundidad. La interfaz muestra etiquetas legibles, oculta del selector los alérgenos ya añadidos y resincroniza el store con la respuesta del servidor.

## 2026-12-15 · #105/#101/#102/#117 · Aislamiento de la lista de la compra

Aarón confirmó las cinco opciones A: (1) añadir `usuario` (ObjectId con `ref: 'User'` e índice) a cada producto de la colección plana, conservando el formato `{ productos }` y el frontend; (2) declarar la referencia sin `populate`, porque devolver datos del usuario en cada producto sería una filtración innecesaria en una consulta privada; (3) responder `404` en PATCH/DELETE de productos ajenos, para no revelar si existen, usando `findOneAndUpdate`/`findOneAndDelete` con `{ _id, usuario: req.user._id }`; (4) `origen` opcional con `default: 'manual'` para cumplir #101 sin tocar la interfaz; y (5) demostrar el aislamiento con un test de integración con dos cuentas reales y MongoDB temporal, descartando la demo E2E por ahora en favor de rapidez y cierre. El dueño siempre se toma de la sesión mediante lista blanca en el `POST`, de modo que un `usuario` inyectado en el cuerpo se ignora.

Ayuda de la IA: presentó alternativas para cada decisión, recomendó la A y aplicó TDD rojo→verde. La verificación con dos agentes cubre vista propia, huérfanos invisibles, 404 sin modificación del documento ajeno, 401 sin sesión, inyección de dueño ignorada y persistencia de `comprado`. Se usó el alias `'ObjectId'` en el esquema para no romper el mock de `mongoose` del test de health. Sin commit ni push: Aarón revisa el slice.

