export const config = {
  mongoUri: process.env.MONGODB_URI,
  port: process.env.PORT ?? 3000,
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtAccessTtl: process.env.JWT_ACCESS_TTL ?? '15m',
  jwtRefreshTtl: process.env.JWT_REFRESH_TTL ?? '7d',
};

export function validarConfig() {
  if (!config.mongoUri) {
    console.error('Error: falta la variable de entorno MONGODB_URI');
    console.error('Copia .env.example en .env y rellena MONGODB_URI.');
    process.exit(1);
  }
  if (!config.jwtAccessSecret || !config.jwtRefreshSecret) {
    console.error('Error: faltan JWT_ACCESS_SECRET y/o JWT_REFRESH_SECRET en .env');
    process.exit(1);
  }
}
