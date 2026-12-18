const METODOS = 'GET,POST,PUT,PATCH,DELETE,OPTIONS';
const CABECERAS = 'Content-Type, X-CSRF-Token';

function origenPermitido() {
  return (process.env.WEB_ORIGIN ?? '').trim().replace(/\/+$/, '');
}

/**
 * CORS con credenciales para el frontend desplegado en otro origen.
 *
 * Solo autoriza el origen exacto de WEB_ORIGIN (si está configurada); el resto
 * recibe la respuesta sin cabeceras CORS y el navegador la bloquea. Los
 * preflight OPTIONS se responden aquí con 204 antes de llegar a las rutas.
 */
export function cors(req, res, next) {
  const origin = req.headers.origin;
  const permitido = Boolean(origenPermitido()) && origin === origenPermitido();

  res.setHeader('Vary', 'Origin');
  if (permitido) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }

  if (req.method === 'OPTIONS') {
    if (permitido) {
      res.setHeader('Access-Control-Allow-Methods', METODOS);
      res.setHeader('Access-Control-Allow-Headers', CABECERAS);
    }
    return res.status(204).end();
  }

  return next();
}
