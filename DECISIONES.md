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

## 2026-12-15 · #181 · Lista de la compra personal y PWA

Antonio eligió usar el login existente para que cada persona vea y modifique solo su lista, también al cambiar de dispositivo. Consideró una lista local sin cuenta y una lista compartida, pero ninguna cumple ese objetivo. Los productos de prueba anteriores sin propietario no se atribuyen a ninguna cuenta ni se muestran en listas personales; su borrado exige identificar antes la base y los registros concretos.

Como primer resultado PWA, Antonio eligió poder leer sin conexión la última lista cargada porque una aplicación instalable que no muestra la compra no aporta valor en el supermercado. La copia será de solo lectura y no se guardarán respuestas privadas en la caché del Service Worker. Antes de guardar la copia en el dispositivo habrá que acordar y probar su separación por usuario y el borrado al cerrar sesión o cambiar de cuenta, ajustando con el equipo el criterio del sprint. La API debe aislar los datos antes de habilitar este resultado.

Ayuda de la IA: comparó login, datos locales y lista compartida, identificó el acceso público a la API y el riesgo de filtrar datos entre cuentas o de cachear respuestas privadas.

## 2026-12-15 · #181 · Token CSRF de la lista

Antonio eligió un endpoint que entrega un token CSRF ligado a la sesión para proteger los cambios en la lista de la compra. Acepta una petición adicional porque el coste es pequeño para Apañao y prefiere evitar almacenamiento nuevo y la complejidad de una cookie adicional. El JWT identifica al usuario; el token CSRF se envía en `X-CSRF-Token` con POST, PATCH y DELETE. Esta decisión no extiende la protección a otros módulos.

Ayuda de la IA: explicó que CORS y la cookie JWT por sí solos no evitan los cambios iniciados desde otra web, y comparó token por endpoint, almacenamiento de tokens en servidor y cookie adicional.

## 2026-12-15 · #183 · Icono y alcance de la PWA

Antonio eligió una fiambrera de formas sólidas y pocos detalles para el icono instalable, porque debe funcionar como logo reconocible en móvil y no como ilustración. Descartó una olla y una fiambrera ilustrada. Eligió una sola issue y PR para la instalación y la lectura offline de la última lista personal; la copia será de solo lectura y no mostrará datos de otra cuenta.

Ayuda de la IA: comparó la legibilidad a tamaños pequeños y el coste de dividir la entrega en dos issues frente a mantenerla en una.

## 2026-12-15 · #183 · Identidad y copia offline por cuenta

Antonio eligió guardar la última lista en almacenamiento local separada por cuenta, por ser simple y funcional. La identidad mínima de la última sesión online se conserva al cerrar la app sin salir; al pulsar «Salir» o iniciar sesión con otra cuenta se borra la copia anterior. Un fallo de conexión permite recuperar solo esa identidad local, nunca un `401` o una denegación explícita. No se guardan roles, email ni credenciales como identidad offline; no concede permisos ante la API. Esta protección no sustituye al bloqueo del dispositivo: alguien con acceso a un móvil desbloqueado podría leer el almacenamiento local.

Ayuda de la IA: distinguió caché pública del Service Worker y copia privada por cuenta, y comparó un PIN adicional con la solución local elegida.

## 2026-12-15 · #179 · El administrador no se gestiona a sí mismo

Manu eligió bloquear con `400` cualquier cambio de rol o de estado sobre la propia cuenta, cuando el `:id` coincide con el administrador autenticado: ni el self-degrade a `user`, ni el no-op de subirse a `admin`, ni la auto-desactivación. Motivo: si ya es `admin`, enviarse `admin` no tiene sentido y `user` es self-degrade; y desactivarse a sí mismo dejaría al administrador fuera del sistema al aplicarse la semántica 2 de la desactivación. Así se simplifican el controlador y la UI.

Ayuda de la IA: comparó bloquear solo el degrade frente a bloquear cualquier self-cambio y señaló el riesgo de auto-bloqueo cuando la desactivación revoca la sesión.
