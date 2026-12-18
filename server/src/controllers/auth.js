import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import User from '../models/User.js';

function opcionesCookie() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    // Entre dominios distintos (Vercel -> Render) el navegador solo envia
    // las cookies con SameSite=None; Secure.
    sameSite: isProd ? 'none' : 'lax',
  };
}

function setAuthCookies(res, accessToken, refreshToken) {
  const opciones = opcionesCookie();
  res.cookie('accessToken', accessToken, {
    ...opciones,
    maxAge: 15 * 60 * 1000, // 15 min
  });
  res.cookie('refreshToken', refreshToken, {
    ...opciones,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días
  });
}

function clearAuthCookies(res) {
  const opciones = opcionesCookie();
  res.clearCookie('accessToken', opciones);
  res.clearCookie('refreshToken', opciones);
}

export async function registrar(req, res) {
  const { nombre, email, password } = req.body;
  if (!nombre || !email || !password) {
    return res.status(400).json({ error: 'nombre, email y password son obligatorios' });
  }
  const existe = await User.findOne({ email: email.toLowerCase() });
  if (existe) {
    return res.status(409).json({ error: 'El email ya está registrado' });
  }
  let user;
  try {
    user = await User.create({ nombre, email: email.toLowerCase(), password });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    throw err;
  }
  const accessToken = jwt.sign({ sub: user._id, rol: user.rol }, config.jwtAccessSecret, { expiresIn: config.jwtAccessTtl });
  const refreshToken = jwt.sign({ sub: user._id }, config.jwtRefreshSecret, { expiresIn: config.jwtRefreshTtl });
  setAuthCookies(res, accessToken, refreshToken);
  return res.status(201).json({ user: { id: user._id, nombre: user.nombre, email: user.email, rol: user.rol } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email y password son obligatorios' });
  }
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await user.compararPassword(password))) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  if (user.activo === false) {
    return res.status(401).json({ error: 'Cuenta desactivada' });
  }
  const accessToken = jwt.sign({ sub: user._id, rol: user.rol }, config.jwtAccessSecret, { expiresIn: config.jwtAccessTtl });
  const refreshToken = jwt.sign({ sub: user._id }, config.jwtRefreshSecret, { expiresIn: config.jwtRefreshTtl });
  setAuthCookies(res, accessToken, refreshToken);
  return res.json({ user: { id: user._id, nombre: user.nombre, email: user.email, rol: user.rol } });
}

export async function refresh(req, res) {
  const token = req.cookies?.refreshToken;
  if (!token) {
    return res.status(401).json({ error: 'No hay refresh token' });
  }
  try {
    const payload = jwt.verify(token, config.jwtRefreshSecret);
    const user = await User.findById(payload.sub);
    if (!user) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }
    if (user.activo === false) {
      clearAuthCookies(res);
      return res.status(401).json({ error: 'Cuenta desactivada' });
    }
    // Rotación: nuevo refresh token
    const newAccess = jwt.sign({ sub: user._id, rol: user.rol }, config.jwtAccessSecret, { expiresIn: config.jwtAccessTtl });
    const newRefresh = jwt.sign({ sub: user._id }, config.jwtRefreshSecret, { expiresIn: config.jwtRefreshTtl });
    setAuthCookies(res, newAccess, newRefresh);
    return res.json({ ok: true });
  } catch {
    clearAuthCookies(res);
    return res.status(401).json({ error: 'Refresh token inválido o expirado' });
  }
}

export async function logout(req, res) {
  clearAuthCookies(res);
  return res.json({ ok: true });
}

export async function me(req, res) {
  const { _id, nombre, email, rol } = req.user;
  return res.json({ user: { id: _id, nombre, email, rol } });
}