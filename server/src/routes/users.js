import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import {
  obtenerPerfil,
  actualizarPerfil,
  anadirAlergeno,
  quitarAlergeno
} from '../controllers/perfil.js';

const router = Router();

router.get('/me', autenticar, obtenerPerfil);
router.put('/me', autenticar, actualizarPerfil);
router.post('/me/alergias', autenticar, anadirAlergeno);
router.delete('/me/alergias/:alergeno', autenticar, quitarAlergeno);

export default router;
