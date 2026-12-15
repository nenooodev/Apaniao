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

async function registrarAgente() {
  const agente = request.agent(app);
  const res = await agente.post('/api/auth/register').send(DATOS);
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

describe('Catálogo y edición de alérgenos (#60/#82)', () => {
  it('exige sesión para consultar el catálogo y para añadir o quitar', async () => {
    const catalogo = await request(app).get('/api/alergenos');
    const anadir = await request(app)
      .post('/api/users/me/alergias')
      .send({ alergeno: 'gluten' });
    const quitar = await request(app).delete('/api/users/me/alergias/gluten');

    expect(catalogo.status).toBe(401);
    expect(anadir.status).toBe(401);
    expect(quitar.status).toBe(401);
  }, 20000);

  it('devuelve los 14 alérgenos estándar con codigo y etiqueta', async () => {
    const agente = await registrarAgente();

    const res = await agente.get('/api/alergenos');

    expect(res.status).toBe(200);
    expect(res.body.alergenos).toHaveLength(14);
    expect(res.body.alergenos).toContainEqual({
      codigo: 'gluten',
      etiqueta: 'Gluten'
    });
    expect(res.body.alergenos).toContainEqual({
      codigo: 'frutos-secos',
      etiqueta: 'Frutos secos'
    });
  });

  it('añade un alérgeno válido, lo normaliza y lo persiste en el perfil', async () => {
    const agente = await registrarAgente();

    const res = await agente
      .post('/api/users/me/alergias')
      .send({ alergeno: '  GLUTEN  ' });

    expect(res.status).toBe(200);
    expect(res.body.user.alergias).toEqual(['gluten']);
    expect(res.body.user).not.toHaveProperty('password');

    const lectura = await agente.get('/api/users/me');
    expect(lectura.body.user.alergias).toEqual(['gluten']);

    const guardado = await User.findOne({ email: DATOS.email });
    expect(guardado.alergias).toEqual(['gluten']);
  });

  it('no duplica un alérgeno ya añadido y responde 200 con la lista actual', async () => {
    const agente = await registrarAgente();
    await agente.post('/api/users/me/alergias').send({ alergeno: 'gluten' });

    const segunda = await agente
      .post('/api/users/me/alergias')
      .send({ alergeno: 'gluten' });
    const mayusculas = await agente
      .post('/api/users/me/alergias')
      .send({ alergeno: 'Gluten' });

    expect(segunda.status).toBe(200);
    expect(segunda.body.user.alergias).toEqual(['gluten']);
    expect(mayusculas.status).toBe(200);
    expect(mayusculas.body.user.alergias).toEqual(['gluten']);
  });

  it('rechaza un código fuera del catálogo con 400 y no modifica el perfil', async () => {
    const agente = await registrarAgente();
    await agente.post('/api/users/me/alergias').send({ alergeno: 'gluten' });

    const res = await agente
      .post('/api/users/me/alergias')
      .send({ alergeno: 'no-existe' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El alérgeno no está en el catálogo' });

    const lectura = await agente.get('/api/users/me');
    expect(lectura.body.user.alergias).toEqual(['gluten']);
  });

  it('quita un alérgeno y responde 200 si ya no estaba', async () => {
    const agente = await registrarAgente();
    await agente
      .post('/api/users/me/alergias')
      .send({ alergeno: 'gluten' });
    await agente.post('/api/users/me/alergias').send({ alergeno: 'sesamo' });

    const borrado = await agente.delete('/api/users/me/alergias/sesamo');
    expect(borrado.status).toBe(200);
    expect(borrado.body.user.alergias).toEqual(['gluten']);

    const repetido = await agente.delete('/api/users/me/alergias/sesamo');
    expect(repetido.status).toBe(200);
    expect(repetido.body.user.alergias).toEqual(['gluten']);

    const guardado = await User.findOne({ email: DATOS.email });
    expect(guardado.alergias).toEqual(['gluten']);
  });

  it('rechaza quitar un código fuera del catálogo con 400', async () => {
    const agente = await registrarAgente();

    const res = await agente.delete('/api/users/me/alergias/no-existe');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El alérgeno no está en el catálogo' });
  });

  it('valida el catálogo y los duplicados también en el modelo User', async () => {
    const comun = { nombre: 'Ana', email: 'ana@example.com', password: 'secreto123' };

    await expect(
      User.create({ ...comun, alergias: ['no-existe'] })
    ).rejects.toThrow(/alergias/);

    await expect(
      User.create({ ...comun, alergias: ['gluten', 'gluten'] })
    ).rejects.toThrow(/repetir/);
  });

  it('bloquea la edición de alérgenos de una cuenta desactivada por el admin', async () => {
    const agente = await registrarAgente();
    await User.updateOne({ email: DATOS.email }, { activo: false });

    const catalogo = await agente.get('/api/alergenos');
    const anadir = await agente
      .post('/api/users/me/alergias')
      .send({ alergeno: 'gluten' });
    const quitar = await agente.delete('/api/users/me/alergias/gluten');

    expect(catalogo.status).toBe(401);
    expect(anadir.status).toBe(401);
    expect(quitar.status).toBe(401);
  });
});
