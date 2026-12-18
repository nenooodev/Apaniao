import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiUrl } from '../src/api/apiUrl.js';

describe('apiUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('antepone VITE_APP_API a la ruta de la API', () => {
    vi.stubEnv('VITE_APP_API', 'https://apaniao.onrender.com');

    expect(apiUrl('/api/auth/login')).toBe(
      'https://apaniao.onrender.com/api/auth/login'
    );
  });

  it('quita la barra final de VITE_APP_API para no duplicarla', () => {
    vi.stubEnv('VITE_APP_API', 'https://apaniao.onrender.com/');

    expect(apiUrl('/api/health')).toBe(
      'https://apaniao.onrender.com/api/health'
    );
  });

  it('sin VITE_APP_API mantiene la ruta relativa del proxy de desarrollo', () => {
    vi.stubEnv('VITE_APP_API', '');

    expect(apiUrl('/api/lista-compra')).toBe('/api/lista-compra');
  });
});

describe('modulos de la API', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('login llama a la URL desplegada cuando VITE_APP_API esta definida', async () => {
    vi.stubEnv('VITE_APP_API', 'https://apaniao.onrender.com');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ user: { id: 'u1' } })
    });
    vi.stubGlobal('fetch', fetchMock);

    const { login } = await import('../src/api/auth.js');
    await login({ email: 'ana@example.com', password: 'secreta123' });

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://apaniao.onrender.com/api/auth/login'
    );
  });

  it('health consulta la URL desplegada cuando VITE_APP_API esta definida', async () => {
    vi.stubEnv('VITE_APP_API', 'https://apaniao.onrender.com');
    const fetchMock = vi.fn().mockResolvedValue({ status: 200 });
    vi.stubGlobal('fetch', fetchMock);

    const { consultarHealth } = await import('../src/api/health.js');
    await consultarHealth();

    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://apaniao.onrender.com/api/health'
    );
  });
});
