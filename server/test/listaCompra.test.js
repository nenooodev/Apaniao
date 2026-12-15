import { describe, it, expect, vi, beforeEach } from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';
import { createHmac } from 'node:crypto';

const ACCESS_SECRET = 'test-access-secret';
process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  create: vi.fn(),
  findOneAndUpdate: vi.fn(),
  findOneAndDelete: vi.fn(),
  findById: vi.fn()
}));

vi.mock('../src/models/ListaCompra.js', () => ({
  default: {
    find: mocks.find,
    create: mocks.create,
    findOneAndUpdate: mocks.findOneAndUpdate,
    findOneAndDelete: mocks.findOneAndDelete
  }
}));
vi.mock('../src/models/User.js', () => ({ default: { findById: mocks.findById } }));

import ListaCompra from '../src/models/ListaCompra.js';

const app = (await import('../src/app.js')).default;
const { default: ListaCompraReal } = await vi.importActual('../src/models/ListaCompra.js');
const USER_ID = '507f1f77bcf86cd799439012';
const OTHER_ID = '507f1f77bcf86cd799439013';

function cookie(userId = USER_ID) {
  return `accessToken=${jwt.sign({ sub: userId, rol: 'user' }, ACCESS_SECRET, { expiresIn: '15m' })}`;
}

function csrfToken(authCookie) {
  return createHmac('sha256', ACCESS_SECRET)
    .update(`lista-compra-csrf:${authCookie.slice('accessToken='.length)}`)
    .digest('hex');
}

function request(userId = USER_ID) {
  const identity = typeof userId === 'string' ? userId : USER_ID;
  const cliente = supertest(app);
  const authCookie = cookie(identity);
  return {
    get: (url) => cliente.get(url).set('Cookie', authCookie),
    post: (url) => cliente.post(url).set('Cookie', authCookie).set('X-CSRF-Token', csrfToken(authCookie)),
    patch: (url) => cliente.patch(url).set('Cookie', authCookie).set('X-CSRF-Token', csrfToken(authCookie)),
    delete: (url) => cliente.delete(url).set('Cookie', authCookie).set('X-CSRF-Token', csrfToken(authCookie))
  };
}

beforeEach(() => {
  mocks.findById.mockReset().mockImplementation((id) => ({
    select: async () => ({ _id: id, rol: 'user', activo: true })
  }));
  ListaCompra.find.mockReset();
  ListaCompra.create.mockReset();
  ListaCompra.findOneAndUpdate.mockReset();
  ListaCompra.findOneAndDelete.mockReset();
  // La persistencia sigue mockeada, pero la validacion real del esquema se
  // ejecuta dentro de create, igual que hace Mongoose antes de guardar.
  ListaCompra.create.mockImplementation(async (datos) => {
    const producto = new ListaCompraReal(datos);
    await producto.validate();
    return producto;
  });
});

describe('token CSRF de la lista de la compra', () => {
  it('entrega un token no cacheable solo con sesión válida', async () => {
    const sinSesion = await supertest(app).get('/api/lista-compra/csrf');
    expect(sinSesion.status).toBe(401);

    const conSesion = await request().get('/api/lista-compra/csrf');
    expect(conSesion.status).toBe(200);
    expect(conSesion.body.token).toMatch(/^[a-f0-9]{64}$/);
    expect(conSesion.headers['cache-control']).toBe('no-store');
  });

  it('rechaza cambios sin token, con token incorrecto o con el de otra sesión', async () => {
    const authCookie = cookie(USER_ID);
    const otraCookie = cookie(OTHER_ID);
    const url = '/api/lista-compra';

    const sinToken = await supertest(app).post(url)
      .set('Cookie', authCookie).send({ nombre: 'Arroz', cantidad: 1 });
    const incorrecto = await supertest(app).post(url)
      .set('Cookie', authCookie).set('X-CSRF-Token', 'incorrecto')
      .send({ nombre: 'Arroz', cantidad: 1 });
    const ajeno = await supertest(app).post(url)
      .set('Cookie', authCookie).set('X-CSRF-Token', csrfToken(otraCookie))
      .send({ nombre: 'Arroz', cantidad: 1 });
    for (const res of [sinToken, incorrecto, ajeno]) {
      expect(res.status).toBe(403);
      expect(res.body).toEqual({ error: 'Token CSRF inválido' });
    }
    expect(ListaCompra.create).not.toHaveBeenCalled();
  });

  it('rechaza PATCH y DELETE sin token antes de tocar la base', async () => {
    const id = '507f1f77bcf86cd799439011';
    const sinToken = supertest(app);
    const patch = await sinToken.patch(`/api/lista-compra/${id}`)
      .set('Cookie', cookie()).send({ comprado: true });
    const borrar = await sinToken.delete(`/api/lista-compra/${id}`)
      .set('Cookie', cookie());
    expect(patch.status).toBe(403);
    expect(borrar.status).toBe(403);
    expect(ListaCompra.findOneAndUpdate).not.toHaveBeenCalled();
    expect(ListaCompra.findOneAndDelete).not.toHaveBeenCalled();
  });
});

