import { Router } from 'express';
import { Category } from '../models/Category.js';
import { Fabric } from '../models/Fabric.js';
import { Product } from '../models/Product.js';
import { getSettings, toPublicSettings } from '../models/Settings.js';
import { productQuerySchema, parseOr400 } from '../lib/schemas.js';
import { escapeRegex } from '../lib/sanitize.js';

export const publicRouter = Router();

// Public product shape (no internal flags).
const PRODUCT_LIST_FIELDS =
  'name slug category shortDescription images basePrice priceNote sizeLabel widthCm depthCm heightCm seats model3d featured createdAt';

function cacheShort(res) {
  // ETag revalidation so admin edits show straight away, while repeat visits stay cheap.
  res.set('Cache-Control', 'no-cache');
}

publicRouter.get('/settings/public', async (_req, res, next) => {
  try {
    const s = await getSettings();
    cacheShort(res);
    res.json(toPublicSettings(s));
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/categories', async (_req, res, next) => {
  try {
    const cats = await Category.find({ published: true })
      .sort({ order: 1, name: 1 })
      .select('name slug description order accent sampleModel3d image')
      .lean();
    cacheShort(res);
    res.json(cats);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/fabrics', async (_req, res, next) => {
  try {
    const fabrics = await Fabric.find({ active: true }).sort({ order: 1, name: 1 }).select('name hex material priceFactor order').lean();
    cacheShort(res);
    res.json(fabrics);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/products', async (req, res, next) => {
  try {
    const q = parseOr400(productQuerySchema, req.query, res);
    if (!q) return;
    const filter = { published: true };

    if (q.category) {
      const cat = await Category.findOne({ slug: q.category.toLowerCase(), published: true }).select('_id').lean();
      if (!cat) return res.json({ items: [], total: 0, page: q.page, pages: 0 });
      filter.category = cat._id;
    }
    if (q.q) filter.name = { $regex: escapeRegex(q.q), $options: 'i' };
    if (q.seats) filter.$or = [{ seats: q.seats }, { seats: null, 'model3d.seats': q.seats }];
    if (q.featured === 'true' || q.featured === '1') filter.featured = true;
    if (q.exclude) filter.slug = { $ne: q.exclude.toLowerCase() };
    if (q.material) {
      const ids = await Fabric.find({ material: q.material, active: true }).distinct('_id');
      filter.fabricIds = { $in: ids };
    }
    if (q.minPrice !== undefined || q.maxPrice !== undefined) {
      filter.basePrice = { $ne: null };
      if (q.minPrice !== undefined) filter.basePrice.$gte = q.minPrice;
      if (q.maxPrice !== undefined) filter.basePrice.$lte = q.maxPrice;
    }

    const sort =
      q.sort === 'newest'
        ? { createdAt: -1 }
        : q.sort === 'price_asc'
          ? { basePrice: 1, order: 1 }
          : q.sort === 'price_desc'
            ? { basePrice: -1, order: 1 }
            : { featured: -1, order: 1, createdAt: -1 };

    if (q.sort === 'price_asc' || q.sort === 'price_desc') {
      // Products without a price always go last.
      filter.basePrice = { ...(filter.basePrice || {}), $ne: null };
    }

    const [items, total] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip((q.page - 1) * q.limit)
        .limit(q.limit)
        .select(PRODUCT_LIST_FIELDS)
        .populate('category', 'name slug')
        .populate('model3d.defaultFabricId', 'name hex material')
        .lean(),
      Product.countDocuments(filter),
    ]);
    cacheShort(res);
    res.json({ items, total, page: q.page, pages: Math.ceil(total / q.limit) });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/products/:slug', async (req, res, next) => {
  try {
    const slug = String(req.params.slug || '').toLowerCase().slice(0, 80);
    const p = await Product.findOne({ slug, published: true })
      .select(`${PRODUCT_LIST_FIELDS} description specs fabricIds`)
      .populate('category', 'name slug published')
      .populate({ path: 'fabricIds', match: { active: true }, select: 'name hex material priceFactor order' })
      .populate('model3d.defaultFabricId', 'name hex material priceFactor')
      .lean();
    if (!p) return res.status(404).json({ error: 'Product not found.' });
    if (p.category && p.category.published === false) p.category = null;
    p.fabrics = (p.fabricIds || []).filter(Boolean).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    delete p.fabricIds;
    cacheShort(res);
    res.json(p);
  } catch (err) {
    next(err);
  }
});
