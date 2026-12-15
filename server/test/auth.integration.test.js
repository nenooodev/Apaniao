import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_ACCESS_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.JWT_ACCESS_TTL = '15m';
process.env.JWT_REFRESH_TTL = '7d';

const app = (await import('../src/app.js')).default;
const { default: User } = await import('../src/models/User.js');

const DATOS = {
  nombre: 'Afri',
  email: 'afri@example.com',
  password: 'secreto123'
};

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await User.init();
}, 120000);

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 120000);

describe('Integración de autenticación con MongoDB temporal (#110/#117)', () => {
  it('persiste el registro y guarda la contraseña hasheada', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...DATOS, email: 'AFRI@example.com' });

    expect(res.status).toBe(201);
    expect(await User.countDocuments({})).toBe(1);

    const stored = await User.findOne({ email: 'afri@example.com' });
    expect(stored).not.toBeNull();
    expect(stored.email).toBe('afri@example.com');
    expect(stored.rol).toBe('user');
    expect(stored.password).not.toBe(DATOS.password);
    expect(stored.password).toMatch(/^\$2[aby]\$\d{2}\$/);
    await expect(stored.compararPassword(DATOS.password)).resolves.toBe(true);
    await expect(stored.compararPassword('incorrecta')).resolves.toBe(false);
  });

  it('respeta el email único en la API y en el modelo', async () => {
    const primero = await request(app).post('/api/auth/register').send(DATOS);
    expect(primero.status).toBe(201);

    const segundo = await request(app)
      .post('/api/auth/register')
      .send({ ...DATOS, nombre: 'Otra persona' });
    expect(segundo.status).toBe(409);
    expect(segundo.body).toEqual({ error: 'El email ya está registrado' });

    await expect(
      User.create({ ...DATOS, nombre: 'Otra persona' })
    ).rejects.toMatchObject({ code: 11000 });

    expect(await User.countDocuments({})).toBe(1);
  });

  it('comprueba la contraseña real con bcrypt al iniciar sesión', async () => {
    const registro = await request(app).post('/api/auth/register').send(DATOS);
    expect(registro.status).toBe(201);

    const incorrecto = await request(app)
      .post('/api/auth/login')
      .send({ email: DATOS.email, password: 'incorrecta' });
    expect(incorrecto.status).toBe(401);
    expect(incorrecto.body).toEqual({ error: 'Credenciales inválidas' });

    const correcto = await request(app)
      .post('/api/auth/login')
      .send({ email: DATOS.email, password: DATOS.password });
    expect(correcto.status).toBe(200);
    expect(correcto.body.user).toMatchObject({
      nombre: 'Afri',
      email: 'afri@example.com',
      rol: 'user'
    });
    expect(correcto.body.user).not.toHaveProperty('password');
  });

  it('recupera la sesión desde MongoDB y la invalida al borrar el usuario', async () => {
    const agent = request.agent(app);

    const registro = await agent.post('/api/auth/register').send(DATOS);
    expect(registro.status).toBe(201);

    const stored = await User.findOne({ email: DATOS.email });
    expect(stored).not.toBeNull();

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body).toEqual({
      user: {
        id: String(stored._id),
        nombre: 'Afri',
        email: 'afri@example.com',
        rol: 'user'
      }
    });
    expect(me.body.user).not.toHaveProperty('password');

    await stored.deleteOne();

    const meBorrado = await agent.get('/api/auth/me');
    expect(meBorrado.status).toBe(401);
    expect(meBorrado.body).toEqual({ error: 'Usuario no encontrado' });

    const refreshBorrado = await agent.post('/api/auth/refresh');
    expect(refreshBorrado.status).toBe(401);
    expect(refreshBorrado.body).toEqual({ error: 'Usuario no encontrado' });
  });
});
