import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const ORIGEN = 'https://apaniao.vercel.app';

const app = (await import('../src/app.js')).default;

describe('CORS con credenciales', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('permite el origen configurado en WEB_ORIGIN con credenciales', async () => {
    vi.stubEnv('WEB_ORIGIN', ORIGEN);

    const res = await request(app).get('/api/auth/me').set('Origin', ORIGEN);

    expect(res.status).toBe(401);
    expect(res.headers['access-control-allow-origin']).toBe(ORIGEN);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
    expect(res.headers.vary).toContain('Origin');
  });

  it('responde el preflight OPTIONS con metodos y cabeceras permitidos', async () => {
    vi.stubEnv('WEB_ORIGIN', ORIGEN);

    const res = await request(app)
      .options('/api/lista-compra')
      .set('Origin', ORIGEN)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type, x-csrf-token');

    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(ORIGEN);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
    expect(res.headers['access-control-allow-methods']).toContain('POST');
    expect(res.headers['access-control-allow-headers'].toLowerCase()).toContain(
      'x-csrf-token'
    );
  });

  it('no autoriza un origen distinto del configurado', async () => {
    vi.stubEnv('WEB_ORIGIN', ORIGEN);

    const res = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'https://malicioso.example')
      .set('Access-Control-Request-Method', 'POST');

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
    expect(res.headers['access-control-allow-credentials']).toBeUndefined();
  });

  it('sin WEB_ORIGIN no autoriza ningun origen cruzado', async () => {
    vi.stubEnv('WEB_ORIGIN', '');

    const res = await request(app).get('/api/auth/me').set('Origin', ORIGEN);

    expect(res.headers['access-control-allow-origin']).toBeUndefined();
    expect(res.headers['access-control-allow-credentials']).toBeUndefined();
  });

  it('quita la barra final de WEB_ORIGIN', async () => {
    vi.stubEnv('WEB_ORIGIN', `${ORIGEN}/`);

    const res = await request(app).get('/api/auth/me').set('Origin', ORIGEN);

    expect(res.headers['access-control-allow-origin']).toBe(ORIGEN);
  });
});
