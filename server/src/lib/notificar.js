import { prisma } from '../db.js';

export function notificar({ usuarioId, titulo, cuerpo, tipo = 'info', viajeId = null }) {
  return prisma.notificacion.create({
    data: { usuarioId, titulo, cuerpo, tipo, viajeId },
  });
}
