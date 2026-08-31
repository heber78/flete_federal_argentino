import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { authRouter } from './routes/auth.js';
import { viajesRouter } from './routes/viajes.js';
import { vehiculosRouter } from './routes/vehiculos.js';
import { documentosRouter } from './routes/documentos.js';
import { perfilRouter } from './routes/perfil.js';
import { notificacionesRouter } from './routes/notificaciones.js';
import { CARROCERIAS, CATEGORIAS_LICENCIA, PROVINCIAS, TIPOS_DOCUMENTO, TIPOS_VEHICULO } from './lib/ar.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('dev'));

app.get('/api/salud', (_req, res) => res.json({ ok: true, servicio: 'Flete Federal Argentino API' }));

app.get('/api/catalogos', (_req, res) =>
  res.json({
    provincias: PROVINCIAS,
    tiposVehiculo: TIPOS_VEHICULO,
    carrocerias: CARROCERIAS,
    tiposDocumento: TIPOS_DOCUMENTO,
    categoriasLicencia: CATEGORIAS_LICENCIA,
  }),
);

app.use('/api/auth', authRouter);
app.use('/api/viajes', viajesRouter);
app.use('/api/vehiculos', vehiculosRouter);
app.use('/api/documentos', documentosRouter);
app.use('/api/perfil', perfilRouter);
app.use('/api/notificaciones', notificacionesRouter);

app.use((_req, res) => res.status(404).json({ error: 'Recurso no encontrado' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`API Flete Federal Argentino escuchando en http://localhost:${PORT}`);
});
