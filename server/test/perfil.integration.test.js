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

const CLAVE = 'secreto123';

let mongoServer;

async function registrarAgente(nombre, email) {
  const agente = request.agent(app);
  const res = await agente
    .post('/api/auth/register')
    .send({ nombre, email, password: CLAVE });
  expect(res.status).toBe(201);
  return agente;
}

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

describe('Perfil de usuario autenticado (#59)', () => {
  it('rechaza consultar y editar sin cookie de sesión', async () => {
    const lectura = await request(app).get('/api/users/me');
    const escritura = await request(app)
      .put('/api/users/me')
      .send({ nombre: 'Aarón' });

    expect(lectura.status).toBe(401);
    expect(lectura.body).toEqual({ error: 'No autenticado' });
    expect(escritura.status).toBe(401);
    expect(escritura.body).toEqual({ error: 'No autenticado' });
  });

  it('devuelve solo los datos del propio usuario, sin password y sin cachear', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');

    const res = await agente.get('/api/users/me');

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.user).toMatchObject({
      nombre: 'Afri',
      email: 'afri@example.com',
      rol: 'user',
      alergias: []
    });
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('guarda nombre y email y los recupera persistidos', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');

    const guardado = await agente
      .put('/api/users/me')
      .send({ nombre: 'Aarón', email: 'AARON@example.com' });

    expect(guardado.status).toBe(200);
    expect(guardado.body.user).toMatchObject({
      nombre: 'Aarón',
      email: 'aaron@example.com'
    });
    expect(guardado.body.user).not.toHaveProperty('password');

    const lectura = await agente.get('/api/users/me');
    expect(lectura.body.user).toMatchObject({
      nombre: 'Aarón',
      email: 'aaron@example.com'
    });

    const guardadoEnMongo = await User.findOne({ email: 'aaron@example.com' });
    expect(guardadoEnMongo).not.toBeNull();
    expect(guardadoEnMongo.nombre).toBe('Aarón');
  });

  it('rechaza un email ajeno con 409 y no modifica el perfil', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');
    await registrarAgente('Ana', 'ana@example.com');

    const res = await agente
      .put('/api/users/me')
      .send({ email: 'ana@example.com' });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'El email ya está registrado' });

    const lectura = await agente.get('/api/users/me');
    expect(lectura.body.user.email).toBe('afri@example.com');
  });

  it('rechaza un email mal formado con 400', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');

    const res = await agente
      .put('/api/users/me')
      .send({ email: 'no-es-un-email' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El email no es válido' });
  });

  it('guarda la contraseña nueva hasheada', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');

    const res = await agente
      .put('/api/users/me')
      .send({ password: 'nueva123' });

    expect(res.status).toBe(200);
    expect(res.body.user).not.toHaveProperty('password');

    const guardado = await User.findOne({ email: 'afri@example.com' });
    expect(guardado.password).not.toBe('nueva123');
    expect(guardado.password).toMatch(/^\$2[aby]\$\d{2}\$/);
    await expect(guardado.compararPassword('nueva123')).resolves.toBe(true);
    await expect(guardado.compararPassword(CLAVE)).resolves.toBe(false);
  });

  it('ignora rol, activo e id enviados en el body', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');

    const res = await agente.put('/api/users/me').send({
      nombre: 'Aarón',
      rol: 'admin',
      activo: false,
      id: 'otro-usuario'
    });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ nombre: 'Aarón', rol: 'user' });

    const lectura = await agente.get('/api/users/me');
    expect(lectura.body.user).toMatchObject({ nombre: 'Aarón', rol: 'user' });

    const guardado = await User.findOne({ email: 'afri@example.com' });
    expect(guardado.activo).toBe(true);
  });

  it('rechaza el PUT si no hay ningún campo editable', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');

    const res = await agente.put('/api/users/me').send({ rol: 'admin' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: 'Envía al menos nombre, email o contraseña'
    });
  });

  it('rechaza la sesión de una cuenta desactivada por el admin', async () => {
    const agente = await registrarAgente('Afri', 'afri@example.com');
    await User.updateOne({ email: 'afri@example.com' }, { activo: false });

    const lectura = await agente.get('/api/users/me');
    const escritura = await agente
      .put('/api/users/me')
      .send({ nombre: 'Aarón' });

    expect(lectura.status).toBe(401);
    expect(lectura.body).toEqual({ error: 'Cuenta desactivada' });
    expect(escritura.status).toBe(401);
    expect(escritura.body).toEqual({ error: 'Cuenta desactivada' });
  });
});
