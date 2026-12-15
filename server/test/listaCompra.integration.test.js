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
const { default: ListaCompra } = await import('../src/models/ListaCompra.js');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await User.init();
}, 120000);

afterEach(async () => {
  await ListaCompra.deleteMany({});
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
}, 120000);

async function registrar(nombre) {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send({
    nombre,
    email: `${nombre.toLowerCase()}@example.com`,
    password: 'secreto123'
  });
  expect(res.status).toBe(201);
  return { agent, userId: res.body.user.id };
}

async function cambiarConCsrf(agent, method, url, body) {
  const tokenRes = await agent.get('/api/lista-compra/csrf');
  expect(tokenRes.status).toBe(200);
  const peticion = agent[method](url).set('X-CSRF-Token', tokenRes.body.token);
  return body === undefined ? peticion : peticion.send(body);
}

describe('Lista personal con MongoDB temporal (#181)', () => {
  it('guarda el propietario desde la sesión y recupera solo su lista en otra petición', async () => {
    const ana = await registrar('Ana');
    const manu = await registrar('Manu');
    const creado = await cambiarConCsrf(ana.agent, 'post', '/api/lista-compra', {
      nombre: 'Arroz',
      cantidad: 2,
      unidad: 'kg',
      usuario: manu.userId
    });

    expect(creado.status).toBe(201);
    expect(creado.body.usuario).toBe(ana.userId);
    expect((await ListaCompra.findById(creado.body._id)).usuario.toString()).toBe(ana.userId);

    const otraPeticionAna = await ana.agent.get('/api/lista-compra');
    const otraPeticionManu = await manu.agent.get('/api/lista-compra');
    expect(otraPeticionAna.status).toBe(200);
    expect(otraPeticionAna.body.productos).toMatchObject([
      { nombre: 'Arroz', cantidad: 2, comprado: false, usuario: ana.userId }
    ]);
    expect(otraPeticionManu.status).toBe(200);
    expect(otraPeticionManu.body.productos).toEqual([]);
  });

  it('oculta los productos de prueba anteriores sin propietario', async () => {
    const ana = await registrar('Ana');
    await ListaCompra.collection.insertOne({
      nombre: 'Producto antiguo',
      cantidad: 1,
      comprado: false,
      unidad: 'ud'
    });

    const res = await ana.agent.get('/api/lista-compra');
    expect(res.status).toBe(200);
    expect(res.body.productos).toEqual([]);
  });

  it('rechaza sin sesión y protege las actualizaciones y borrados entre cuentas', async () => {
    const ana = await registrar('Ana');
    const manu = await registrar('Manu');
    const creado = await cambiarConCsrf(ana.agent, 'post', '/api/lista-compra', {
      nombre: 'Leche',
      cantidad: 1
    });
    expect(creado.status).toBe(201);
    const url = `/api/lista-compra/${creado.body._id}`;

    expect((await request(app).get('/api/lista-compra')).status).toBe(401);
    expect((await request(app).post('/api/lista-compra').send({
      nombre: 'Sal', cantidad: 1
    })).status).toBe(401);
    expect((await request(app).patch(url).send({ comprado: true })).status).toBe(401);
    expect((await request(app).delete(url)).status).toBe(401);

    const marcarAjeno = await cambiarConCsrf(manu.agent, 'patch', url, { comprado: true });
    const borrarAjeno = await cambiarConCsrf(manu.agent, 'delete', url);
    expect(marcarAjeno.status).toBe(404);
    expect(borrarAjeno.status).toBe(404);
    expect((await ListaCompra.findById(creado.body._id)).comprado).toBe(false);

    expect((await cambiarConCsrf(ana.agent, 'patch', url, { comprado: true })).status).toBe(200);
    expect((await ListaCompra.findById(creado.body._id)).comprado).toBe(true);
    expect((await cambiarConCsrf(ana.agent, 'delete', url)).status).toBe(200);
    expect(await ListaCompra.findById(creado.body._id)).toBeNull();
  });
});
