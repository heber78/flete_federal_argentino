import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';

const SECRET = process.env.JWT_SECRET || 'flete-federal-argentino-dev-secret';
const EXPIRA = '30d';

export function firmarToken(usuario) {
  return jwt.sign({ sub: usuario.id, rol: usuario.rol }, SECRET, { expiresIn: EXPIRA });
}

export function sinPassword(usuario) {
  if (!usuario) return usuario;
  const { password: _password, ...resto } = usuario;
  return resto;
}

export async function requiereAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Falta el token de acceso' });
  try {
    const payload = jwt.verify(token, SECRET);
    const usuario = await prisma.usuario.findUnique({ where: { id: payload.sub } });
    if (!usuario) return res.status(401).json({ error: 'Sesión inválida' });
    req.usuario = usuario;
    next();
  } catch {
    return res.status(401).json({ error: 'Sesión expirada, iniciá sesión nuevamente' });
  }
}
