import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import ListaCompra from '../src/models/ListaCompra.js';
const USER_ID = '507f1f77bcf86cd799439012';

async function validar(datos) {
  const producto = new ListaCompra({ usuario: USER_ID, ...datos });
  try {
    await producto.validate();
    return { producto, error: null };
  } catch (error) {
    return { producto, error };
  }
}

describe('modelo ListaCompra', () => {
  it('requiere un usuario propietario', async () => {
    const { error } = await validar({ nombre: 'Arroz', cantidad: 1, usuario: null });
    expect(error?.errors.usuario.message).toBe('El usuario es obligatorio');
  });

  it('conserva la referencia al usuario autenticado', async () => {
    const { producto, error } = await validar({ nombre: 'Arroz', cantidad: 1, usuario: USER_ID });
    expect(error).toBeNull();
    expect(producto.usuario.toString()).toBe(USER_ID);
  });
  it('acepta un producto valido y aplica trim y los valores por defecto', async () => {
    const { producto, error } = await validar({ nombre: '  Arroz  ', cantidad: 1 });

    expect(error).toBeNull();
    expect(producto.nombre).toBe('Arroz');
    expect(producto.comprado).toBe(false);
    expect(producto.unidad).toBe('ud');
    expect(producto.origen).toBe('manual');
  });

  it('exige el usuario dueño del producto', async () => {
    const producto = new ListaCompra({ nombre: 'Leche', cantidad: 1 });
    let error = null;
    try {
      await producto.validate();
    } catch (err) {
      error = err;
    }

    expect(error.name).toBe('ValidationError');
    expect(error.errors.usuario.message).toBe('El usuario es obligatorio');
  });

  it('rechaza el producto sin nombre', async () => {
    const { error } = await validar({ cantidad: 2 });

    expect(error.name).toBe('ValidationError');
    expect(error.errors.nombre.message).toBe('El nombre es obligatorio');
  });

  it('rechaza el nombre vacio y el que solo contiene espacios', async () => {
    const vacio = await validar({ nombre: '', cantidad: 2 });
    const espacios = await validar({ nombre: '   ', cantidad: 2 });

    expect(vacio.error.errors.nombre.message).toBe('El nombre es obligatorio');
    expect(espacios.error.errors.nombre.message).toBe('El nombre es obligatorio');
  });

  it('rechaza la cantidad ausente', async () => {
    const { error } = await validar({ nombre: 'Leche' });

    expect(error.errors.cantidad.message).toBe('La cantidad es obligatoria');
  });

  it.each([0, -3, NaN])('rechaza la cantidad %s', async (cantidad) => {
    const { error } = await validar({ nombre: 'Leche', cantidad });

    expect(error.name).toBe('ValidationError');
    expect(error.errors.cantidad.name).toBe('ValidatorError');
    expect(error.errors.cantidad.message).toBe('La cantidad debe ser un numero mayor que 0');
  });

  it.each([
    ['la cadena "5"', '5'],
    ['el booleano true', true],
    ['el array [2]', [2]],
    ['el objeto {}', {}]
  ])('rechaza la cantidad con %s sin convertirla', async (_descripcion, cantidad) => {
    const { producto, error } = await validar({ nombre: 'Leche', cantidad });

    expect(error.name).toBe('ValidationError');
    expect(error.errors.cantidad.name).toBe('CastError');
    expect(producto.cantidad).not.toBe(1);
  });
});
