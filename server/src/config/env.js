export const config = {
  mongoUri: process.env.MONGODB_URI,
  port: process.env.PORT ?? 3000
};

export function validarConfig() {
  if (!config.mongoUri) {
    console.error('Error: falta la variable de entorno MONGODB_URI');
    console.error('Copia .env.example en .env y rellena MONGODB_URI.');
    process.exit(1);
  }
}
