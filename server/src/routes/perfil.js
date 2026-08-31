import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requiereAuth, sinPassword } from '../lib/auth.js';
import { esCuitValido, PROVINCIAS } from '../lib/ar.js';

export const perfilRouter = Router();
perfilRouter.use(requiereAuth);

const perfilSchema = z.object({
  nombre: z.string().min(2).optional(),
  apellido: z.string().min(2).optional(),
  telefono: z.string().min(8).optional(),
  cuit: z.string().optional().nullable(),
  provincia: z.enum(PROVINCIAS).optional(),
  localidad: z.string().min(2).optional(),
  direccion: z.string().optional().nullable(),
  fotoUrl: z.string().optional().nullable(),
  disponible: z.boolean().optional(),
});

perfilRouter.get('/', async (req, res) => {
  const [vehiculos, documentos, entregados] = await Promise.all([
    prisma.vehiculo.count({ where: { conductorId: req.usuario.id } }),
    prisma.documento.count({ where: { conductorId: req.usuario.id } }),
    prisma.viaje.count({ where: { conductorId: req.usuario.id, estado: 'entregado' } }),
  ]);
  res.json({ usuario: sinPassword(req.usuario), stats: { vehiculos, documentos, entregados } });
});

perfilRouter.put('/', async (req, res) => {
  const parsed = perfilSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  if (parsed.data.cuit && !esCuitValido(parsed.data.cuit)) {
    return res.status(400).json({ error: 'El CUIT/CUIL no es válido' });
  }
  const usuario = await prisma.usuario.update({ where: { id: req.usuario.id }, data: parsed.data });
  res.json({ usuario: sinPassword(usuario) });
});

perfilRouter.put('/password', async (req, res) => {
  const { actual, nueva } = req.body || {};
  if (!actual || !nueva) return res.status(400).json({ error: 'Completá ambas contraseñas' });
  if (String(nueva).length < 6) return res.status(400).json({ error: 'La nueva contraseña es muy corta' });
  if (!bcrypt.compareSync(actual, req.usuario.password)) {
    return res.status(401).json({ error: 'La contraseña actual no coincide' });
  }
  await prisma.usuario.update({
    where: { id: req.usuario.id },
    data: { password: bcrypt.hashSync(nueva, 10) },
  });
  res.json({ ok: true });
});
