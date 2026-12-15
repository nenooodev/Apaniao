import { randomBytes } from 'node:crypto';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Arranca una MongoDB temporal y después el servidor real de la API.
// Las variables se fijan ANTES de importar src/server.js porque
// src/config/env.js las lee al cargar el módulo. Nada se guarda en disco:
// si el entorno no trae secretos JWT, se generan unos efímeros por ejecución.
const mongoServer = await MongoMemoryServer.create();

process.env.MONGODB_URI = mongoServer.getUri('apaniao-memory');
process.env.JWT_ACCESS_SECRET ??= randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET ??= randomBytes(32).toString('hex');
process.env.JWT_ACCESS_TTL ??= '15m';
process.env.JWT_REFRESH_TTL ??= '7d';
process.env.PORT ??= '3000';

console.log(`MongoDB temporal en ${process.env.MONGODB_URI}`);
console.log(
  `API en http://localhost:${process.env.PORT} (Ctrl+C para parar y borrar la base temporal)`
);

async function cerrar() {
  await mongoServer.stop();
  process.exit(0);
}

process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);

await import('./src/server.js');
