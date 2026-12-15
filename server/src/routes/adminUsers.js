import { Router } from 'express';
import { listarUsuarios, cambiarRol, cambiarEstado } from '../controllers/adminUsers.js';
import { autenticar, esAdmin } from '../middlewares/auth.js';

const router = Router();

router.get('/users', autenticar, esAdmin, listarUsuarios);
router.patch('/users/:id/rol', autenticar, esAdmin, cambiarRol);
router.patch('/users/:id/estado', autenticar, esAdmin, cambiarEstado);

export default router;
