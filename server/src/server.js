import { config, validarConfig } from './config/env.js';
import { conectarBD } from './config/db.js';
import app from './app.js';

async function main() {
  validarConfig();
  try {
    await conectarBD(config.mongoUri);
    app.listen(config.port, () => {
      console.log(`API listening on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Error al conectar a MongoDB:', error.message);
    process.exit(1);
  }
}

main();
