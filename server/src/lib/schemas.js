import { z } from 'zod';
import { normalizeIndianMobile } from './phone.js';

const SHAPES = ['straight', 'lshape', 'ushape'];
const KINDS = ['sofa', 'lshape', 'ushape', 'recliner', 'chair', 'bed', 'headboard'];
const ARMS = ['round', 'track'];
const LEGS = ['wood', 'black', 'brass'];
const LEG_STYLES = ['taper', 'block'];
const MATERIALS = ['velvet', 'linen', 'chenille', 'boucle', 'leather'];
const ACCENTS = ['butter', 'paper', 'cobalt', 'sky', 'navy', 'cream'];

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id');
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #3A55D6');
const short = (max) => z.string().trim().max(max);
const opt = (max) => short(max).optional().default('');
const url = z.union([z.literal(''), z.string().trim().max(500).regex(/^https?:\/\/\S+$/i, 'Must start with http:// or https://')]);

/* ------------------------------ Leads ------------------------------ */

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(80, 'Name is too long'),
  phone: z
    .string()
    .trim()
    .max(20)
    .transform((v, ctx) => {
      const n = normalizeIndianMobile(v);
      if (!n) {
        ctx.addIssue({ code: 'custom', message: 'Please enter a valid 10-digit mobile number' });
        return z.NEVER;
      }
      return n;
    }),
  email: z.union([z.literal(''), z.string().trim().toLowerCase().max(120).pipe(z.email('Please enter a valid email'))]).optional().default(''),
  message: opt(1000),
  type: z.enum(['general', 'product', 'custom']).optional().default('general'),
  channel: z.enum(['callback', 'whatsapp', 'form']).optional().default('form'),
  productId: objectId.optional(),
  productName: opt(140),
  customConfig: z
    .object({
      seats: z.number().int().min(1).max(4).optional(),
      shape: z.enum(SHAPES).optional(),
      arms: z.enum(ARMS).optional(),
      legs: z.enum(LEGS).optional(),
      fabricName: short(60).optional(),
      fabricHex: hex.optional(),
      material: z.enum(MATERIALS).optional(),
      widthCm: z.number().min(40).max(1200).optional(),
      estimateMin: z.number().min(0).max(100000000).optional(),
      estimateMax: z.number().min(0).max(100000000).optional(),
      roomNote: short(500).optional(),
    })
    .optional(),
  sourcePage: opt(300),
  utm: z
    .object({
      source: opt(200),
      medium: opt(200),
      campaign: opt(200),
      term: opt(200),
      content: opt(200),
    })
    .optional(),
  fbclid: opt(300),
  gclid: opt(300),
  referrer: opt(500),
  landingPage: opt(500),
  // Honeypot: real people never see or fill this.
  website: z.string().max(500).optional().default(''),
});

/* ------------------------------ Public queries ------------------------------ */

export const productQuerySchema = z.object({
  category: short(80).optional(),
  q: short(80).optional(),
  seats: z.coerce.number().int().min(1).max(4).optional(),
  material: z.enum(MATERIALS).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  featured: z.enum(['true', 'false', '1', '0']).optional(),
  exclude: short(80).optional(),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
  sort: z.enum(['order', 'newest', 'price_asc', 'price_desc']).optional().default('order'),
});

/* ------------------------------ Admin ------------------------------ */

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(120).pipe(z.email()),
  password: z.string().min(1).max(200),
});

const model3dSchema = z.object({
  kind: z.enum(KINDS).default('sofa'),
  seats: z.number().int().min(1).max(4).default(3),
  shape: z.enum(SHAPES).default('straight'),
  arms: z.enum(ARMS).default('round'),
  legs: z.enum(LEGS).default('wood'),
  legStyle: z.enum(LEG_STYLES).default('taper'),
  defaultFabricId: z.union([objectId, z.null()]).optional().default(null),
  pillow: hex.default('#EDE6D8'),
  headrest: z.boolean().default(false),
});

const imageSchema = z.object({
  url: z.string().trim().max(600).regex(/^https:\/\/\S+$/i, 'Image URL must be https'),
  publicId: opt(300),
  alt: opt(200),
});

