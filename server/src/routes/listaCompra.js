import { Router } from 'express';
import { getListaCompra, crearProducto, actualizarProducto, eliminarProducto } from '../controllers/listaCompra.js';

const router = Router();

router.get('/', getListaCompra);
router.post('/', crearProducto);
router.patch('/:id', actualizarProducto);
router.delete('/:id', eliminarProducto);

export default router;
