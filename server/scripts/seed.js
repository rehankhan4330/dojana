/**
 * Idempotent seed: placeholder categories, fabrics, clearly-marked SAMPLE products,
 * non-client-fact settings with sample pricing, and the first admin (from env).
 *
 * Re-runnable. Upserts by slug (categories, products) and by name (fabrics):
 *  - missing docs are created;
 *  - docs still marked isSample are UPDATED to the latest sample content
 *    (this also repairs products made by older versions of this seed);
 *  - docs the owner has taken over (isSample = false) are never touched.
 *
 * Contact facts (phone, WhatsApp, email, Instagram, showrooms, addresses, maps links,
 * warranty, GSTIN, siteUrl) are NEVER written here: they stay empty until the owner adds them.
 *
 * Run: npm run seed   (inside server/)
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from '../src/config.js';
import { Admin } from '../src/models/Admin.js';
import { Category } from '../src/models/Category.js';
import { Fabric } from '../src/models/Fabric.js';
import { Product } from '../src/models/Product.js';
import { getSettings } from '../src/models/Settings.js';

if (!config.mongoUri) {
  console.error('[seed] MONGODB_URI is missing. Add it to server/.env first.');
  process.exit(1);
}

const CATEGORIES = [
  // TODO(client): final category list
  { name: 'Sofas', slug: 'sofas', accent: 'butter', order: 1, description: 'Straight sofas in any size, fabric and finish.', sampleModel3d: { kind: 'sofa', seats: 3, shape: 'straight', arms: 'round', legs: 'wood', fabricHex: '#3A55D6', material: 'velvet', pillow: '#F5DB84' } },
  { name: 'L-shapes', slug: 'l-shapes', accent: 'sky', order: 2, description: 'Corner and chaise sofas sized to your wall.', sampleModel3d: { kind: 'lshape', seats: 3, shape: 'lshape', arms: 'track', legs: 'black', fabricHex: '#EDE6D8', material: 'boucle', pillow: '#3A55D6' } },
  { name: 'Recliners', slug: 'recliners', accent: 'navy', order: 3, description: 'Recliner seating made to your size.', sampleModel3d: { kind: 'recliner', seats: 2, shape: 'straight', arms: 'round', legs: 'black', fabricHex: '#A0673A', material: 'leather', pillow: '#EDE6D8' } },
  { name: 'Beds & Headboards', slug: 'beds-and-headboards', accent: 'cream', order: 4, description: 'Upholstered beds and wall headboards.', sampleModel3d: { kind: 'bed', seats: 2, shape: 'straight', arms: 'round', legs: 'wood', fabricHex: '#1A2150', material: 'velvet', pillow: '#F5DB84' } },
  { name: 'Chairs', slug: 'chairs', accent: 'cobalt', order: 5, description: 'Accent, lounge and dining chairs.', sampleModel3d: { kind: 'chair', seats: 1, shape: 'straight', arms: 'round', legs: 'brass', fabricHex: '#F5DB84', material: 'velvet', pillow: '#1A2150' } },
  { name: 'Custom', slug: 'custom', accent: 'paper', order: 6, description: 'Tell us your size, shape and fabric. We build it.', sampleModel3d: { kind: 'ushape', seats: 3, shape: 'ushape', arms: 'track', legs: 'wood', fabricHex: '#B8AD97', material: 'linen', pillow: '#1A2150' } },
];

const FABRICS = [
  { name: 'Cream bouclé', hex: '#EDE6D8', material: 'boucle', priceFactor: 1.12, order: 1 },
  { name: 'Butter velvet', hex: '#F5DB84', material: 'velvet', priceFactor: 1.1, order: 2 },
  { name: 'Cobalt velvet', hex: '#3A55D6', material: 'velvet', priceFactor: 1.1, order: 3 },
  { name: 'Navy velvet', hex: '#1A2150', material: 'velvet', priceFactor: 1.1, order: 4 },
  { name: 'Slate chenille', hex: '#5E6478', material: 'chenille', priceFactor: 1.05, order: 5 },
  { name: 'Stone linen', hex: '#B8AD97', material: 'linen', priceFactor: 1, order: 6 },
  { name: 'Tan leather', hex: '#A0673A', material: 'leather', priceFactor: 1.45, order: 7 },
  { name: 'Charcoal leather', hex: '#34363F', material: 'leather', priceFactor: 1.45, order: 8 },
];

// SAMPLE values only. The owner sets real prices in Admin > Settings > Pricing table.
const SAMPLE_PRICING = {
  seatBase: { 1: 18000, 2: 32000, 3: 42000, 4: 52000 },
  lShapeAdd: 18000,
  uShapeAdd: 32000,
  armAdd: { round: 2000, track: 0 },
  legAdd: { wood: 0, black: 1000, brass: 3500 },
  rangeLowPct: 0.95,
  rangeHighPct: 1.1,
  roundTo: 500,
};

// Non-client-fact settings: filled only while still empty.
const SAMPLE_SETTINGS = {
  brandName: 'Dojana Studio',
  tagline: 'Sofas made to measure in Bengaluru.',
  deliveryLine: 'Delivery across Bengaluru. Charge quoted for your area.',
  leadTimeLine: 'Usually ready in about 10–15 days.',
};

const VELVETS = ['Butter velvet', 'Cobalt velvet', 'Navy velvet'];
const SOFT = ['Cream bouclé', 'Stone linen', 'Slate chenille'];
const LEATHERS = ['Tan leather', 'Charcoal leather'];

/**
 * SAMPLE products. m = model3d (kind, seats, shape, arms, legs, legStyle, pillow, headrest).
 * For chairs: arms "round" = accent chair, "track" = dining chair.
 * For beds / headboards: arms "round" = channel tufting, "track" = button tufting.
 */
