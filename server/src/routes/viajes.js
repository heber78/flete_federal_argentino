import { Router } from 'express';
import { prisma } from '../db.js';
import { requiereAuth } from '../lib/auth.js';
import { notificar } from '../lib/notificar.js';

export const viajesRouter = Router();
viajesRouter.use(requiereAuth);

const ESTADOS_ACTIVOS = ['aceptado', 'en_curso', 'en_transito'];

const SIGUIENTE_ESTADO = {
  aceptado: 'en_curso',
  en_curso: 'en_transito',
  en_transito: 'entregado',
};

const ETIQUETA_ESTADO = {
  ofrecido: 'Ofrecido',
  aceptado: 'Aceptado',
  rechazado: 'Rechazado',
  en_curso: 'En camino al retiro',
  en_transito: 'En tránsito',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

function inicioDelDia(fecha = new Date()) {
  const d = new Date(fecha);
  d.setHours(0, 0, 0, 0);
  return d;
}

function finDelDia(fecha = new Date()) {
  const d = new Date(fecha);
  d.setHours(23, 59, 59, 999);
  return d;
}

async function registrarEvento(viajeId, estado, nota, lat, lng) {
  await prisma.eventoViaje.create({
    data: { viajeId, estado, nota: nota ?? null, lat: lat ?? null, lng: lng ?? null },
  });
}

// GET /api/viajes?filtro=ofrecidos|hoy|proximos|historial|activos
viajesRouter.get('/', async (req, res) => {
  const filtro = String(req.query.filtro || 'hoy');
  const conductorId = req.usuario.id;
  let where;

  if (filtro === 'ofrecidos') {
    where = { estado: 'ofrecido', OR: [{ conductorId: null }, { conductorId }] };
  } else if (filtro === 'hoy') {
    where = {
      conductorId,
      estado: { in: ESTADOS_ACTIVOS },
      retiroDesde: { gte: inicioDelDia(), lte: finDelDia() },
    };
  } else if (filtro === 'proximos') {
    where = {
      conductorId,
      estado: { in: ESTADOS_ACTIVOS },
      retiroDesde: { gt: finDelDia() },
    };
  } else if (filtro === 'activos') {
    where = { conductorId, estado: { in: ESTADOS_ACTIVOS } };
  } else {
    where = { conductorId, estado: { in: ['entregado', 'cancelado', 'rechazado'] } };
  }

  const viajes = await prisma.viaje.findMany({
    where,
    orderBy: filtro === 'historial' ? { retiroDesde: 'desc' } : { retiroDesde: 'asc' },
    include: { vehiculo: true },
  });
  res.json({ viajes, etiquetas: ETIQUETA_ESTADO });
});

viajesRouter.get('/resumen', async (req, res) => {
  const conductorId = req.usuario.id;
  const desdeMes = new Date();
  desdeMes.setDate(1);
  desdeMes.setHours(0, 0, 0, 0);

  const [ofrecidos, hoy, entregadosMes, documentos] = await Promise.all([
    prisma.viaje.count({ where: { estado: 'ofrecido', OR: [{ conductorId: null }, { conductorId }] } }),
    prisma.viaje.count({
      where: {
        conductorId,
        estado: { in: ESTADOS_ACTIVOS },
        retiroDesde: { gte: inicioDelDia(), lte: finDelDia() },
      },
    }),
    prisma.viaje.findMany({
      where: { conductorId, estado: 'entregado', entregadoEn: { gte: desdeMes } },
      select: { tarifa: true, distanciaKm: true },
    }),
    prisma.documento.findMany({ where: { conductorId }, select: { tipo: true, venceEn: true } }),
  ]);

  const en30Dias = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const porVencer = documentos.filter((d) => d.venceEn <= en30Dias);

  res.json({
    ofrecidos,
    viajesHoy: hoy,
    entregadosMes: entregadosMes.length,
    facturadoMes: entregadosMes.reduce((acc, v) => acc + v.tarifa, 0),
    kilometrosMes: entregadosMes.reduce((acc, v) => acc + v.distanciaKm, 0),
    documentosPorVencer: porVencer.map((d) => ({ tipo: d.tipo, venceEn: d.venceEn })),
  });
});

viajesRouter.get('/:id', async (req, res) => {
  const viaje = await prisma.viaje.findUnique({
    where: { id: req.params.id },
    include: {
      vehiculo: true,
      eventos: { orderBy: { creadoEn: 'asc' } },
      posiciones: { orderBy: { creadoEn: 'asc' } },
    },
  });
  if (!viaje) return res.status(404).json({ error: 'Viaje no encontrado' });
  if (viaje.conductorId && viaje.conductorId !== req.usuario.id) {
    return res.status(403).json({ error: 'El viaje pertenece a otro conductor' });
  }
  res.json({ viaje, etiquetas: ETIQUETA_ESTADO });
});

viajesRouter.post('/:id/aceptar', async (req, res) => {
  const { vehiculoId } = req.body || {};
  const viaje = await prisma.viaje.findUnique({ where: { id: req.params.id } });
  if (!viaje) return res.status(404).json({ error: 'Viaje no encontrado' });
  if (viaje.estado !== 'ofrecido') return res.status(409).json({ error: 'El viaje ya no está disponible' });

  let vehiculo = null;
  if (vehiculoId) {
    vehiculo = await prisma.vehiculo.findFirst({ where: { id: vehiculoId, conductorId: req.usuario.id } });
    if (!vehiculo) return res.status(400).json({ error: 'El vehículo seleccionado no es válido' });
    if (vehiculo.capacidadKg < viaje.pesoKg) {
      return res.status(400).json({
        error: `El vehículo soporta ${vehiculo.capacidadKg} kg y la carga es de ${viaje.pesoKg} kg`,
      });
    }
  }

  const actualizado = await prisma.viaje.update({
    where: { id: viaje.id },
    data: { estado: 'aceptado', conductorId: req.usuario.id, vehiculoId: vehiculo?.id ?? null },
  });
  await registrarEvento(viaje.id, 'aceptado', 'Viaje aceptado por el conductor');
  await notificar({
    usuarioId: req.usuario.id,
    titulo: `Viaje ${viaje.codigo} aceptado`,
    cuerpo: `${viaje.origenLocalidad} → ${viaje.destinoLocalidad}. Retiro ${new Date(viaje.retiroDesde).toLocaleString('es-AR')}.`,
    tipo: 'viaje',
    viajeId: viaje.id,
  });
  res.json({ viaje: actualizado });
});

viajesRouter.post('/:id/rechazar', async (req, res) => {
  const { motivo } = req.body || {};
  const viaje = await prisma.viaje.findUnique({ where: { id: req.params.id } });
  if (!viaje) return res.status(404).json({ error: 'Viaje no encontrado' });
  if (viaje.estado !== 'ofrecido') return res.status(409).json({ error: 'El viaje ya no está disponible' });

  const actualizado = await prisma.viaje.update({
    where: { id: viaje.id },
    data: { estado: 'rechazado', conductorId: req.usuario.id, motivoRechazo: motivo || 'Sin motivo' },
  });
  await registrarEvento(viaje.id, 'rechazado', motivo || 'Sin motivo');
  res.json({ viaje: actualizado });
});

viajesRouter.post('/:id/avanzar', async (req, res) => {
  const { lat, lng, nota } = req.body || {};
  const viaje = await prisma.viaje.findFirst({ where: { id: req.params.id, conductorId: req.usuario.id } });
  if (!viaje) return res.status(404).json({ error: 'Viaje no encontrado' });

  const siguiente = SIGUIENTE_ESTADO[viaje.estado];
  if (!siguiente) return res.status(409).json({ error: 'El viaje no admite más cambios de estado' });
  if (siguiente === 'entregado') {
    return res.status(409).json({ error: 'Para finalizar el viaje registrá la entrega con la firma del receptor' });
  }

  const actualizado = await prisma.viaje.update({ where: { id: viaje.id }, data: { estado: siguiente } });
  await registrarEvento(viaje.id, siguiente, nota, lat, lng);
  res.json({ viaje: actualizado });
});

viajesRouter.post('/:id/entregar', async (req, res) => {
  const { receptorNombre, receptorDni, firmaBase64, nota } = req.body || {};
  if (!receptorNombre || !receptorDni) {
    return res.status(400).json({ error: 'Completá nombre y DNI de quien recibe' });
  }
  if (!firmaBase64) return res.status(400).json({ error: 'Falta la firma del receptor' });

  const viaje = await prisma.viaje.findFirst({ where: { id: req.params.id, conductorId: req.usuario.id } });
  if (!viaje) return res.status(404).json({ error: 'Viaje no encontrado' });
  if (viaje.estado !== 'en_transito') {
    return res.status(409).json({ error: 'Solo se pueden entregar viajes en tránsito' });
  }

  const actualizado = await prisma.viaje.update({
    where: { id: viaje.id },
    data: {
      estado: 'entregado',
      receptorNombre,
      receptorDni,
      firmaBase64,
      entregadoEn: new Date(),
    },
  });
  await registrarEvento(viaje.id, 'entregado', nota || `Recibió ${receptorNombre} (DNI ${receptorDni})`);
  await notificar({
    usuarioId: req.usuario.id,
    titulo: `Viaje ${viaje.codigo} entregado`,
    cuerpo: `Remito conformado por ${receptorNombre}.`,
    tipo: 'viaje',
    viajeId: viaje.id,
  });
  res.json({ viaje: actualizado });
});

viajesRouter.post('/:id/posicion', async (req, res) => {
  const { lat, lng, velocidad } = req.body || {};
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return res.status(400).json({ error: 'Coordenadas inválidas' });
  }
  const viaje = await prisma.viaje.findFirst({ where: { id: req.params.id, conductorId: req.usuario.id } });
  if (!viaje) return res.status(404).json({ error: 'Viaje no encontrado' });
  const posicion = await prisma.posicion.create({
    data: { viajeId: viaje.id, lat, lng, velocidad: velocidad ?? null },
  });
  res.status(201).json({ posicion });
});
