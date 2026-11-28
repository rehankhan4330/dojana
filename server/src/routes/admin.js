import { Router } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { Admin } from '../models/Admin.js';
import { Category } from '../models/Category.js';
import { Fabric } from '../models/Fabric.js';
import { Product } from '../models/Product.js';
import { Lead } from '../models/Lead.js';
import { getSettings } from '../models/Settings.js';
import { COOKIE_NAME, cookieOptions, requireAdmin, signSession } from '../lib/auth.js';
import { categorySchema, fabricSchema, loginSchema, parseOr400, productSchema, settingsSchema } from '../lib/schemas.js';
import { slugify } from '../lib/sanitize.js';
import { cloudinaryConfigured, destroyImage, sniffImageType, uploadImage } from '../lib/cloudinary.js';
import { adminLeadsRouter } from './adminLeads.js';

export const adminRouter = Router();

// Admin responses are private and never cached.
adminRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
});

/* ------------------------------ Auth ------------------------------ */

// Used when the email does not exist, so the response time is the same either way.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password-dummy', 12);
const LOGIN_FAILED = 'Email or password is incorrect.';

export function createLoginHandler() {
  return async (req, res, next) => {
    try {
      const data = parseOr400(loginSchema, req.body, res);
      if (!data) return;
      const admin = await Admin.findOne({ email: data.email }).select('+passwordHash').lean();
      const ok = await bcrypt.compare(data.password, admin?.passwordHash || DUMMY_HASH);
      if (!admin || !ok) return res.status(401).json({ error: LOGIN_FAILED });
      res.cookie(COOKIE_NAME, signSession(admin._id), cookieOptions());
      res.json({ ok: true, admin: { email: admin.email, name: admin.name } });
    } catch (err) {
      next(err);
    }
  };
}

adminRouter.post('/logout', (_req, res) => {
  const { maxAge: _m, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
  res.json({ ok: true });
});

// Everything below needs a valid session.
adminRouter.use(requireAdmin);

adminRouter.get('/me', (req, res) => res.json({ admin: req.admin }));

/* ------------------------------ Helpers ------------------------------ */

async function uniqueSlug(Model, wanted, name, excludeId) {
  const base = slugify(wanted || name) || 'item';
  let slug = base;
  for (let i = 2; i < 200; i++) {
    const exists = await Model.exists(excludeId ? { slug, _id: { $ne: excludeId } } : { slug });
    if (!exists) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

const isId = (s) => /^[a-f0-9]{24}$/i.test(String(s || ''));
const notFound = (res) => res.status(404).json({ error: 'Not found.' });
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ------------------------------ Categories ------------------------------ */

adminRouter.get(
  '/categories',
  wrap(async (_req, res) => {
    const cats = await Category.find().sort({ order: 1, name: 1 }).lean();
    const counts = await Product.aggregate([{ $group: { _id: '$category', n: { $sum: 1 } } }]);
    const map = new Map(counts.map((c) => [String(c._id), c.n]));
    res.json(cats.map((c) => ({ ...c, productCount: map.get(String(c._id)) || 0 })));
  })
);

adminRouter.post(
  '/categories',
  wrap(async (req, res) => {
    const data = parseOr400(categorySchema, req.body, res);
    if (!data) return;
    data.slug = await uniqueSlug(Category, data.slug, data.name);
    const cat = await Category.create(data);
    res.status(201).json(cat);
  })
);

adminRouter.put(
  '/categories/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return notFound(res);
    const data = parseOr400(categorySchema, req.body, res);
    if (!data) return;
    data.slug = await uniqueSlug(Category, data.slug, data.name, req.params.id);
    const cat = await Category.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!cat) return notFound(res);
    res.json(cat);
  })
);

adminRouter.delete(
  '/categories/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return notFound(res);
    const n = await Product.countDocuments({ category: req.params.id });
    if (n > 0) return res.status(409).json({ error: `This category still has ${n} product(s). Move or delete them first.` });
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return notFound(res);
    if (cat.image?.publicId) destroyImage(cat.image.publicId);
    res.json({ ok: true });
  })
);

/* ------------------------------ Fabrics ------------------------------ */

adminRouter.get(
  '/fabrics',
  wrap(async (_req, res) => {
    res.json(await Fabric.find().sort({ order: 1, name: 1 }).lean());
  })
);

adminRouter.post(
  '/fabrics',
  wrap(async (req, res) => {
    const data = parseOr400(fabricSchema, req.body, res);
    if (!data) return;
    res.status(201).json(await Fabric.create(data));
  })
);

adminRouter.put(
  '/fabrics/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return notFound(res);
    const data = parseOr400(fabricSchema, req.body, res);
    if (!data) return;
    const f = await Fabric.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!f) return notFound(res);
    res.json(f);
  })
);

adminRouter.delete(
  '/fabrics/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return notFound(res);
    const f = await Fabric.findByIdAndDelete(req.params.id);
    if (!f) return notFound(res);
    await Product.updateMany({ fabricIds: f._id }, { $pull: { fabricIds: f._id } });
    await Product.updateMany({ 'model3d.defaultFabricId': f._id }, { $set: { 'model3d.defaultFabricId': null } });
    res.json({ ok: true });
  })
);

