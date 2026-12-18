import express from 'express';
import cookieParser from 'cookie-parser';
import healthRouter from './routes/health.js';
import listaCompraRouter from './routes/listaCompra.js';
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import alergenosRouter from './routes/alergenos.js';
import adminRouter from './routes/adminUsers.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { cors } from './middlewares/cors.js';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors);

app.use('/api/health', healthRouter);
app.use('/api/lista-compra', listaCompraRouter);
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/alergenos', alergenosRouter);
app.use('/api/admin', adminRouter);

app.use(notFound);
app.use(errorHandler);

export default app;