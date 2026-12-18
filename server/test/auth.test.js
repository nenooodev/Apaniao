import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = 'test-access-secret';
const REFRESH_SECRET = 'test-refresh-secret';

const mocks = vi.hoisted(() => ({
  findOne: vi.fn(),
  create: vi.fn(),
  findById: vi.fn()
}));

vi.mock('../src/models/User.js', () => ({ default: mocks }));

process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
process.env.JWT_REFRESH_SECRET = REFRESH_SECRET;
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL = '7d';

const app = (await import('../src/app.js')).default;
const { default: UserReal } = await vi.importActual('../src/models/User.js');

function crearUsuario(overrides = {}) {
  return {
    _id: 'u1',
    nombre: 'Afri',
    email: 'afri@example.com',
    password: 'hash-secreto',
    rol: 'user',
    compararPassword: vi.fn(async (candidate) => candidate === 'secreto123'),
    ...overrides
  };
}

function consulta(user) {
  return {
    select: vi.fn(async () => user),
    then(resolve, reject) {
      return Promise.resolve(user).then(resolve, reject);
    }
  };
}

function prepararUsuarioExistente(user) {
  mocks.findOne.mockResolvedValue(user);
  mocks.findById.mockImplementation(() => consulta(user));
}

function accessToken(overrides = {}, secret = ACCESS_SECRET, expiresIn = '15m') {
  const user = crearUsuario(overrides);
  return jwt.sign(
    { sub: user._id, rol: user.rol },
    secret,
    { expiresIn }
  );
}

function refreshToken(overrides = {}, secret = REFRESH_SECRET, expiresIn = '7d') {
  const user = crearUsuario(overrides);
  return jwt.sign({ sub: user._id }, secret, { expiresIn });
}

function cookiesDe(res) {
  return res.headers['set-cookie'] ?? [];
}

function assertCookiesAuth(res) {
  const cookies = cookiesDe(res).join('; ');
  expect(cookies).toContain('accessToken=');
  expect(cookies).toContain('refreshToken=');
  expect(cookies).toContain('HttpOnly');
}

function assertCookiesLimpiadas(res) {
  const cookies = cookiesDe(res).join('; ');
  expect(cookies).toContain('accessToken=;');
  expect(cookies).toContain('refreshToken=;');
  expect(cookies).toContain('Expires=Thu, 01 Jan 1970 00:00:00 GMT');
  expect(cookies).toContain('HttpOnly');
}

beforeEach(() => {
  mocks.findOne.mockReset().mockResolvedValue(null);
  mocks.findById.mockReset().mockImplementation(() => consulta(null));
  mocks.create.mockReset().mockImplementation(async (datos) => {
    const usuario = new UserReal(datos);
    await usuario.validate();
    return usuario;
  });
});

describe('POST /api/auth/register', () => {
  it('registra un usuario, devuelve 201 y cookies httpOnly sin password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Afri',
        email: 'AFRI@example.com',
        password: 'secreto123'
      });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      nombre: 'Afri',
      email: 'afri@example.com',
      rol: 'user'
    });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('password');
    assertCookiesAuth(res);
    expect(mocks.create).toHaveBeenCalledTimes(1);
  });

  it('responde 409 si el email ya está registrado', async () => {
    mocks.findOne.mockResolvedValue(crearUsuario());

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Afri',
        email: 'afri@example.com',
        password: 'secreto123'
      });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'El email ya está registrado' });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('responde 400 si faltan datos obligatorios', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Afri' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'nombre, email y password son obligatorios'
    });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it('responde 400 si el email no es válido', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Afri',
        email: 'no-es-un-email',
        password: 'secreto123'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('El email no es válido');
  });

  it('responde 400 si la contraseña es demasiado corta', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        nombre: 'Afri',
        email: 'afri@example.com',
        password: '123'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('password');
  });
});