/* ------------------------------ Products ------------------------------ */

adminRouter.get(
  '/products',
  wrap(async (_req, res) => {
    const items = await Product.find()
      .sort({ order: 1, createdAt: -1 })
      .select('name slug category images basePrice featured published isSample order model3d updatedAt')
      .populate('category', 'name')
      .populate('model3d.defaultFabricId', 'name hex material')
      .lean();
    res.json(items);
  })
);

adminRouter.get(
  '/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return notFound(res);
    const p = await Product.findById(req.params.id).lean();
    if (!p) return notFound(res);
    res.json(p);
  })
);

adminRouter.post(
  '/products',
  wrap(async (req, res) => {
    const data = parseOr400(productSchema, req.body, res);
    if (!data) return;
    data.slug = await uniqueSlug(Product, data.slug, data.name);
    res.status(201).json(await Product.create(data));
  })
);

adminRouter.put(
  '/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return notFound(res);
    const data = parseOr400(productSchema, req.body, res);
    if (!data) return;
    const before = await Product.findById(req.params.id).select('images').lean();
    if (!before) return notFound(res);
    data.slug = await uniqueSlug(Product, data.slug, data.name, req.params.id);
    const p = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    // Remove images that were taken off the product.
    const kept = new Set(data.images.map((i) => i.publicId).filter(Boolean));
    for (const img of before.images || []) if (img.publicId && !kept.has(img.publicId)) destroyImage(img.publicId);
    res.json(p);
  })
);

adminRouter.delete(
  '/products/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return notFound(res);
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return notFound(res);
    for (const img of p.images || []) if (img.publicId) destroyImage(img.publicId);
    res.json({ ok: true });
  })
);

/* ------------------------------ Settings ------------------------------ */

adminRouter.get(
  '/settings',
  wrap(async (_req, res) => {
    const s = await getSettings();
    res.json(s.toObject());
  })
);

adminRouter.put(
  '/settings',
  wrap(async (req, res) => {
    const data = parseOr400(settingsSchema, req.body, res);
    if (!data) return;
    const s = await getSettings();
    s.set(data);
    s.markModified('pricing.seatBase');
    await s.save();
    res.json(s.toObject());
  })
);

/* ------------------------------ Upload ------------------------------ */

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
});

adminRouter.post('/upload', (req, res, next) => {
  if (!cloudinaryConfigured()) {
    return res.status(503).json({ error: 'Image uploads are not set up yet. Add the CLOUDINARY_* values on the server.' });
  }
  upload.single('file')(req, res, async (err) => {
    try {
      if (err) {
        const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Image is larger than 8 MB.' : 'Upload failed.';
        return res.status(400).json({ error: msg });
      }
      if (!req.file) return res.status(400).json({ error: 'Please choose an image.' });
      const type = sniffImageType(req.file.buffer);
      if (!type) return res.status(400).json({ error: 'Only JPG, PNG or WebP images are allowed.' });
      const folder = req.query.folder === 'categories' ? 'categories' : 'products';
      const out = await uploadImage(req.file.buffer, type, folder);
      res.status(201).json(out);
    } catch (e) {
      next(e);
    }
  });
});

adminRouter.delete(
  '/upload',
  wrap(async (req, res) => {
    const publicId = String(req.body?.publicId || '').slice(0, 300);
    if (!publicId) return res.status(400).json({ error: 'publicId is required.' });
    const ok = await destroyImage(publicId);
    res.json({ ok });
  })
);

/* ------------------------------ Stats ------------------------------ */

adminRouter.get(
  '/stats',
  wrap(async (_req, res) => {
    const now = new Date();
    const day = 24 * 60 * 60 * 1000;
    const since30 = new Date(now - 30 * day);
    const since7 = new Date(now - 7 * day);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [byStatus, last30, week, month, total, recent, top, byType] = await Promise.all([
      Lead.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
      Lead.countDocuments({ createdAt: { $gte: since30 } }),
      Lead.countDocuments({ createdAt: { $gte: since7 } }),
      Lead.countDocuments({ createdAt: { $gte: monthStart } }),
      Lead.countDocuments(),
      Lead.find().sort({ createdAt: -1 }).limit(8).select('name phone type productName status createdAt channel').lean(),
      Lead.aggregate([
        { $match: { productName: { $ne: '' } } },
        { $group: { _id: '$productName', n: { $sum: 1 } } },
        { $sort: { n: -1 } },
        { $limit: 6 },
      ]),
      Lead.aggregate([{ $match: { createdAt: { $gte: since30 } } }, { $group: { _id: '$type', n: { $sum: 1 } } }]),
    ]);

    res.json({
      total,
      last30,
      week,
      month,
      byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.n])),
      byType30: Object.fromEntries(byType.map((s) => [s._id, s.n])),
      recent,
      topProducts: top.map((t) => ({ name: t._id, count: t.n })),
    });
  })
);

/* ------------------------------ Leads ------------------------------ */

adminRouter.use('/leads', adminLeadsRouter);