const SAMPLE_PRODUCTS = [
  // Sofas (4)
  {
    name: 'Marlow 3-Seater', slug: 'marlow-3-seater', cat: 'sofas', price: 46000, seats: 3, featured: true,
    fabric: 'Butter velvet', fabrics: [...VELVETS, 'Cream bouclé'],
    m: { kind: 'sofa', seats: 3, shape: 'straight', arms: 'round', legs: 'wood', legStyle: 'taper', pillow: '#3A55D6' },
    short: 'Three-seat sofa with rounded arms and tapered wood legs.',
    long: 'A relaxed three-seater with soft rounded arms, deep seat cushions and slim tapered legs. Shown in butter velvet with cobalt scatter cushions.\n\nThe length, seat depth, arm style, legs and fabric can all be changed to suit your room.',
    w: 234, d: 92, h: 84, seatH: 44, seatD: 58,
  },
  {
    name: 'Ridge 2-Seater', slug: 'ridge-2-seater', cat: 'sofas', price: 34000, seats: 2, featured: false,
    fabric: 'Cobalt velvet', fabrics: [...VELVETS],
    m: { kind: 'sofa', seats: 2, shape: 'straight', arms: 'track', legs: 'brass', legStyle: 'taper', pillow: '#EDE6D8' },
    short: 'Compact two-seater with track arms and brass legs.',
    long: 'A neat two-seater for smaller living rooms and studies: slim track arms, a tailored back and brass-finish legs.\n\nAvailable longer, deeper or with different legs on request.',
    w: 166, d: 88, h: 80, seatH: 45, seatD: 55,
  },
  {
    name: 'Nook 4-Seater', slug: 'nook-4-seater', cat: 'sofas', price: 56000, seats: 4, featured: false,
    fabric: 'Slate chenille', fabrics: [...SOFT, 'Navy velvet'],
    m: { kind: 'sofa', seats: 4, shape: 'straight', arms: 'round', legs: 'wood', legStyle: 'taper', pillow: '#F5DB84' },
    short: 'Long four-seater with deep cushions.',
    long: 'A long, family-sized sofa with four deep seats and rounded arms. Shown in slate chenille with butter cushions.\n\nSize, fabric and leg finish can be changed for you.',
    w: 302, d: 95, h: 84, seatH: 44, seatD: 60,
  },
  {
    name: 'Sable Leather 3-Seater', slug: 'sable-leather-3-seater', cat: 'sofas', price: 68000, seats: 3, featured: false,
    fabric: 'Tan leather', fabrics: [...LEATHERS],
    m: { kind: 'sofa', seats: 3, shape: 'straight', arms: 'track', legs: 'black', legStyle: 'block', pillow: '#EDE6D8' },
    short: 'Tailored three-seater in tan leather with block legs.',
    long: 'A clean-lined three-seater with track arms and low block legs, shown in tan leather.\n\nAlso possible in fabric, and in any length.',
    w: 220, d: 90, h: 80, seatH: 45, seatD: 56,
  },

  // L-shapes / U-shapes (3)
  {
    name: 'Harbour Corner L-Shape', slug: 'harbour-corner-l-shape', cat: 'l-shapes', price: 64000, seats: 4, featured: true,
    fabric: 'Cream bouclé', fabrics: [...SOFT],
    m: { kind: 'lshape', seats: 3, shape: 'lshape', arms: 'track', legs: 'black', legStyle: 'block', pillow: '#3A55D6' },
    short: 'Corner sofa with a chaise, slim track arms and block legs.',
    long: 'A corner sofa with a long chaise for stretching out, slim track arms and low block legs. Shown in cream bouclé.\n\nThe chaise can go on either side, and both lengths can be sized to your wall.',
    w: 304, d: 165, h: 82, seatH: 44, seatD: 58,
  },
  {
    name: 'Corner Chaise L-Shape', slug: 'corner-chaise-l-shape', cat: 'l-shapes', price: 72000, seats: 5, featured: false,
    fabric: 'Charcoal leather', fabrics: [...LEATHERS],
    m: { kind: 'lshape', seats: 4, shape: 'lshape', arms: 'track', legs: 'black', legStyle: 'block', pillow: '#B9C9F4' },
    short: 'Leather L-shape with a long chaise.',
    long: 'A large leather L-shape with four seats and a chaise. Shown in charcoal leather with pale blue cushions.\n\nSizes, side of the chaise and finish can be changed.',
    w: 372, d: 170, h: 80, seatH: 45, seatD: 58,
  },
  {
    name: 'Grand U-Shape', slug: 'grand-u-shape', cat: 'custom', price: 98000, seats: 6, featured: true,
    fabric: 'Stone linen', fabrics: [...SOFT],
    m: { kind: 'ushape', seats: 3, shape: 'ushape', arms: 'track', legs: 'wood', legStyle: 'block', pillow: '#1A2150' },
    short: 'U-shaped family sofa, sized to your room.',
    long: 'A U-shaped sofa with a chaise at each end, made for big families and movie nights. Shown in stone linen with navy cushions.\n\nEvery length is built to your room.',
    w: 442, d: 180, h: 82, seatH: 44, seatD: 60,
  },

  // Recliners (2)
  {
    name: 'Lounge Recliner Duo', slug: 'lounge-recliner-duo', cat: 'recliners', price: 72000, seats: 2, featured: true,
    fabric: 'Tan leather', fabrics: [...LEATHERS, 'Slate chenille'],
    m: { kind: 'recliner', seats: 2, shape: 'straight', arms: 'round', legs: 'black', legStyle: 'block', pillow: '#EDE6D8', headrest: true },
    short: 'Two-seat recliner with padded headrests.',
    long: 'A two-seat recliner with a three-tier padded back, pillow-top headrests and wide padded arms. Shown in tan leather.\n\nSeat count, size and finish can be changed.',
    w: 170, d: 98, h: 100, seatH: 48, seatD: 55,
  },
  {
    name: 'Solo Recliner', slug: 'solo-recliner', cat: 'recliners', price: 38000, seats: 1, featured: false,
    fabric: 'Navy velvet', fabrics: ['Navy velvet', 'Slate chenille', ...LEATHERS],
    m: { kind: 'recliner', seats: 1, shape: 'straight', arms: 'round', legs: 'black', legStyle: 'block', pillow: '#EDE6D8', headrest: true },
    short: 'Single recliner with a pillow-top back.',
    long: 'A single recliner for a reading corner or bedroom, with a padded pillow-top back and soft arms. Shown in navy velvet.\n\nAlso possible in leather or other fabrics.',
    w: 92, d: 98, h: 102, seatH: 48, seatD: 54,
  },

  // Beds (2)
  {
    name: 'Haven Headboard Bed', slug: 'haven-headboard-bed', cat: 'beds-and-headboards', price: 58000, seats: null, featured: true,
    fabric: 'Navy velvet', fabrics: ['Navy velvet', 'Slate chenille', 'Cream bouclé'],
    m: { kind: 'bed', seats: 2, shape: 'straight', arms: 'round', legs: 'wood', legStyle: 'taper', pillow: '#F5DB84' },
    short: 'Upholstered bed with a tall channel-tufted headboard.',
    long: 'A queen-size upholstered bed with a tall, channel-tufted headboard and a padded base. Shown in navy velvet.\n\nMattress size, headboard height and fabric can be changed.',
    w: 168, d: 214, h: 120, sizeLabel: 'Queen (for a 152 × 198 cm mattress)',
  },
  {
    name: 'Linden Buttoned Bed', slug: 'linden-buttoned-bed', cat: 'beds-and-headboards', price: 52000, seats: null, featured: false,
    fabric: 'Slate chenille', fabrics: ['Slate chenille', 'Stone linen', 'Cobalt velvet'],
    m: { kind: 'bed', seats: 2, shape: 'straight', arms: 'track', legs: 'black', legStyle: 'block', pillow: '#3A55D6' },
    short: 'Squared upholstered bed with a buttoned headboard.',
    long: 'A tailored upholstered bed with a squared, button-tufted headboard and low block legs. Shown in slate chenille.\n\nAvailable in other bed sizes and fabrics.',
    w: 168, d: 212, h: 110, sizeLabel: 'Queen (for a 152 × 198 cm mattress)',
  },

  // Headboard (1)
  {
    name: 'Wren Wall Headboard', slug: 'wren-wall-headboard', cat: 'beds-and-headboards', price: 22000, seats: null, featured: false,
    fabric: 'Cobalt velvet', fabrics: [...VELVETS, 'Cream bouclé'],
    m: { kind: 'headboard', seats: 2, shape: 'straight', arms: 'track', legs: 'brass', legStyle: 'taper', pillow: '#F5DB84' },
    short: 'Wall-mounted buttoned headboard panel with side wings.',
    long: 'A wall-mounted headboard panel with diamond button tufting, slim side wings and a trim ledge. Fits in front of an existing bed.\n\nWidth, height and fabric are made to your wall.',
    w: 190, d: 8, h: 110, sizeLabel: 'W 190 × H 110 cm (panel)',
  },

  // Chairs (2)
  {
    name: 'Arc Accent Chair', slug: 'arc-accent-chair', cat: 'chairs', price: 19500, seats: 1, featured: true,
    fabric: 'Butter velvet', fabrics: [...VELVETS, 'Cream bouclé'],
    m: { kind: 'chair', seats: 1, shape: 'straight', arms: 'round', legs: 'brass', legStyle: 'taper', pillow: '#3A55D6' },
    short: 'Tub accent chair with a channel-tufted back.',
    long: 'A rounded tub chair with a channel-tufted back, barrel arms and brass-finish legs. Shown in butter velvet with a cobalt lumbar cushion.\n\nFabric and leg finish can be changed.',
    w: 82, d: 78, h: 80, seatH: 44, seatD: 50,
  },
  {
    name: 'Cove Dining Chair', slug: 'cove-dining-chair', cat: 'chairs', price: 9500, seats: 1, featured: false,
    fabric: 'Cobalt velvet', fabrics: [...VELVETS, 'Stone linen'],
    m: { kind: 'chair', seats: 1, shape: 'straight', arms: 'track', legs: 'wood', legStyle: 'taper', pillow: '#EDE6D8' },
    short: 'Upholstered dining chair with a buttoned back.',
    long: 'An upholstered dining chair with a tall buttoned back and tapered wood legs. Shown in cobalt velvet.\n\nMade in sets, in any fabric.',
    w: 50, d: 58, h: 96, seatH: 47, seatD: 46,
  },
];

