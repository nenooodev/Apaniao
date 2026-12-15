import User from '../models/User.js';
import {
  listarAlergenos,
  normalizarAlergeno
} from '../validators/alergenos.js';

const EMAIL_VALIDO = /^\S+@\S+\.\S+$/;

function datosPublicos(usuario) {
  return {
    id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
    alergias: usuario.alergias
  };
}

function sinCache(res) {
  res.set('Cache-Control', 'no-store');
}

export async function obtenerPerfil(req, res) {
  sinCache(res);
  return res.json({ user: datosPublicos(req.user) });
}

export async function actualizarPerfil(req, res) {
  const { nombre, email, password } = req.body ?? {};
  const cambios = {};

  // Lista blanca: rol, activo e id nunca se toman del cuerpo de la petición.
  if (nombre !== undefined) cambios.nombre = nombre;
  if (email !== undefined) cambios.email = email;
  if (password !== undefined) cambios.password = password;

  if (Object.keys(cambios).length === 0) {
    return res.status(400).json({
      error: 'Envía al menos nombre, email o contraseña'
    });
  }

  if (
    'nombre' in cambios &&
    (typeof cambios.nombre !== 'string' ||
      cambios.nombre.trim().length < 2 ||
      cambios.nombre.trim().length > 50)
  ) {
    return res.status(400).json({ error: 'El nombre no es válido' });
  }

  if (
    'email' in cambios &&
    (typeof cambios.email !== 'string' ||
      !EMAIL_VALIDO.test(cambios.email.trim()))
  ) {
    return res.status(400).json({ error: 'El email no es válido' });
  }

  if (
    'password' in cambios &&
    (typeof cambios.password !== 'string' || cambios.password.length < 6)
  ) {
    return res
      .status(400)
      .json({ error: 'La contraseña debe tener al menos 6 caracteres' });
  }

  if ('email' in cambios) {
    const correo = cambios.email.trim().toLowerCase();
    const otro = await User.findOne({
      email: correo,
      _id: { $ne: req.user._id }
    });
    if (otro) {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }
    cambios.email = correo;
  }

  Object.assign(req.user, cambios);
  await req.user.save();

  sinCache(res);
  return res.json({ user: datosPublicos(req.user) });
}

export function obtenerCatalogoAlergenos(req, res) {
  sinCache(res);
  return res.json({ alergenos: listarAlergenos() });
}

export async function anadirAlergeno(req, res) {
  const codigo = normalizarAlergeno(req.body?.alergeno);
  if (!codigo) {
    return res.status(400).json({ error: 'El alérgeno no está en el catálogo' });
  }

  if (!req.user.alergias.includes(codigo)) {
    req.user.alergias.push(codigo);
    await req.user.save();
  }

  sinCache(res);
  return res.json({ user: datosPublicos(req.user) });
}

export async function quitarAlergeno(req, res) {
  const codigo = normalizarAlergeno(req.params.alergeno);
  if (!codigo) {
    return res.status(400).json({ error: 'El alérgeno no está en el catálogo' });
  }

  if (req.user.alergias.includes(codigo)) {
    req.user.alergias.pull(codigo);
    await req.user.save();
  }

  sinCache(res);
  return res.json({ user: datosPublicos(req.user) });
}
