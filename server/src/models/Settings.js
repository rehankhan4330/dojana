import mongoose from 'mongoose';

/**
 * Single settings document (key "main").
 * Empty strings mean "unknown": the website hides anything that depends on them.
 */
const linkSchema = new mongoose.Schema(
  { label: { type: String, default: '' }, url: { type: String, default: '' } },
  { _id: false }
);

const showroomSchema = new mongoose.Schema(
  {
    name: { type: String, default: '' },
    address: { type: String, default: '' }, // TODO(client): showroom address
    mapsUrl: { type: String, default: '' }, // TODO(client): Google Maps link
    hours: { type: String, default: '' }, // TODO(client): opening hours
    phone: { type: String, default: '' },
  },
  { _id: false }
);

export const DEFAULT_PRICING = {
  seatBase: { 1: 0, 2: 0, 3: 0, 4: 0 }, // TODO(client): owner sets real prices in admin
  lShapeAdd: 0,
  uShapeAdd: 0,
  armAdd: { round: 0, track: 0 },
  legAdd: { wood: 0, black: 0, brass: 0 },
  rangeLowPct: 0.95,
  rangeHighPct: 1.1,
  roundTo: 500,
};

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    brandName: { type: String, default: 'Dojana Studio' },
    tagline: { type: String, default: 'Sofas made to measure in Bengaluru.' },
    phone: { type: String, default: '' }, // TODO(client): phone number
    whatsapp: { type: String, default: '' }, // TODO(client): WhatsApp number, digits with country code (e.g. 91XXXXXXXXXX)
    email: { type: String, default: '' }, // TODO(client): public email
    instagram: { type: String, default: '' }, // TODO(client): Instagram URL
    facebook: { type: String, default: '' }, // TODO(client): Facebook URL
    mapsLinks: { type: [linkSchema], default: [] }, // TODO(client): Google Maps links
    showrooms: { type: [showroomSchema], default: [] }, // TODO(client): 2 showrooms near Marathahalli
    factoryNote: { type: String, default: 'Our own factory in Bengaluru, a little beyond Marathahalli.' },
    deliveryLine: { type: String, default: 'Delivery across Bengaluru. Charge quoted for your area.' },
    leadTimeLine: { type: String, default: 'Usually ready in about 10–15 days.' },
    warranty: { type: String, default: '' }, // TODO(client): warranty terms (hidden until filled)
    priorityRadius: { type: String, default: 'Priority delivery within about 15–20 km of Marathahalli.' },
    legalName: { type: String, default: '' }, // TODO(client): registered business name
    gstin: { type: String, default: '' }, // TODO(client): GST number
    pricing: {
      seatBase: { type: mongoose.Schema.Types.Mixed, default: () => ({ ...DEFAULT_PRICING.seatBase }) },
      lShapeAdd: { type: Number, default: 0 },
      uShapeAdd: { type: Number, default: 0 },
      armAdd: {
        round: { type: Number, default: 0 },
        track: { type: Number, default: 0 },
      },
      legAdd: {
        wood: { type: Number, default: 0 },
        black: { type: Number, default: 0 },
        brass: { type: Number, default: 0 },
      },
      rangeLowPct: { type: Number, default: 0.95 },
      rangeHighPct: { type: Number, default: 1.1 },
      roundTo: { type: Number, default: 500 },
    },
    metaPixelId: { type: String, default: '' },
    googleAnalyticsId: { type: String, default: '' },
    notificationEmail: { type: String, default: '' }, // TODO(client): where new-lead emails go (never public)
    siteUrl: { type: String, default: '' }, // TODO(client): final website URL, e.g. https://dojanastudio.in
  },
  { timestamps: true, minimize: false }
);

export const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);

export const PUBLIC_SETTINGS_FIELDS = [
  'brandName',
  'tagline',
  'phone',
  'whatsapp',
  'email',
  'instagram',
  'facebook',
  'mapsLinks',
  'showrooms',
  'factoryNote',
  'deliveryLine',
  'leadTimeLine',
  'warranty',
  'priorityRadius',
  'legalName',
  'gstin',
  'pricing',
  'metaPixelId',
  'googleAnalyticsId',
  'siteUrl',
];

/** Returns the settings document, creating it with defaults on first use. */
export async function getSettings() {
  let doc = await Settings.findOne({ key: 'main' });
  if (!doc) {
    try {
      doc = await Settings.create({ key: 'main' });
    } catch (err) {
      // Parallel first requests: another request created it.
      if (err?.code === 11000) doc = await Settings.findOne({ key: 'main' });
      else throw err;
    }
  }
  return doc;
}

export function toPublicSettings(doc) {
  const o = doc.toObject ? doc.toObject() : doc;
  const out = {};
  for (const k of PUBLIC_SETTINGS_FIELDS) out[k] = o[k];
  return out;
}
