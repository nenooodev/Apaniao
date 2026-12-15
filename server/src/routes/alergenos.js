import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { obtenerCatalogoAlergenos } from '../controllers/perfil.js';

const router = Router();

router.get('/', autenticar, obtenerCatalogoAlergenos);

export default router;
