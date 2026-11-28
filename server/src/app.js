import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { mongoSanitize } from './lib/sanitize.js';
import { originCheck } from './lib/auth.js';
import { publicRouter } from './routes/public.js';
import { leadsRouter } from './routes/leads.js';
import { sitemapRouter } from './routes/sitemap.js';
import { adminRouter, createLoginHandler } from './routes/admin.js';

const limiter = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: message },
  });

export const authLimiter = limiter(15 * 60 * 1000, 10, 'Too many login attempts. Please wait 15 minutes.');
export const leadLimiter = limiter(60 * 60 * 1000, 5, 'Too many enquiries from this connection. Please call or WhatsApp us instead.');
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please slow down.' },
  // Admin traffic has its own (authenticated) budget below.
  skip: (req) => req.path.startsWith('/admin'),
});
const adminLimiter = limiter(15 * 60 * 1000, 1500, 'Too many requests. Please wait a few minutes.');

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  // Render (and Netlify's proxy in front of it) sit between the visitor and Express.
  app.set('trust proxy', config.trustProxy);

  app.use(
    helmet({
      contentSecurityPolicy: false, // API only: no HTML pages are served here.
      crossOriginResourcePolicy: { policy: 'same-site' },
    })
  );
  app.use(compression());
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin) return cb(null, true); // same-origin via proxy, curl, health checks
        cb(null, config.clientOrigins.includes(origin.replace(/\/$/, '')));
      },
      credentials: true,
    })
  );
  app.use(cookieParser());

  // Body limit 100kb for JSON; the multipart upload route is handled by multer.
  app.use(express.json({ limit: '100kb' }));
  app.use(mongoSanitize);

  // Health check stays outside the rate limiter (Render pings it).
  // Cheap: no database query.
  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, db: mongoose.connection.readyState === 1 });
  });

  app.use('/api', generalLimiter);
  app.use(sitemapRouter);
  app.use('/api', sitemapRouter); // also reachable at /api/sitemap.xml
  app.use('/api/leads', leadLimiter, leadsRouter);
  app.post('/api/admin/login', authLimiter, originCheck, createLoginHandler());
  app.use('/api/admin', adminLimiter, originCheck, adminRouter);
  app.use('/api', publicRouter);

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

  // Generic error handler: never send stack traces or internals.
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid request body.' });
    if (err?.code === 11000) return res.status(409).json({ error: 'That name or link is already in use.' });
    if (err?.name === 'ValidationError' || err?.name === 'CastError') return res.status(400).json({ error: 'Invalid data.' });
    const status = Number(err?.status) >= 400 && Number(err?.status) < 600 ? Number(err.status) : 500;
    if (status >= 500) console.error('[error]', err?.name || 'Error', err?.message || '');
    res.status(status).json({ error: err?.expose && typeof err.expose === 'string' ? err.expose : status >= 500 ? 'Something went wrong. Please try again.' : 'Request failed.' });
  });

  return app;
}
