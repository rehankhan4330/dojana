import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { Admin } from '../models/Admin.js';

export const COOKIE_NAME = 'dj_admin';
const MAX_AGE_MS = 8 * 60 * 60 * 1000;

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    path: '/',
    maxAge: MAX_AGE_MS,
  };
}

export function signSession(adminId) {
  return jwt.sign({ sub: String(adminId) }, config.jwtSecret, { expiresIn: '8h', algorithm: 'HS256' });
}

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return res.status(401).json({ error: 'Please log in.' });
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    const admin = await Admin.findById(payload.sub).lean();
    if (!admin) return res.status(401).json({ error: 'Please log in.' });
    req.admin = { id: String(admin._id), email: admin.email, name: admin.name };
    next();
  } catch {
    res.status(401).json({ error: 'Please log in.' });
  }
}

/**
 * CSRF defence for cookie-authenticated routes (in addition to SameSite=Lax + JSON bodies):
 * state-changing requests must come from an allowed Origin (or Referer when Origin is absent).
 */
export function originCheck(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin') || (() => {
    try {
      return new URL(req.get('referer') || '').origin;
    } catch {
      return '';
    }
  })();
  if (origin && config.clientOrigins.includes(origin.replace(/\/$/, ''))) return next();
  return res.status(403).json({ error: 'Request blocked.' });
}
