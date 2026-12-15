import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { CATALOGO_ALERGENOS } from '../validators/alergenos.js';

const userSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: 2,
      maxlength: 50
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'El email no es válido']
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
      minlength: 6
    },
    alergias: {
      type: [{
        type: String,
        enum: Object.keys(CATALOGO_ALERGENOS)
      }],
      default: [],
      validate: {
        validator: (alergias) => new Set(alergias).size === alergias.length,
        message: 'No se puede repetir un alérgeno'
      }
    },
    rol: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    activo: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.compararPassword = async function (candidata) {
  return bcrypt.compare(candidata, this.password);
};

export default mongoose.model('User', userSchema);
