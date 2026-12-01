# Decisiones

Registro de decisiones con consecuencias del proyecto (método DAWFS).

## 2026-12-01 · #health-503 · Estado degradado de la API

El estudio eligió (1) mantener el `ping` real a MongoDB (`mongoose.connection.db.command({ ping: 1 })`) además de comprobar `readyState === 1` en `/api/health`, porque `readyState` solo refleja el último estado en memoria por Mongoose y el ping detecta al instante una base caída en caliente, sin falsos positivos; y (2) que el servidor arranque aunque MongoDB esté caído al inicio (registrando el error en consola, sin `process.exit(1)`, y con reintento de conexión), para poder demostrar el HTTP 503 de punta a punta con Express levantado y MongoDB parado, tanto en caída en caliente como en arranque sin base.

Ayuda de la IA: revisó `server/src/` y encontró que el cuerpo 503 usaba `"error"` en lugar de `"degraded"` y que el arranque abortaba con `process.exit(1)`, haciendo inalcanzable el estado 503.
