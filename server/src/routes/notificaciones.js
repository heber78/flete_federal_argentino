import { Router } from 'express';
import { prisma } from '../db.js';
import { requiereAuth } from '../lib/auth.js';

export const notificacionesRouter = Router();
notificacionesRouter.use(requiereAuth);

notificacionesRouter.get('/', async (req, res) => {
  const notificaciones = await prisma.notificacion.findMany({
    where: { usuarioId: req.usuario.id },
    orderBy: { creadoEn: 'desc' },
    take: 100,
  });
  res.json({
    notificaciones,
    sinLeer: notificaciones.filter((n) => !n.leida).length,
  });
});

notificacionesRouter.put('/:id/leida', async (req, res) => {
  const existente = await prisma.notificacion.findFirst({
    where: { id: req.params.id, usuarioId: req.usuario.id },
  });
  if (!existente) return res.status(404).json({ error: 'Notificación no encontrada' });
  const notificacion = await prisma.notificacion.update({
    where: { id: existente.id },
    data: { leida: true },
  });
  res.json({ notificacion });
});

notificacionesRouter.put('/leidas', async (req, res) => {
  await prisma.notificacion.updateMany({
    where: { usuarioId: req.usuario.id, leida: false },
    data: { leida: true },
  });
  res.json({ ok: true });
});
