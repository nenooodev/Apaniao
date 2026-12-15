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

const ADMIN_DATOS = {
  nombre: 'Manu',
  email: 'manu@example.com',
  password: 'secreto123'
};

const ANA_DATOS = {
  nombre: 'Ana',
  email: 'ana@example.com',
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

async function registrarAdmin() {
  const agent = request.agent(app);
  const registro = await agent.post('/api/auth/register').send(ADMIN_DATOS);
  expect(registro.status).toBe(201);
  await User.updateOne({ email: ADMIN_DATOS.email }, { rol: 'admin' });
  return agent;
}

describe('Integración del cambio de rol administrativo con MongoDB temporal (#179)', () => {
  it('el cambio de rol de un administrador persiste en MongoDB', async () => {
    const admin = await registrarAdmin();
    const registroAna = await request(app).post('/api/auth/register').send(ANA_DATOS);
    expect(registroAna.status).toBe(201);
    const ana = await User.findOne({ email: ANA_DATOS.email });

    const res = await admin
      .patch(`/api/admin/users/${ana._id}/rol`)
      .send({ rol: 'admin' });

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: 'ana@example.com', rol: 'admin' });

    const stored = await User.findById(ana._id);
    expect(stored.rol).toBe('admin');
  });

  it('bloquea el self-degrade del administrador y deja su rol sin tocar en la base', async () => {
    const admin = await registrarAdmin();
    const manu = await User.findOne({ email: ADMIN_DATOS.email });

    const res = await admin
      .patch(`/api/admin/users/${manu._id}/rol`)
      .send({ rol: 'user' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Un administrador no puede cambiar su propio rol' });

    const stored = await User.findById(manu._id);
    expect(stored.rol).toBe('admin');
  });

  it('un usuario normal recibe 403 y no cambia el rol de nadie', async () => {
    await registrarAdmin();
    const registroAna = await request(app).post('/api/auth/register').send(ANA_DATOS);
    expect(registroAna.status).toBe(201);
    const manu = await User.findOne({ email: ADMIN_DATOS.email });

    const anaAgent = request.agent(app);
    const login = await anaAgent.post('/api/auth/login').send({
      email: ANA_DATOS.email,
      password: ANA_DATOS.password
    });
    expect(login.status).toBe(200);

    const res = await anaAgent
      .patch(`/api/admin/users/${manu._id}/rol`)
      .send({ rol: 'user' });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: 'Solo administradores' });

    const stored = await User.findById(manu._id);
    expect(stored.rol).toBe('admin');
  });
});

describe('Desactivación de cuentas con semántica 2 (#179)', () => {
  it('una cuenta desactivada recibe 401 en me, refresh y login con un token aún válido', async () => {
    const agent = request.agent(app);
    const registro = await agent.post('/api/auth/register').send(ANA_DATOS);
    expect(registro.status).toBe(201);

    const antes = await agent.get('/api/auth/me');
    expect(antes.status).toBe(200);

    await User.updateOne({ email: ANA_DATOS.email }, { activo: false });

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(401);
    expect(me.body).toEqual({ error: 'Cuenta desactivada' });

    const refresh = await agent.post('/api/auth/refresh');
    expect(refresh.status).toBe(401);
    expect(refresh.body).toEqual({ error: 'Cuenta desactivada' });

    const login = await request(app).post('/api/auth/login').send({
      email: ANA_DATOS.email,
      password: ANA_DATOS.password
    });
    expect(login.status).toBe(401);
    expect(login.body).toEqual({ error: 'Cuenta desactivada' });
  });

  it('reactivar la cuenta restaura el acceso con la misma cookie de sesión', async () => {
    const agent = request.agent(app);
    const registro = await agent.post('/api/auth/register').send(ANA_DATOS);
    expect(registro.status).toBe(201);
    await User.updateOne({ email: ANA_DATOS.email }, { activo: false });

    const bloqueado = await agent.get('/api/auth/me');
    expect(bloqueado.status).toBe(401);

    await User.updateOne({ email: ANA_DATOS.email }, { activo: true });

    const recuperado = await agent.get('/api/auth/me');
    expect(recuperado.status).toBe(200);
    expect(recuperado.body.user).toMatchObject({ email: 'ana@example.com' });
  });

  it('el endpoint de estado desactiva y reactiva con persistencia en MongoDB', async () => {
    const admin = await registrarAdmin();
    await request(app).post('/api/auth/register').send(ANA_DATOS);
    const ana = await User.findOne({ email: ANA_DATOS.email });

    const desactivar = await admin
      .patch(`/api/admin/users/${ana._id}/estado`)
      .send({ activo: false });
    expect(desactivar.status).toBe(200);
    expect((await User.findById(ana._id)).activo).toBe(false);

    const reactivar = await admin
      .patch(`/api/admin/users/${ana._id}/estado`)
      .send({ activo: true });
    expect(reactivar.status).toBe(200);
    expect((await User.findById(ana._id)).activo).toBe(true);
  });
});