describe('POST /api/auth/login', () => {
  it('inicia sesión correctamente y no expone la contraseña', async () => {
    const user = crearUsuario();
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'AFRI@example.com', password: 'secreto123' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      user: {
        id: 'u1',
        nombre: 'Afri',
        email: 'afri@example.com',
        rol: 'user'
      }
    });
    expect(res.body.user).not.toHaveProperty('password');
    assertCookiesAuth(res);
    expect(user.compararPassword).toHaveBeenCalledWith('secreto123');
  });

  it('responde 401 si la contraseña es incorrecta', async () => {
    const user = crearUsuario({
      compararPassword: vi.fn(async () => false)
    });
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'afri@example.com', password: 'incorrecta' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Credenciales inválidas' });
    expect(cookiesDe(res)).toEqual([]);
  });

  it('responde 401 si el usuario no existe', async () => {
    mocks.findOne.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nadie@example.com', password: 'secreto123' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Credenciales inválidas' });
  });

  it('responde 401 si la cuenta está desactivada aunque las credenciales sean correctas', async () => {
    const user = crearUsuario({ activo: false });
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'afri@example.com', password: 'secreto123' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Cuenta desactivada' });
    expect(cookiesDe(res)).toEqual([]);
    expect(user.compararPassword).toHaveBeenCalledWith('secreto123');
  });
});

describe('GET /api/auth/me', () => {
  it('devuelve el usuario autenticado sin contraseña', async () => {
    const user = crearUsuario();
    prepararUsuarioExistente(user);

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `accessToken=${accessToken(user)}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      user: {
        id: 'u1',
        nombre: 'Afri',
        email: 'afri@example.com',
        rol: 'user'
      }
    });
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('responde 401 si no hay token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'No autenticado' });
  });

  it('responde 401 si el token es inválido', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `accessToken=${accessToken({}, 'otro-secreto')}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Token inválido' });
  });

  it('responde 401 si el access token ha caducado', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `accessToken=${accessToken({}, ACCESS_SECRET, -10)}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Token expirado', code: 'TOKEN_EXPIRED' });
  });

  it('responde 401 si el usuario ya no existe', async () => {
    mocks.findById.mockImplementation(() => consulta(null));

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `accessToken=${accessToken({ _id: 'deleted' })}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Usuario no encontrado' });
  });

  it('responde 401 con un token aún válido si la cuenta está desactivada', async () => {
    const user = crearUsuario({ activo: false });
    prepararUsuarioExistente(user);

    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', `accessToken=${accessToken(user)}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Cuenta desactivada' });
  });
});

describe('POST /api/auth/refresh', () => {
  it('renueva las cookies con un refresh token válido', async () => {
    const user = crearUsuario();
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `refreshToken=${refreshToken(user)}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
    assertCookiesAuth(res);
  });

  it('responde 401 si no hay refresh token', async () => {
    const res = await request(app).post('/api/auth/refresh');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'No hay refresh token' });
  });

  it('responde 401 y limpia las cookies si el refresh token ha caducado', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `refreshToken=${refreshToken({}, REFRESH_SECRET, -10)}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      error: 'Refresh token inválido o expirado'
    });
    assertCookiesLimpiadas(res);
  });

  it('responde 401 y limpia las cookies si la cuenta está desactivada', async () => {
    const user = crearUsuario({ activo: false });
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', `refreshToken=${refreshToken(user)}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Cuenta desactivada' });
    assertCookiesLimpiadas(res);
  });
});

describe('POST /api/auth/logout', () => {
  it('cierra la sesión y limpia las cookies', async () => {
    const user = crearUsuario();
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', `accessToken=${accessToken(user)}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
    assertCookiesLimpiadas(res);
  });

  it('responde 401 si se intenta cerrar sesión sin autenticación', async () => {
    const res = await request(app).post('/api/auth/logout');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'No autenticado' });
  });
});

describe('cookies de sesión en producción', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('emite las cookies con SameSite=None y Secure para dominios distintos', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const user = crearUsuario();
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'afri@example.com', password: 'secreto123' });

    expect(res.status).toBe(200);
    const cookies = cookiesDe(res);
    expect(cookies).toHaveLength(2);
    for (const cookie of cookies) {
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('Secure');
      expect(cookie).toContain('SameSite=None');
    }
  });

  it('limpia las cookies con SameSite=None y Secure en producción', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const user = crearUsuario();
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', `accessToken=${accessToken(user)}`);

    expect(res.status).toBe(200);
    const cookies = cookiesDe(res);
    expect(cookies).toHaveLength(2);
    for (const cookie of cookies) {
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('Secure');
      expect(cookie).toContain('SameSite=None');
    }
  });

  it('mantiene SameSite=Lax sin Secure fuera de producción', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    const user = crearUsuario();
    prepararUsuarioExistente(user);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'afri@example.com', password: 'secreto123' });

    expect(res.status).toBe(200);
    for (const cookie of cookiesDe(res)) {
      expect(cookie).toContain('SameSite=Lax');
      expect(cookie).not.toContain('Secure');
    }
  });
});
