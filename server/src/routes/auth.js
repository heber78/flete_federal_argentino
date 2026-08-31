import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../db.js';
import { firmarToken, requiereAuth, sinPassword } from '../lib/auth.js';
import { esCuitValido, PROVINCIAS } from '../lib/ar.js';

export const authRouter = Router();

const registroSchema = z.object({
  nombre: z.string().min(2, 'Ingresá tu nombre'),
  apellido: z.string().min(2, 'Ingresá tu apellido'),
  email: z.string().email('Email inválido'),
  telefono: z.string().min(8, 'Teléfono inválido'),
  dni: z.string().regex(/^\d{7,8}$/, 'DNI inválido'),
  cuit: z.string().optional().nullable(),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  provincia: z.enum(PROVINCIAS, { errorMap: () => ({ message: 'Provincia inválida' }) }),
  localidad: z.string().min(2, 'Ingresá tu localidad'),
  direccion: z.string().optional().nullable(),
});

authRouter.post('/registro', async (req, res) => {
  const parsed = registroSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const datos = parsed.data;
  if (datos.cuit && !esCuitValido(datos.cuit)) {
    return res.status(400).json({ error: 'El CUIT/CUIL no es válido' });
  }
  const existe = await prisma.usuario.findUnique({ where: { email: datos.email.toLowerCase() } });
  if (existe) return res.status(409).json({ error: 'Ya existe una cuenta con ese email' });

  const usuario = await prisma.usuario.create({
    data: {
      ...datos,
      email: datos.email.toLowerCase(),
      password: bcrypt.hashSync(datos.password, 10),
    },
  });
  await prisma.notificacion.create({
    data: {
      usuarioId: usuario.id,
      titulo: '¡Bienvenido a Flete Federal Argentino!',
      cuerpo: 'Cargá tu vehículo y tu documentación para empezar a recibir viajes.',
      tipo: 'info',
    },
  });
  res.status(201).json({ token: firmarToken(usuario), usuario: sinPassword(usuario) });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Completá email y contraseña' });
  const usuario = await prisma.usuario.findUnique({ where: { email: String(email).toLowerCase() } });
  if (!usuario || !bcrypt.compareSync(password, usuario.password)) {
    return res.status(401).json({ error: 'Email o contraseña incorrectos' });
  }
  res.json({ token: firmarToken(usuario), usuario: sinPassword(usuario) });
});

authRouter.post('/recuperar', async (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Ingresá tu email' });
  // En producción acá se enviaría el mail con el enlace de recuperación.
  res.json({
    ok: true,
    mensaje: 'Si el email está registrado vas a recibir un enlace para restablecer tu contraseña.',
  });
});

authRouter.get('/yo', requiereAuth, (req, res) => {
  res.json({ usuario: sinPassword(req.usuario) });
});
