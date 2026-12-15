import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { obtenerPerfil, actualizarPerfil } from '../controllers/perfil.js';

const router = Router();

router.get('/me', autenticar, obtenerPerfil);
router.put('/me', autenticar, actualizarPerfil);

export default router;
