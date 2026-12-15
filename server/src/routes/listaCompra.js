import { Router } from 'express';
import { autenticar } from '../middlewares/auth.js';
import { getListaCompra, crearProducto, actualizarProducto, eliminarProducto } from '../controllers/listaCompra.js';

const router = Router();

router.get('/', autenticar, getListaCompra);
router.post('/', autenticar, crearProducto);
router.patch('/:id', autenticar, actualizarProducto);
router.delete('/:id', autenticar, eliminarProducto);

export default router;
