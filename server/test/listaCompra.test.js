import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  create: vi.fn(),
  findByIdAndUpdate: vi.fn(),
  findByIdAndDelete: vi.fn()
}));

vi.mock('../src/models/ListaCompra.js', () => ({ default: mocks }));

import app from '../src/app.js';
import ListaCompra from '../src/models/ListaCompra.js';

const { default: ListaCompraReal } = await vi.importActual('../src/models/ListaCompra.js');

beforeEach(() => {
  ListaCompra.find.mockReset();
  ListaCompra.create.mockReset();
  ListaCompra.findByIdAndUpdate.mockReset();
  ListaCompra.findByIdAndDelete.mockReset();
  // La persistencia sigue mockeada, pero la validacion real del esquema se
  // ejecuta dentro de create, igual que hace Mongoose antes de guardar.
  ListaCompra.create.mockImplementation(async (datos) => {
    const producto = new ListaCompraReal(datos);
    await producto.validate();
    return producto;
  });
});

describe('GET /api/lista-compra', () => {
  it('responde 200 con el listado completo en formato JSON', async () => {
    const productos = [{ _id: 'a1', nombre: 'Leche', cantidad: 2, comprado: false, unidad: 'ud' }];
    ListaCompra.find.mockResolvedValue(productos);

    const res = await request(app).get('/api/lista-compra');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ productos });
    expect(ListaCompra.find).toHaveBeenCalledTimes(1);
  });

  it('responde 500 con mensaje JSON cuando falla la base de datos', async () => {
    ListaCompra.find.mockRejectedValueOnce(new Error('conexion con la base de datos perdida'));

    const res = await request(app).get('/api/lista-compra');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'conexion con la base de datos perdida' });
  });
});

describe('POST /api/lista-compra', () => {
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

  it('responde 200 con el producto actualizado cuando comprado es booleano', async () => {
    const productoActualizado = { _id: idValido, nombre: 'Leche', cantidad: 2, comprado: true, unidad: 'ud' };
    ListaCompra.findByIdAndUpdate.mockResolvedValue(productoActualizado);

    const res = await request(app)
      .patch(`/api/lista-compra/${idValido}`)
      .send({ comprado: true });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(productoActualizado);
    expect(ListaCompra.findByIdAndUpdate).toHaveBeenCalledWith(
      idValido,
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
    expect(ListaCompra.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 400 cuando el id no tiene formato valido', async () => {
    const res = await request(app)
      .patch('/api/lista-compra/id-invalido')
      .send({ comprado: true });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El id del producto no es valido' });
    expect(ListaCompra.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 404 cuando el producto no existe', async () => {
    ListaCompra.findByIdAndUpdate.mockResolvedValue(null);

    const res = await request(app)
      .patch(`/api/lista-compra/${idValido}`)
      .send({ comprado: false });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Producto no encontrado' });
  });

  it('responde 500 con mensaje JSON cuando falla la base de datos', async () => {
    ListaCompra.findByIdAndUpdate.mockRejectedValueOnce(new Error('conexion con la base de datos perdida'));

    const res = await request(app)
      .patch(`/api/lista-compra/${idValido}`)
      .send({ comprado: true });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'conexion con la base de datos perdida' });
  });
});

describe('DELETE /api/lista-compra/:id', () => {
  const idValido = '507f1f77bcf86cd799439011';

  it('responde 200 con mensaje de confirmacion cuando elimina el producto', async () => {
    ListaCompra.findByIdAndDelete.mockResolvedValue({ _id: idValido, nombre: 'Leche' });

    const res = await request(app).delete(`/api/lista-compra/${idValido}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ mensaje: 'Producto eliminado' });
    expect(ListaCompra.findByIdAndDelete).toHaveBeenCalledWith(idValido);
  });

  it('responde 400 cuando el id no tiene formato valido', async () => {
    const res = await request(app).delete('/api/lista-compra/id-invalido');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El id del producto no es valido' });
    expect(ListaCompra.findByIdAndDelete).not.toHaveBeenCalled();
  });

  it('responde 404 cuando el producto no existe', async () => {
    ListaCompra.findByIdAndDelete.mockResolvedValue(null);

    const res = await request(app).delete(`/api/lista-compra/${idValido}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Producto no encontrado' });
  });

  it('responde 500 con mensaje JSON cuando falla la base de datos', async () => {
    ListaCompra.findByIdAndDelete.mockRejectedValueOnce(new Error('conexion con la base de datos perdida'));

    const res = await request(app).delete(`/api/lista-compra/${idValido}`);

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'conexion con la base de datos perdida' });
  });
});