describe('GET /api/lista-compra', () => {
  it('responde 401 sin sesión y no consulta ningún producto', async () => {
    const res = await supertest(app).get('/api/lista-compra');
    expect(res.status).toBe(401);
    expect(mocks.find).not.toHaveBeenCalled();
  });

  it('solo consulta productos del usuario autenticado', async () => {
    mocks.find.mockResolvedValue([]);
    const res = await request().get('/api/lista-compra');
    expect(res.status).toBe(200);
    expect(mocks.find).toHaveBeenCalledWith({ usuario: USER_ID });
  });

  it('no muestra productos de prueba sin usuario', async () => {
    const res = await request().get('/api/lista-compra');
    expect(res.status).toBe(200);
    expect(mocks.find).toHaveBeenCalledWith({ usuario: USER_ID });
  });

  it('responde 200 con el listado completo en formato JSON', async () => {
    const productos = [{ _id: 'a1', nombre: 'Leche', cantidad: 2, comprado: false, unidad: 'ud' }];
    ListaCompra.find.mockResolvedValue(productos);

    const res = await request(app).get('/api/lista-compra');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ productos });
    expect(ListaCompra.find).toHaveBeenCalledTimes(1);
    expect(ListaCompra.find).toHaveBeenCalledWith({ usuario: mocks.USUARIO_ID });
  });

  it('responde 500 con mensaje JSON cuando falla la base de datos', async () => {
    ListaCompra.find.mockRejectedValueOnce(new Error('conexion con la base de datos perdida'));

    const res = await request(app).get('/api/lista-compra');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'conexion con la base de datos perdida' });
  });
});

describe('POST /api/lista-compra', () => {
  it('responde 401 sin sesión y no crea ningún producto', async () => {
    const res = await supertest(app).post('/api/lista-compra').send({ nombre: 'Leche', cantidad: 2 });
    expect(res.status).toBe(401);
    expect(ListaCompra.create).not.toHaveBeenCalled();
  });

  it('ignora el propietario del body y guarda el de la sesión', async () => {
    const res = await request().post('/api/lista-compra')
      .send({ nombre: 'Leche', cantidad: 2, usuario: OTHER_ID });
    expect(res.status).toBe(201);
    expect(res.body.usuario).toBe(USER_ID);
    expect(ListaCompra.create).toHaveBeenCalledWith({
      nombre: 'Leche', cantidad: 2, usuario: USER_ID
    });
  });

  it('responde 201 con el producto creado', async () => {
    const res = await request(app)
      .post('/api/lista-compra')
      .send({ nombre: 'Leche', cantidad: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      nombre: 'Leche',
      cantidad: 2,
      comprado: false,
      unidad: 'ud'
    });
    expect(res.body).toHaveProperty('_id');
    expect(ListaCompra.create).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Leche',
        cantidad: 2,
        usuario: mocks.USUARIO_ID
      })
    );
  });

  it('ignora usuario y comprado inyectados en el cuerpo del POST', async () => {
    await request(app)
      .post('/api/lista-compra')
      .send({
        nombre: 'Leche',
        cantidad: 2,
        usuario: '507f1f77bcf86cd799439011',
        comprado: true
      });

    const datos = ListaCompra.create.mock.calls[0][0];
    expect(datos.usuario).toBe(mocks.USUARIO_ID);
    expect(datos).not.toHaveProperty('comprado');
  });

  it('responde 400 sin crear nada cuando falta el nombre', async () => {
    const res = await request(app)
      .post('/api/lista-compra')
      .send({ cantidad: 2 });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El nombre es obligatorio' });
  });

  it('responde 400 cuando el nombre esta vacio o solo tiene espacios', async () => {
    const vacio = await request(app)
      .post('/api/lista-compra')
      .send({ nombre: '', cantidad: 2 });
    const espacios = await request(app)
      .post('/api/lista-compra')
      .send({ nombre: '   ', cantidad: 2 });

    expect(vacio.status).toBe(400);
    expect(vacio.body).toEqual({ error: 'El nombre es obligatorio' });
    expect(espacios.status).toBe(400);
    expect(espacios.body).toEqual({ error: 'El nombre es obligatorio' });
  });

  it.each([0, -1])('responde 400 cuando la cantidad es %s', async (cantidad) => {
    const res = await request(app)
      .post('/api/lista-compra')
      .send({ nombre: 'Leche', cantidad });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'La cantidad debe ser un numero mayor que 0' });
  });

  it.each([
    ['el booleano true', true],
    ['la cadena "5"', '5'],
    ['el array [2]', [2]]
  ])('responde 400 cuando la cantidad es %s', async (_descripcion, cantidad) => {
    const res = await request(app)
      .post('/api/lista-compra')
      .send({ nombre: 'Leche', cantidad });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'La cantidad debe ser un numero mayor que 0' });
  });

  it('responde 500 con mensaje JSON cuando falla la base de datos', async () => {
    ListaCompra.create.mockRejectedValueOnce(new Error('conexion con la base de datos perdida'));

    const res = await request(app)
      .post('/api/lista-compra')
      .send({ nombre: 'Leche', cantidad: 2 });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'conexion con la base de datos perdida' });
  });
});

