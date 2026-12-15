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

const USUARIO_A = {
  nombre: 'Aaron',
  email: 'aaron@example.com',
  password: 'secreto123'
};
const USUARIO_B = {
  nombre: 'Berta',
  email: 'berta@example.com',
  password: 'secreto123'
};

let mongoServer;

async function registrar(datos) {
  const agente = request.agent(app);
  const registro = await agente.post('/api/auth/register').send(datos);
  expect(registro.status).toBe(201);
  return agente;
}

async function csrfDe(agente) {
  const res = await agente.get('/api/lista-compra/csrf');
  expect(res.status).toBe(200);
  return res.body.token;
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await User.init();
  await ListaCompra.init();
}, 120000);

afterEach(async () => {
  await User.deleteMany({});
  await ListaCompra.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}, 120000);

describe('Aislamiento de la lista de la compra (#101/#102/#105/#117)', () => {
  it('cada cuenta ve solo sus productos y los documentos sin su dueño quedan invisibles', async () => {
    const a = await registrar(USUARIO_A);
    const b = await registrar(USUARIO_B);
    const duenoA = await User.findOne({ email: USUARIO_A.email });
    const tokenA = await csrfDe(a);
    const tokenB = await csrfDe(b);

    const leche = await a
      .post('/api/lista-compra')
      .set('X-CSRF-Token', tokenA)
      .send({ nombre: 'Leche', cantidad: 2, unidad: 'l' });
    const arroz = await a
      .post('/api/lista-compra')
      .set('X-CSRF-Token', tokenA)
      .send({ nombre: 'Arroz', cantidad: 1, unidad: 'kg' });
    await b
      .post('/api/lista-compra')
      .set('X-CSRF-Token', tokenB)
      .send({ nombre: 'Aceite', cantidad: 1, unidad: 'l' });
    await ListaCompra.create({
      nombre: 'Huerfano',
      cantidad: 1,
      usuario: new mongoose.Types.ObjectId()
    });

    expect(leche.status).toBe(201);
    expect(arroz.status).toBe(201);

    const vistaA = await a.get('/api/lista-compra');
    const vistaB = await b.get('/api/lista-compra');

    expect(vistaA.status).toBe(200);
    expect(vistaA.body.productos.map((p) => p.nombre).sort()).toEqual([
      'Arroz',
      'Leche'
    ]);
    expect(vistaA.body.productos.every((p) => p.usuario === String(duenoA._id))).toBe(true);
    expect(vistaB.body.productos.map((p) => p.nombre)).toEqual(['Aceite']);
    expect(vistaA.headers['cache-control']).toBe('no-store');
  });

  it('devuelve 404 si otra cuenta intenta marcar o borrar un producto ajeno y no lo modifica', async () => {
    const a = await registrar(USUARIO_A);
    const b = await registrar(USUARIO_B);
    const tokenA = await csrfDe(a);
    const tokenB = await csrfDe(b);

    const creado = await a
      .post('/api/lista-compra')
      .set('X-CSRF-Token', tokenA)
      .send({ nombre: 'Leche', cantidad: 2 });
    const id = creado.body._id;

    const parche = await b
      .patch(`/api/lista-compra/${id}`)
      .set('X-CSRF-Token', tokenB)
      .send({ comprado: true });
    const borrado = await b
      .delete(`/api/lista-compra/${id}`)
      .set('X-CSRF-Token', tokenB);

    expect(parche.status).toBe(404);
    expect(parche.body).toEqual({ error: 'Producto no encontrado' });
    expect(borrado.status).toBe(404);
    expect(borrado.body).toEqual({ error: 'Producto no encontrado' });

    const guardado = await ListaCompra.findById(id);
    expect(guardado).not.toBeNull();
    expect(guardado.comprado).toBe(false);

    const vistaB = await b.get('/api/lista-compra');
    expect(vistaB.body.productos).toEqual([]);
  });

  it('exige sesión en los cuatro endpoints', async () => {
    const id = new mongoose.Types.ObjectId().toString();

    const lectura = await request(app).get('/api/lista-compra');
    const alta = await request(app)
      .post('/api/lista-compra')
      .send({ nombre: 'Leche', cantidad: 2 });
    const cambio = await request(app)
      .patch(`/api/lista-compra/${id}`)
      .send({ comprado: true });
    const borrado = await request(app).delete(`/api/lista-compra/${id}`);

    expect(lectura.status).toBe(401);
    expect(alta.status).toBe(401);
    expect(cambio.status).toBe(401);
    expect(borrado.status).toBe(401);
  });

  it('asigna el dueño de la sesión e ignora usuario y comprado inyectados en el cuerpo', async () => {
    const a = await registrar(USUARIO_A);
    await registrar(USUARIO_B);
    const duenoA = await User.findOne({ email: USUARIO_A.email });
    const duenoB = await User.findOne({ email: USUARIO_B.email });

    const res = await a
      .post('/api/lista-compra')
      .set('X-CSRF-Token', await csrfDe(a))
      .send({
        nombre: 'Leche',
        cantidad: 2,
        unidad: 'l',
        usuario: String(duenoB._id),
        comprado: true
      });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ nombre: 'Leche', comprado: false, origen: 'manual' });

    const guardado = await ListaCompra.findById(res.body._id);
    expect(String(guardado.usuario)).toBe(String(duenoA._id));
    expect(guardado.comprado).toBe(false);
  });

  it('persiste el estado comprado y lo conserva al volver a consultar la lista', async () => {
    const a = await registrar(USUARIO_A);
    const tokenA = await csrfDe(a);

    const creado = await a
      .post('/api/lista-compra')
      .set('X-CSRF-Token', tokenA)
      .send({ nombre: 'Leche', cantidad: 2 });
    const id = creado.body._id;

    const cambio = await a
      .patch(`/api/lista-compra/${id}`)
      .set('X-CSRF-Token', tokenA)
      .send({ comprado: true });
    expect(cambio.status).toBe(200);
    expect(cambio.body.comprado).toBe(true);

    const recarga = await a.get('/api/lista-compra');
    expect(recarga.body.productos).toHaveLength(1);
    expect(recarga.body.productos[0]).toMatchObject({
      nombre: 'Leche',
      comprado: true
    });

    const guardado = await ListaCompra.findById(id);
    expect(guardado.comprado).toBe(true);
  });
});