const ARM_TEXT = { round: 'Rounded', track: 'Slim track' };
const LEG_TEXT = { wood: 'Wood', black: 'Black', brass: 'Brass finish' };

function specsFor(p) {
  const rows = [];
  if (p.w) rows.push({ label: 'Size', value: `W ${p.w} × D ${p.d} × H ${p.h} cm` });
  if (p.seatH) rows.push({ label: 'Seat height', value: `${p.seatH} cm` });
  if (p.seatD) rows.push({ label: 'Seat depth', value: `${p.seatD} cm` });
  const k = p.m.kind;
  if (k === 'chair') rows.push({ label: 'Style', value: p.m.arms === 'round' ? 'Accent / lounge chair' : 'Dining chair' });
  else if (k === 'bed' || k === 'headboard') rows.push({ label: 'Headboard', value: p.m.arms === 'round' ? 'Channel tufted' : 'Button tufted' });
  else rows.push({ label: 'Arms', value: ARM_TEXT[p.m.arms] });
  if (k !== 'headboard') rows.push({ label: 'Legs', value: `${LEG_TEXT[p.m.legs]}, ${p.m.legStyle === 'block' ? 'block' : 'tapered'}` });
  rows.push({ label: 'Fabric options', value: p.fabrics.join(', ') });
  rows.push({ label: 'Customisable', value: 'Size, fabric or leather, legs, finish' });
  return rows;
}