describe('PATCH /api/lista-compra/:id', () => {
  const idValido = '507f1f77bcf86cd799439011';

  it('responde 401 sin sesión sin modificar el producto', async () => {
    const res = await supertest(app).patch(`/api/lista-compra/${idValido}`).send({ comprado: true });
    expect(res.status).toBe(401);
    expect(ListaCompra.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('no modifica un producto de otra cuenta y responde 404', async () => {
    ListaCompra.findOneAndUpdate.mockResolvedValue(null);
    const res = await request().patch(`/api/lista-compra/${idValido}`).send({ comprado: true });
    expect(res.status).toBe(404);
    expect(ListaCompra.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: idValido, usuario: USER_ID },
      { $set: { comprado: true } },
      { returnDocument: 'after', runValidators: true }
    );
  });

  it('responde 200 con el producto actualizado cuando comprado es booleano', async () => {
    const productoActualizado = { _id: idValido, nombre: 'Leche', cantidad: 2, comprado: true, unidad: 'ud' };
    ListaCompra.findOneAndUpdate.mockResolvedValue(productoActualizado);

    const res = await request(app)
      .patch(`/api/lista-compra/${idValido}`)
      .send({ comprado: true });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(productoActualizado);
    expect(ListaCompra.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: idValido, usuario: USER_ID },
      { $set: { comprado: true } },
      { returnDocument: 'after', runValidators: true }
    );
  });

  it('responde 400 cuando comprado no es un booleano o falta', async () => {
    const casos = [
      { comprado: 'true' },
      { comprado: 1 },
      { nombre: 'Leche' },
      {}
    ];

    for (const body of casos) {
      const res = await request(app).patch(`/api/lista-compra/${idValido}`).send(body);
      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'El campo comprado debe ser un booleano' });
    }
    expect(ListaCompra.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 400 cuando el id no tiene formato valido', async () => {
    const res = await request(app)
      .patch('/api/lista-compra/id-invalido')
      .send({ comprado: true });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El id del producto no es valido' });
    expect(ListaCompra.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 404 cuando el producto no existe', async () => {
    ListaCompra.findOneAndUpdate.mockResolvedValue(null);

    const res = await request(app)
      .patch(`/api/lista-compra/${idValido}`)
      .send({ comprado: false });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Producto no encontrado' });
  });

  it('responde 500 con mensaje JSON cuando falla la base de datos', async () => {
    ListaCompra.findOneAndUpdate.mockRejectedValueOnce(new Error('conexion con la base de datos perdida'));

    const res = await request(app)
      .patch(`/api/lista-compra/${idValido}`)
      .send({ comprado: true });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'conexion con la base de datos perdida' });
  });
});

