import mongoose from 'mongoose';

const listaCompraSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El usuario es obligatorio']
    },
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true
    },
    cantidad: {
      type: Number,
      required: [true, 'La cantidad es obligatoria'],
      // Sin cast: rechaza en la validacion tipos no numericos (booleanos,
      // cadenas, arrays) en lugar de convertirlos silenciosamente (true -> 1).
      cast: false,
      validate: {
        validator: (valor) => typeof valor === 'number' && Number.isFinite(valor) && valor > 0,
        message: 'La cantidad debe ser un numero mayor que 0'
      }
    },
    comprado: {
      type: Boolean,
      default: false
    },
    unidad: {
      type: String,
      default: 'ud'
    },
    origen: {
      type: String,
      default: 'manual',
      trim: true
    }
  },
  { timestamps: true, collection: 'listaCompra' }
);

export default mongoose.model('ListaCompra', listaCompraSchema, 'listaCompra');
