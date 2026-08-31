import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requiereAuth } from '../lib/auth.js';
import { CARROCERIAS, esPatenteValida, normalizarPatente, TIPOS_VEHICULO } from '../lib/ar.js';

export const vehiculosRouter = Router();
vehiculosRouter.use(requiereAuth);

const vehiculoSchema = z.object({
  patente: z.string().min(6, 'Ingresá la patente'),
  marca: z.string().min(2, 'Ingresá la marca'),
  modelo: z.string().min(1, 'Ingresá el modelo'),
  anio: z.coerce.number().int().min(1970).max(new Date().getFullYear() + 1),
  tipo: z.enum(TIPOS_VEHICULO, { errorMap: () => ({ message: 'Tipo de vehículo inválido' }) }),
  carroceria: z.enum(CARROCERIAS).optional().nullable(),
  capacidadKg: z.coerce.number().int().positive('La capacidad debe ser mayor a cero'),
  capacidadM3: z.coerce.number().positive().optional().nullable(),
  polizaNumero: z.string().optional().nullable(),
  polizaCompania: z.string().optional().nullable(),
  polizaVence: z.coerce.date().optional().nullable(),
  rtoVence: z.coerce.date().optional().nullable(),
  senasa: z.boolean().optional(),
  fotoUrl: z.string().optional().nullable(),
});

vehiculosRouter.get('/', async (req, res) => {
  const vehiculos = await prisma.vehiculo.findMany({
    where: { conductorId: req.usuario.id },
    orderBy: { creadoEn: 'desc' },
  });
  res.json({ vehiculos, tipos: TIPOS_VEHICULO, carrocerias: CARROCERIAS });
});

vehiculosRouter.post('/', async (req, res) => {
  const parsed = vehiculoSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const patente = normalizarPatente(parsed.data.patente);
  if (!esPatenteValida(patente)) {
    return res.status(400).json({ error: 'Patente inválida. Usá formato AAA123 o AB123CD' });
  }
  const duplicada = await prisma.vehiculo.findUnique({ where: { patente } });
  if (duplicada) return res.status(409).json({ error: 'Ya hay un vehículo cargado con esa patente' });

  const vehiculo = await prisma.vehiculo.create({
    data: { ...parsed.data, patente, conductorId: req.usuario.id },
  });
  res.status(201).json({ vehiculo });
});

vehiculosRouter.put('/:id', async (req, res) => {
  const parsed = vehiculoSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const existente = await prisma.vehiculo.findFirst({
    where: { id: req.params.id, conductorId: req.usuario.id },
  });
  if (!existente) return res.status(404).json({ error: 'Vehículo no encontrado' });

  const datos = { ...parsed.data };
  if (datos.patente) {
    datos.patente = normalizarPatente(datos.patente);
    if (!esPatenteValida(datos.patente)) {
      return res.status(400).json({ error: 'Patente inválida. Usá formato AAA123 o AB123CD' });
    }
  }
  const vehiculo = await prisma.vehiculo.update({ where: { id: existente.id }, data: datos });
  res.json({ vehiculo });
});

vehiculosRouter.delete('/:id', async (req, res) => {
  const existente = await prisma.vehiculo.findFirst({
    where: { id: req.params.id, conductorId: req.usuario.id },
  });
  if (!existente) return res.status(404).json({ error: 'Vehículo no encontrado' });
  await prisma.vehiculo.delete({ where: { id: existente.id } });
  res.json({ ok: true });
});