describe('DELETE /api/lista-compra/:id', () => {
  const idValido = '507f1f77bcf86cd799439011';

  it('responde 401 sin sesión sin borrar el producto', async () => {
    const res = await supertest(app).delete(`/api/lista-compra/${idValido}`);
    expect(res.status).toBe(401);
    expect(ListaCompra.findOneAndDelete).not.toHaveBeenCalled();
  });

  it('no borra un producto de otra cuenta y responde 404', async () => {
    ListaCompra.findOneAndDelete.mockResolvedValue(null);
    const res = await request().delete(`/api/lista-compra/${idValido}`);
    expect(res.status).toBe(404);
    expect(ListaCompra.findOneAndDelete).toHaveBeenCalledWith({
      _id: idValido, usuario: USER_ID
    });
  });

  it('responde 200 con mensaje de confirmacion cuando elimina el producto', async () => {
    ListaCompra.findOneAndDelete.mockResolvedValue({ _id: idValido, nombre: 'Leche' });

    const res = await request(app).delete(`/api/lista-compra/${idValido}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ mensaje: 'Producto eliminado' });
    expect(ListaCompra.findOneAndDelete).toHaveBeenCalledWith({ _id: idValido, usuario: USER_ID });
  });

  it('responde 400 cuando el id no tiene formato valido', async () => {
    const res = await request(app).delete('/api/lista-compra/id-invalido');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El id del producto no es valido' });
    expect(ListaCompra.findOneAndDelete).not.toHaveBeenCalled();
  });

  it('responde 404 cuando el producto no existe', async () => {
    ListaCompra.findOneAndDelete.mockResolvedValue(null);

    const res = await request(app).delete(`/api/lista-compra/${idValido}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Producto no encontrado' });
  });

  it('responde 500 con mensaje JSON cuando falla la base de datos', async () => {
    ListaCompra.findOneAndDelete.mockRejectedValueOnce(new Error('conexion con la base de datos perdida'));

    const res = await request(app).delete(`/api/lista-compra/${idValido}`);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'conexion con la base de datos perdida' });
  });
});

describe('lista personal con dos cuentas', () => {
  it('mantiene cada producto después de consultar y no permite modificar ni borrar el ajeno', async () => {
    const guardados = [];
    ListaCompra.create.mockImplementation(async (datos) => {
      const producto = new ListaCompraReal(datos);
      await producto.validate();
      guardados.push(producto);
      return producto;
    });
    ListaCompra.find.mockImplementation(async ({ usuario }) =>
      guardados.filter((item) => item.usuario.toString() === usuario.toString())
    );
    ListaCompra.findOneAndUpdate.mockImplementation(async ({ _id, usuario }, cambio) => {
      const item = guardados.find((p) =>
        p._id.toString() === _id && p.usuario.toString() === usuario.toString()
      );
      if (item) item.comprado = cambio.$set.comprado;
      return item ?? null;
    });
    ListaCompra.findOneAndDelete.mockImplementation(async ({ _id, usuario }) => {
      const index = guardados.findIndex((p) =>
        p._id.toString() === _id && p.usuario.toString() === usuario.toString()
      );
      return index < 0 ? null : guardados.splice(index, 1)[0];
    });

    const creado = await request(USER_ID).post('/api/lista-compra')
      .send({ nombre: 'Arroz', cantidad: 1 });
    expect(creado.status).toBe(201);
    const propio = await request(USER_ID).get('/api/lista-compra');
    const ajeno = await request(OTHER_ID).get('/api/lista-compra');
    expect(propio.body.productos).toHaveLength(1);
    expect(ajeno.body.productos).toEqual([]);

    const id = creado.body._id;
    expect((await request(OTHER_ID).patch(`/api/lista-compra/${id}`)
      .send({ comprado: true })).status).toBe(404);
    expect((await request(OTHER_ID).delete(`/api/lista-compra/${id}`)).status).toBe(404);
    expect((await request(USER_ID).get('/api/lista-compra')).body.productos[0].comprado).toBe(false);
    expect((await request(USER_ID).patch(`/api/lista-compra/${id}`)
      .send({ comprado: true })).status).toBe(200);
    expect((await request(USER_ID).delete(`/api/lista-compra/${id}`)).status).toBe(200);
    expect((await request(USER_ID).get('/api/lista-compra')).body.productos).toEqual([]);
  });
});
