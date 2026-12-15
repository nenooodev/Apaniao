import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { getListaCompra, crearProducto, actualizarProducto, eliminarProducto } from '../controllers/listaCompra.js';
import { autenticar } from '../middlewares/auth.js';
import { entregarTokenCsrf, validarTokenCsrf } from '../middlewares/listaCompraCsrf.js';

const router = Router();

router.use(autenticar);
router.get('/csrf', entregarTokenCsrf);
router.get('/', getListaCompra);
router.post('/', validarTokenCsrf, crearProducto);
router.patch('/:id', validarTokenCsrf, actualizarProducto);
router.delete('/:id', validarTokenCsrf, eliminarProducto);

export default router;
