import { Router } from 'express';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { getSettings } from '../models/Settings.js';
import { config } from '../config.js';
import { escapeHtml } from '../lib/sanitize.js';

export const sitemapRouter = Router();

const STATIC_PAGES = [
  ['/', '1.0'],
  ['/build', '0.9'],
  ['/collections', '0.9'],
  ['/visit', '0.7'],
  ['/contact', '0.6'],
  ['/privacy', '0.2'],
  ['/terms', '0.2'],
];

sitemapRouter.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const settings = await getSettings();
    const base = (settings.siteUrl || config.clientOrigins[0] || '').replace(/\/$/, '');
    const [cats, products] = await Promise.all([
      Category.find({ published: true }).select('slug updatedAt').lean(),
      Product.find({ published: true }).select('slug updatedAt').lean(),
    ]);
    const url = (path, lastmod, priority) =>
      `  <url><loc>${escapeHtml(base + path)}</loc>${lastmod ? `<lastmod>${new Date(lastmod).toISOString().slice(0, 10)}</lastmod>` : ''}<priority>${priority}</priority></url>`;
    const lines = [
      ...STATIC_PAGES.map(([p, pr]) => url(p, null, pr)),
      ...cats.map((c) => url(`/collections/${c.slug}`, c.updatedAt, '0.8')),
      ...products.map((p) => url(`/products/${p.slug}`, p.updatedAt, '0.7')),
    ];
    res.set('Content-Type', 'application/xml; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>\n`);
  } catch (err) {
    next(err);
  }
});
