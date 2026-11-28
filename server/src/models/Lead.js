import mongoose from 'mongoose';

export const LEAD_STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];
export const LEAD_TYPES = ['general', 'product', 'custom'];

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: '' },
    message: { type: String, default: '' },
    type: { type: String, enum: LEAD_TYPES, default: 'general' },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    productName: { type: String, default: '' },
    customConfig: {
      seats: Number,
      shape: String,
      arms: String,
      legs: String,
      fabricName: String,
      fabricHex: String,
      material: String,
      widthCm: Number,
      estimateMin: Number,
      estimateMax: Number,
      roomNote: String,
    },
    channel: { type: String, enum: ['callback', 'whatsapp', 'form'], default: 'form' },
    sourcePage: { type: String, default: '' },
    utm: {
      source: { type: String, default: '' },
      medium: { type: String, default: '' },
      campaign: { type: String, default: '' },
      term: { type: String, default: '' },
      content: { type: String, default: '' },
    },
    fbclid: { type: String, default: '' },
    gclid: { type: String, default: '' },
    referrer: { type: String, default: '' },
    landingPage: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    ip: { type: String, default: '' }, // salted SHA-256 hash, never the raw IP
    status: { type: String, enum: LEAD_STATUSES, default: 'new' },
    notes: {
      type: [{ text: { type: String, required: true }, at: { type: Date, default: Date.now } }],
      default: [],
    },
    consentedToContact: { type: Boolean, default: true },
  },
  { timestamps: true }
);

leadSchema.index({ createdAt: -1 });
leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ product: 1 });

export const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
