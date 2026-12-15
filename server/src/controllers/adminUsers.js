import mongoose from 'mongoose';
import User from '../models/User.js';

function datosPublicos(usuario) {
  return {
    id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: usuario.rol,
    activo: usuario.activo
  };
}

export async function listarUsuarios(req, res) {
  const usuarios = await User.find();
  return res.json({ users: usuarios.map(datosPublicos) });
}

export async function cambiarRol(req, res) {
  const rol = req.body?.rol;
  if (!['user', 'admin'].includes(rol)) {
    return res.status(400).json({ error: 'El rol debe ser user o admin' });
  }
  if (String(req.user._id) === String(req.params.id)) {
    return res.status(400).json({ error: 'Un administrador no puede cambiar su propio rol' });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  const usuario = await User.findByIdAndUpdate(req.params.id, { rol }, { returnDocument: 'after' });
  if (!usuario) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  return res.json({ user: datosPublicos(usuario) });
}

export async function cambiarEstado(req, res) {
  const activo = req.body?.activo;
  if (typeof activo !== 'boolean') {
    return res.status(400).json({ error: 'activo debe ser true o false' });
  }
  if (String(req.user._id) === String(req.params.id)) {
    return res.status(400).json({ error: 'Un administrador no puede cambiar su propio estado' });
  }
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  const usuario = await User.findByIdAndUpdate(req.params.id, { activo }, { returnDocument: 'after' });
  if (!usuario) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  return res.json({ user: datosPublicos(usuario) });
}
