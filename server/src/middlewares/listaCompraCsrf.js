import { createHmac, timingSafeEqual } from 'node:crypto';
import { config } from '../config/env.js';

function tokenDeSesion(accessToken) {
  return createHmac('sha256', config.jwtAccessSecret)
    .update(`lista-compra-csrf:${accessToken}`)
    .digest('hex');
}

export function entregarTokenCsrf(req, res) {
  res.set('Cache-Control', 'no-store');
  return res.json({ token: tokenDeSesion(req.cookies.accessToken) });
}

export function validarTokenCsrf(req, res, next) {
  const recibido = req.get('X-CSRF-Token');
  if (!recibido || !/^[0-9a-f]{64}$/.test(recibido)) {
    return res.status(403).json({ error: 'Token CSRF inválido' });
  }

  const esperado = tokenDeSesion(req.cookies.accessToken);
  if (!timingSafeEqual(Buffer.from(recibido, 'hex'), Buffer.from(esperado, 'hex'))) {
    return res.status(403).json({ error: 'Token CSRF inválido' });
  }
  return next();
}
