import { config, validarConfig } from './config/env.js';
import { conectarBD } from './config/db.js';
import app from './app.js';

const REINTENTO_MS = 5000;

async function conectarConReintento() {
  try {
    await conectarBD(config.mongoUri);
  } catch (error) {
    console.error('Error al conectar a MongoDB:', error.message);
    // .unref() evita que el reintento mantenga vivo el proceso por sí solo
    setTimeout(conectarConReintento, REINTENTO_MS).unref();
  }
}

function main() {
  validarConfig();
  app.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });
  conectarConReintento();
}

main();
