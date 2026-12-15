import { Router } from 'express';
import { registrar, login, refresh, logout, me } from '../controllers/auth.js';
import { autenticar } from '../middlewares/auth.js';

const router = Router();

router.post('/register', registrar);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', autenticar, logout);
router.get('/me', autenticar, me);

export default router;