import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = 'test-access-secret';

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  findById: vi.fn(),
  findByIdAndUpdate: vi.fn()
}));

vi.mock('../src/models/User.js', () => ({ default: mocks }));

process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';

const app = (await import('../src/app.js')).default;

function crearUsuario(overrides = {}) {
  return {
    _id: 'u1',
    nombre: 'Afri',
    email: 'afri@example.com',
    password: 'hash-secreto',
    alergias: [],
    rol: 'user',
    activo: true,
    ...overrides
  };
}

function consulta(user) {
  return {
    select: vi.fn(async () => user),
    then(resolve, reject) {
      return Promise.resolve(user).then(resolve, reject);
    }
  };
}

function sesionDe(user) {
  const token = jwt.sign({ sub: user._id, rol: user.rol }, ACCESS_SECRET, { expiresIn: '15m' });
  return `accessToken=${token}`;
}

beforeEach(() => {
  mocks.find.mockReset().mockResolvedValue([]);
  mocks.findById.mockReset().mockImplementation(() => consulta(null));
  mocks.findByIdAndUpdate.mockReset().mockResolvedValue(null);
});

describe('GET /api/admin/users', () => {
  it('devuelve 200 y la lista con nombre, email, rol y activo para un administrador', async () => {
    const admin = crearUsuario({ _id: 'admin1', rol: 'admin' });
    const ana = crearUsuario({ _id: 'u2', nombre: 'Ana', email: 'ana@example.com', rol: 'user', activo: false });
    mocks.findById.mockImplementation(() => consulta(admin));
    mocks.find.mockResolvedValue([admin, ana]);

    const res = await request(app).get('/api/admin/users').set('Cookie', sesionDe(admin));

    expect(res.status).toBe(200);
    expect(res.body.users).toEqual([
      { id: 'admin1', nombre: 'Afri', email: 'afri@example.com', rol: 'admin', activo: true },
      { id: 'u2', nombre: 'Ana', email: 'ana@example.com', rol: 'user', activo: false }
    ]);
    expect(JSON.stringify(res.body)).not.toContain('hash-secreto');
  });

  it('responde 403 a un usuario con rol user', async () => {
    const usuario = crearUsuario({ rol: 'user' });
    mocks.findById.mockImplementation(() => consulta(usuario));

    const res = await request(app).get('/api/admin/users').set('Cookie', sesionDe(usuario));

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: 'Solo administradores' });
    expect(mocks.find).not.toHaveBeenCalled();
  });

  it('responde 401 sin sesión', async () => {
    const res = await request(app).get('/api/admin/users');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'No autenticado' });
  });
});

