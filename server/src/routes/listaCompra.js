import { Router } from 'express';
import { getListaCompra, crearProducto } from '../controllers/listaCompra.js';

const router = Router();

router.get('/', getListaCompra);
router.post('/', crearProducto);

export default router;
