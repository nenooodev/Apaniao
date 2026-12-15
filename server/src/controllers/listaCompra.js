import mongoose from 'mongoose';
import ListaCompra from '../models/ListaCompra.js';

function mensajeDeCampoInvalido(err) {
  if (err.path === 'cantidad') return 'La cantidad debe ser un numero mayor que 0';
  if (err.path === 'nombre') return 'El nombre debe ser una cadena de texto';
  return `El valor de ${err.path} no es valido`;
}

function mensajeDeValidacion(err) {
  if (err.name === 'CastError') return mensajeDeCampoInvalido(err);
  if (err.name === 'ValidationError') {
    const primero = Object.values(err.errors ?? {})[0];
    if (!primero) return 'Los datos enviados no son validos';
    if (primero.name === 'CastError') return mensajeDeCampoInvalido(primero);
    return primero.message;
  }
  return null;
}

function sinCache(res) {
  res.set('Cache-Control', 'no-store');
}

export async function getListaCompra(req, res, next) {
  try {
    const productos = await ListaCompra.find({ usuario: req.user._id });
    sinCache(res);
    return res.status(200).json({ productos });
  } catch (err) {
    return next(err);
  }
}

export async function crearProducto(req, res, next) {
  try {
    // Lista blanca: el dueño lo decide la sesión, nunca el cuerpo de la petición.
    const { nombre, cantidad, unidad, origen } = req.body ?? {};
    const producto = await ListaCompra.create({
      nombre,
      cantidad,
      unidad,
      origen,
      usuario: req.user._id
    });
    sinCache(res);
    return res.status(201).json(producto);
  } catch (err) {
    const mensaje = mensajeDeValidacion(err);
    if (mensaje) return res.status(400).json({ error: mensaje });
    return next(err);
  }
}

export async function actualizarProducto(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'El id del producto no es valido' });
    }

    if (typeof req.body?.comprado !== 'boolean') {
      return res.status(400).json({ error: 'El campo comprado debe ser un booleano' });
    }

    const producto = await ListaCompra.findOneAndUpdate(
      { _id: id, usuario: req.user._id },
      { $set: { comprado: req.body.comprado } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    sinCache(res);
    return res.status(200).json(producto);
  } catch (err) {
    const mensaje = mensajeDeValidacion(err);
    if (mensaje) return res.status(400).json({ error: mensaje });
    return next(err);
  }
}

export async function eliminarProducto(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'El id del producto no es valido' });
    }

    const producto = await ListaCompra.findOneAndDelete({
      _id: id,
      usuario: req.user._id
    });

    if (!producto) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    sinCache(res);
    return res.status(200).json({ mensaje: 'Producto eliminado' });
  } catch (err) {
    return next(err);
  }
}