const nullableNumber = (max) => z.union([z.number().min(0).max(max), z.null()]).optional().default(null);

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: opt(80),
  category: z.union([objectId, z.null(), z.literal('')]).optional().transform((v) => v || null),
  shortDescription: opt(300),
  description: opt(5000),
  images: z.array(imageSchema).max(20).default([]),
  basePrice: nullableNumber(100000000),
  priceNote: opt(120),
  sizeLabel: opt(80),
  widthCm: nullableNumber(2000),
  depthCm: nullableNumber(2000),
  heightCm: nullableNumber(500),
  seats: z.union([z.number().int().min(1).max(12), z.null()]).optional().default(null),
  specs: z.array(z.object({ label: z.string().trim().min(1).max(60), value: z.string().trim().min(1).max(200) })).max(30).default([]),
  fabricIds: z.array(objectId).max(60).default([]),
  model3d: model3dSchema.prefault({}),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int().min(-100000).max(100000).default(0),
  isSample: z.boolean().default(false),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: opt(80),
  description: opt(1000),
  order: z.number().int().min(-100000).max(100000).default(0),
  published: z.boolean().default(true),
  accent: z.enum(ACCENTS).default('paper'),
  sampleModel3d: z
    .object({
      kind: z.enum(KINDS).default('sofa'),
      seats: z.number().int().min(1).max(4).default(3),
      shape: z.enum(SHAPES).default('straight'),
      arms: z.enum(ARMS).default('round'),
      legs: z.enum(LEGS).default('wood'),
      fabricHex: hex.default('#F5DB84'),
      material: z.enum(MATERIALS).default('velvet'),
      pillow: hex.default('#EDE6D8'),
    })
    .prefault({}),
  image: z.union([z.object({ url: z.string().trim().max(600), publicId: opt(300) }), z.null()]).optional(),
  isSample: z.boolean().default(false),
});

export const fabricSchema = z.object({
  name: z.string().trim().min(2).max(60),
  hex,
  material: z.enum(MATERIALS),
  priceFactor: z.number().min(0.1).max(10).default(1),
  active: z.boolean().default(true),
  order: z.number().int().min(-100000).max(100000).default(0),
});

const money = z.number().min(0).max(100000000).default(0);

export const settingsSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  tagline: opt(160),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v === '' || /^\+?[\d\s-]{8,16}$/.test(v), 'Phone looks invalid')
    .default(''),
  whatsapp: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => v === '' || /^\d{10,15}$/.test(v), 'WhatsApp: digits with country code, e.g. 919876543210')
    .default(''),
  email: z.union([z.literal(''), z.string().trim().toLowerCase().max(120).pipe(z.email())]).default(''),
  instagram: url.default(''),
  facebook: url.default(''),
  mapsLinks: z.array(z.object({ label: short(80), url })).max(10).default([]),
  showrooms: z
    .array(
      z.object({
        name: short(80).default(''),
        address: short(300).default(''),
        mapsUrl: url.default(''),
        hours: short(120).default(''),
        phone: short(20).default(''),
      })
    )
    .max(6)
    .default([]),
  factoryNote: opt(400),
  deliveryLine: opt(200),
  leadTimeLine: opt(200),
  warranty: opt(600),
  priorityRadius: opt(200),
  legalName: opt(160),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => v === '' || /^[0-9A-Z]{15}$/.test(v), 'GSTIN has 15 characters')
    .default(''),
  pricing: z
    .object({
      seatBase: z.object({ 1: money, 2: money, 3: money, 4: money }).prefault({}),
      lShapeAdd: money,
      uShapeAdd: money,
      armAdd: z.object({ round: money, track: money }).prefault({}),
      legAdd: z.object({ wood: money, black: money, brass: money }).prefault({}),
      rangeLowPct: z.number().min(0.5).max(1).default(0.95),
      rangeHighPct: z.number().min(1).max(2).default(1.1),
      roundTo: z.number().int().min(1).max(100000).default(500),
    })
    .prefault({}),
  metaPixelId: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\d{6,20}$/.test(v), 'Meta Pixel ID is digits only')
    .default(''),
  googleAnalyticsId: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => v === '' || /^G-[A-Z0-9]{4,16}$/.test(v), 'GA4 ID looks like G-XXXXXXX')
    .default(''),
  notificationEmail: z.union([z.literal(''), z.string().trim().toLowerCase().max(120).pipe(z.email())]).default(''),
  siteUrl: z
    .string()
    .trim()
    .transform((v) => v.replace(/\/+$/, ''))
    .refine((v) => v === '' || /^https?:\/\/[^\s/]+$/i.test(v), 'Site URL like https://example.com (no path)')
    .default(''),
});

export const leadListQuerySchema = z.object({
  status: z.enum(['new', 'contacted', 'quoted', 'won', 'lost']).optional(),
  type: z.enum(['general', 'product', 'custom']).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  q: short(80).optional(),
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(25),
});

export const leadStatusSchema = z.object({ status: z.enum(['new', 'contacted', 'quoted', 'won', 'lost']) });
export const leadNoteSchema = z.object({ text: z.string().trim().min(1).max(2000) });

/** Express helper: parse with a schema, return 400 with field messages on failure. */
export function parseOr400(schema, data, res) {
  const r = schema.safeParse(data ?? {});
  if (r.success) return r.data;
  const fields = {};
  for (const issue of r.error.issues) {
    const key = issue.path.join('.') || '_';
    if (!fields[key]) fields[key] = issue.message;
  }
  res.status(400).json({ error: 'Please check the highlighted fields.', fields });
  return null;
}