async function run() {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  console.log('[seed] connected');
  const n = { catNew: 0, catUpd: 0, fabNew: 0, prodNew: 0, prodUpd: 0, kept: 0 };

  // Categories (upsert by slug).
  const catBySlug = {};
  for (const c of CATEGORIES) {
    let doc = await Category.findOne({ slug: c.slug });
    if (!doc) {
      doc = await Category.create({ ...c, isSample: true, published: true });
      n.catNew++;
    } else if (doc.isSample) {
      doc.set({ name: c.name, accent: c.accent, order: c.order, description: c.description, sampleModel3d: c.sampleModel3d });
      await doc.save();
      n.catUpd++;
    } else n.kept++; // owner-edited: left alone (the Kind can be set in Admin > Categories)
    catBySlug[c.slug] = doc;
  }

  // Fabrics (upsert by name; never overwrite owner edits).
  const fabByName = {};
  for (const f of FABRICS) {
    let doc = await Fabric.findOne({ name: f.name });
    if (!doc) {
      doc = await Fabric.create({ ...f, active: true });
      n.fabNew++;
    }
    fabByName[f.name] = doc;
  }

  // Sample products (upsert by slug; sample docs are refreshed, owner docs are kept).
  let order = 1;
  for (const p of SAMPLE_PRODUCTS) {
    const data = {
      name: p.name,
      slug: p.slug,
      category: catBySlug[p.cat]?._id || null,
      shortDescription: p.short,
      description: p.long,
      basePrice: p.price,
      priceNote: p.price ? 'Sample price, in the fabric shown' : '',
      sizeLabel: p.sizeLabel || (p.w ? `${p.w} × ${p.d} cm` : ''),
      widthCm: p.w ?? null,
      depthCm: p.d ?? null,
      heightCm: p.h ?? null,
      seats: p.seats,
      specs: specsFor(p),
      fabricIds: p.fabrics.map((x) => fabByName[x]?._id).filter(Boolean),
      model3d: { headrest: false, ...p.m, defaultFabricId: fabByName[p.fabric]?._id || null },
      featured: p.featured,
      published: true,
      order: order++,
      isSample: true,
    };
    const doc = await Product.findOne({ slug: p.slug });
    if (!doc) {
      await Product.create({ ...data, images: [] });
      n.prodNew++;
    } else if (doc.isSample) {
      doc.set(data); // images are left as they are
      await doc.save();
      n.prodUpd++;
    } else n.kept++; // owner-edited: left alone
  }

  // Any other old sample product left from earlier seeds: make sure it has a kind.
  const known = SAMPLE_PRODUCTS.map((p) => p.slug);
  const strays = await Product.find({ isSample: true, slug: { $nin: known } });
  for (const d of strays) {
    const shape = d.model3d?.shape;
    d.set('model3d.kind', shape === 'lshape' ? 'lshape' : shape === 'ushape' ? 'ushape' : d.model3d?.kind || 'sofa');
    await d.save();
  }

  console.log(
    `[seed] categories: ${n.catNew} new, ${n.catUpd} refreshed · fabrics: ${n.fabNew} new · products: ${n.prodNew} new, ${n.prodUpd} refreshed · owner docs kept: ${n.kept} · other sample products checked: ${strays.length}`
  );

  // Settings: only non-client-fact fields, only while empty. Contact facts are never touched.
  const s = await getSettings();
  let changed = false;
  for (const [key, val] of Object.entries(SAMPLE_SETTINGS)) {
    if (!String(s[key] || '').trim()) {
      s.set(key, val);
      changed = true;
    }
  }
  const sb = s.pricing?.seatBase || {};
  const hasPrices = [1, 2, 3, 4].some((k) => Number(sb[k] ?? sb[String(k)]) > 0);
  if (!hasPrices) {
    s.set('pricing', SAMPLE_PRICING);
    s.markModified('pricing.seatBase');
    changed = true;
    console.log('[seed] settings: sample pricing added (replace in Admin > Settings)');
  }
  if (changed) await s.save();

  // First admin from env (never hardcoded).
  const email = String(process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.SEED_ADMIN_PASSWORD || '');
  if (!email || !password) {
    console.log('[seed] SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set: admin account skipped.');
  } else if (password.length < 10) {
    console.log('[seed] SEED_ADMIN_PASSWORD must be at least 10 characters: admin account skipped.');
  } else if (await Admin.exists({ email })) {
    console.log('[seed] admin already exists (password not changed).');
  } else {
    await Admin.create({ email, passwordHash: await bcrypt.hash(password, 12), name: 'Owner' });
    console.log('[seed] admin account created.');
  }

  await mongoose.disconnect();
  console.log('[seed] done');
}

run().catch(async (err) => {
  console.error('[seed] failed:', err?.name || 'Error', err?.message ? err.message.replace(/mongodb(\+srv)?:\/\/\S+/gi, '<uri>') : '');
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