describe('PATCH /api/admin/users/:id/rol', () => {
  const ID_ADMIN = '64b0000000000000000000a1';
  const ID_ANA = '64b0000000000000000000a2';

  it('cambia el rol de otro usuario y devuelve el usuario actualizado', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));
    mocks.findByIdAndUpdate.mockResolvedValue(
      crearUsuario({ _id: ID_ANA, nombre: 'Ana', email: 'ana@example.com', rol: 'admin' })
    );

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ANA}/rol`)
      .set('Cookie', sesionDe(admin))
      .send({ rol: 'admin' });

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      id: ID_ANA,
      nombre: 'Ana',
      email: 'ana@example.com',
      rol: 'admin',
      activo: true
    });
    expect(mocks.findByIdAndUpdate).toHaveBeenCalledWith(ID_ANA, { rol: 'admin' }, { returnDocument: 'after' });
  });

  it('bloquea que un administrador se baje a sí mismo a user', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ADMIN}/rol`)
      .set('Cookie', sesionDe(admin))
      .send({ rol: 'user' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Un administrador no puede cambiar su propio rol' });
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('bloquea también el cambio de rol sobre uno mismo aunque el valor no cambie', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ADMIN}/rol`)
      .set('Cookie', sesionDe(admin))
      .send({ rol: 'admin' });

    expect(res.status).toBe(400);
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 403 a un usuario con rol user', async () => {
    const usuario = crearUsuario({ _id: ID_ANA, rol: 'user' });
    mocks.findById.mockImplementation(() => consulta(usuario));

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ADMIN}/rol`)
      .set('Cookie', sesionDe(usuario))
      .send({ rol: 'admin' });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: 'Solo administradores' });
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 401 sin sesión', async () => {
    const res = await request(app)
      .patch(`/api/admin/users/${ID_ANA}/rol`)
      .send({ rol: 'admin' });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'No autenticado' });
  });

  it('responde 400 si el rol no es user ni admin', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ANA}/rol`)
      .set('Cookie', sesionDe(admin))
      .send({ rol: 'root' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El rol debe ser user o admin' });
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 404 si el usuario no existe', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));
    mocks.findByIdAndUpdate.mockResolvedValue(null);

    const res = await request(app)
      .patch('/api/admin/users/64b0000000000000000000ff/rol')
      .set('Cookie', sesionDe(admin))
      .send({ rol: 'user' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Usuario no encontrado' });
  });

  it('responde 404 con un id que no es un ObjectId válido', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));

    const res = await request(app)
      .patch('/api/admin/users/no-es-oid/rol')
      .set('Cookie', sesionDe(admin))
      .send({ rol: 'user' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Usuario no encontrado' });
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });
});

describe('PATCH /api/admin/users/:id/estado', () => {
  const ID_ADMIN = '64b0000000000000000000a1';
  const ID_ANA = '64b0000000000000000000a2';

  it('desactiva la cuenta de otro usuario y devuelve el usuario actualizado', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));
    mocks.findByIdAndUpdate.mockResolvedValue(
      crearUsuario({ _id: ID_ANA, nombre: 'Ana', email: 'ana@example.com', activo: false })
    );

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ANA}/estado`)
      .set('Cookie', sesionDe(admin))
      .send({ activo: false });

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({
      id: ID_ANA,
      nombre: 'Ana',
      email: 'ana@example.com',
      rol: 'user',
      activo: false
    });
    expect(mocks.findByIdAndUpdate).toHaveBeenCalledWith(ID_ANA, { activo: false }, { returnDocument: 'after' });
  });

  it('reactiva una cuenta desactivada', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));
    mocks.findByIdAndUpdate.mockResolvedValue(
      crearUsuario({ _id: ID_ANA, nombre: 'Ana', email: 'ana@example.com', activo: true })
    );

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ANA}/estado`)
      .set('Cookie', sesionDe(admin))
      .send({ activo: true });

    expect(res.status).toBe(200);
    expect(res.body.user.activo).toBe(true);
  });

  it('bloquea que un administrador se desactive a sí mismo', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ADMIN}/estado`)
      .set('Cookie', sesionDe(admin))
      .send({ activo: false });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Un administrador no puede cambiar su propio estado' });
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 403 a un usuario con rol user', async () => {
    const usuario = crearUsuario({ _id: ID_ANA, rol: 'user' });
    mocks.findById.mockImplementation(() => consulta(usuario));

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ADMIN}/estado`)
      .set('Cookie', sesionDe(usuario))
      .send({ activo: false });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: 'Solo administradores' });
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 401 sin sesión', async () => {
    const res = await request(app)
      .patch(`/api/admin/users/${ID_ANA}/estado`)
      .send({ activo: false });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'No autenticado' });
  });

  it('responde 400 si activo no es un booleano', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));

    const res = await request(app)
      .patch(`/api/admin/users/${ID_ANA}/estado`)
      .set('Cookie', sesionDe(admin))
      .send({ activo: 'sí' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'activo debe ser true o false' });
    expect(mocks.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('responde 404 si el usuario no existe', async () => {
    const admin = crearUsuario({ _id: ID_ADMIN, rol: 'admin' });
    mocks.findById.mockImplementation(() => consulta(admin));
    mocks.findByIdAndUpdate.mockResolvedValue(null);

    const res = await request(app)
      .patch('/api/admin/users/64b0000000000000000000ff/estado')
      .set('Cookie', sesionDe(admin))
      .send({ activo: false });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Usuario no encontrado' });
  });
});
