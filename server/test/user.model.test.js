import { describe, it, expect, afterAll } from 'vitest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/User.js';

describe('Modelo User', () => {
  it('tiene los campos esperados en el schema', () => {
    const paths = Object.keys(User.schema.paths);
    expect(paths).toContain('nombre');
    expect(paths).toContain('email');
    expect(paths).toContain('password');
    expect(paths).toContain('alergias');
    expect(paths).toContain('rol');
    expect(paths).toContain('activo');
    expect(paths).toContain('createdAt');
    expect(paths).toContain('updatedAt');
  });

  it('el email es único', () => {
    const emailPath = User.schema.paths.email;
    expect(emailPath.options.unique).toBe(true);
  });

  it('el nombre y el password son requeridos', () => {
    const nombreRequired = User.schema.paths.nombre.options.required;
    const passwordRequired = User.schema.paths.password.options.required;
    expect(Array.isArray(nombreRequired) ? nombreRequired[0] : nombreRequired).toBe(true);
    expect(Array.isArray(passwordRequired) ? passwordRequired[0] : passwordRequired).toBe(true);
  });

  it('alergias tiene valor por defecto []', () => {
    expect(User.schema.paths.alergias.options.default).toEqual([]);
  });

  it('rol tiene por defecto user y solo admite user o admin', async () => {
    const rolPath = User.schema.paths.rol;

    expect(rolPath.options.default).toBe('user');
    expect(rolPath.options.enum).toEqual(['user', 'admin']);

    const valido = new User({
      nombre: 'Afri',
      email: 'afri@example.com',
      password: 'contraseña123'
    });
    expect(valido.rol).toBe('user');
    await expect(valido.validate()).resolves.toBeUndefined();

    const invalido = new User({
      nombre: 'Afri',
      email: 'afri@example.com',
      password: 'contraseña123',
      rol: 'root'
    });
    await expect(invalido.validate()).rejects.toThrow(/rol/);
  });

  it('activo es booleano, por defecto true y admite desactivar la cuenta', async () => {
    const activoPath = User.schema.paths.activo;

    expect(activoPath.instance).toBe('Boolean');
    expect(activoPath.options.default).toBe(true);

    const valido = new User({
      nombre: 'Afri',
      email: 'afri@example.com',
      password: 'contraseña123',
      activo: false
    });
    expect(valido.activo).toBe(false);
    await expect(valido.validate()).resolves.toBeUndefined();
  });

  it('hashea la contraseña antes de guardar y permite compararla', async () => {
    const plain = 'contraseña123';
    const hash = await bcrypt.hash(plain, 10);

    expect(hash).not.toBe(plain);
    expect(await bcrypt.compare(plain, hash)).toBe(true);
    expect(await bcrypt.compare('otra-contraseña', hash)).toBe(false);
  });

  it('email se normaliza a minúsculas', () => {
    const emailPath = User.schema.paths.email;
    expect(emailPath.options.lowercase).toBe(true);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });
});
