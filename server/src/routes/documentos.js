import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db.js';
import { requiereAuth } from '../lib/auth.js';
import { CATEGORIAS_LICENCIA, TIPOS_DOCUMENTO } from '../lib/ar.js';

export const documentosRouter = Router();
documentosRouter.use(requiereAuth);

const documentoSchema = z.object({
  tipo: z.enum(TIPOS_DOCUMENTO, { errorMap: () => ({ message: 'Tipo de documento inválido' }) }),
  numero: z.string().min(3, 'Ingresá el número del documento'),
  categoria: z.enum(CATEGORIAS_LICENCIA).optional().nullable(),
  emitidoEn: z.coerce.date().optional().nullable(),
  venceEn: z.coerce.date({ errorMap: () => ({ message: 'Ingresá la fecha de vencimiento' }) }),
  archivoUrl: z.string().optional().nullable(),
  observacion: z.string().optional().nullable(),
});

function conVigencia(doc) {
  const dias = Math.ceil((new Date(doc.venceEn) - Date.now()) / (24 * 60 * 60 * 1000));
  return {
    ...doc,
    diasParaVencer: dias,
    vigencia: dias < 0 ? 'vencido' : dias <= 30 ? 'por_vencer' : 'vigente',
  };
}

documentosRouter.get('/', async (req, res) => {
  const documentos = await prisma.documento.findMany({
    where: { conductorId: req.usuario.id },
    orderBy: { venceEn: 'asc' },
  });
  res.json({
    documentos: documentos.map(conVigencia),
    tipos: TIPOS_DOCUMENTO,
    categorias: CATEGORIAS_LICENCIA,
  });
});

documentosRouter.post('/', async (req, res) => {
  const parsed = documentoSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const documento = await prisma.documento.create({
    data: { ...parsed.data, conductorId: req.usuario.id },
  });
  res.status(201).json({ documento: conVigencia(documento) });
});

documentosRouter.put('/:id', async (req, res) => {
  const parsed = documentoSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });
  const existente = await prisma.documento.findFirst({
    where: { id: req.params.id, conductorId: req.usuario.id },
  });
  if (!existente) return res.status(404).json({ error: 'Documento no encontrado' });
  const documento = await prisma.documento.update({ where: { id: existente.id }, data: parsed.data });
  res.json({ documento: conVigencia(documento) });
});

documentosRouter.delete('/:id', async (req, res) => {
  const existente = await prisma.documento.findFirst({
    where: { id: req.params.id, conductorId: req.usuario.id },
  });
  if (!existente) return res.status(404).json({ error: 'Documento no encontrado' });
  await prisma.documento.delete({ where: { id: existente.id } });
  res.json({ ok: true });
});
