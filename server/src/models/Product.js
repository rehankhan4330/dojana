import mongoose from 'mongoose';
import { SHAPES, ARMS, LEGS, LEG_STYLES, KINDS } from './Category.js';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const specSchema = new mongoose.Schema(
  { label: { type: String, required: true }, value: { type: String, required: true } },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    images: { type: [imageSchema], default: [] },
    // null = "Price on request"
    basePrice: { type: Number, default: null, min: 0 },
    priceNote: { type: String, default: '' },
    sizeLabel: { type: String, default: '' },
    widthCm: { type: Number, default: null },
    depthCm: { type: Number, default: null },
    heightCm: { type: Number, default: null },
    seats: { type: Number, default: null },
    specs: { type: [specSchema], default: [] },
    fabricIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Fabric' }],
    model3d: {
      kind: { type: String, enum: KINDS, default: 'sofa' },
      seats: { type: Number, min: 1, max: 4, default: 3 },
      shape: { type: String, enum: SHAPES, default: 'straight' },
      arms: { type: String, enum: ARMS, default: 'round' },
      legs: { type: String, enum: LEGS, default: 'wood' },
      legStyle: { type: String, enum: LEG_STYLES, default: 'taper' },
      defaultFabricId: { type: mongoose.Schema.Types.ObjectId, ref: 'Fabric', default: null },
      pillow: { type: String, default: '#EDE6D8' },
      headrest: { type: Boolean, default: false },
    },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ published: 1, category: 1, order: 1 });
productSchema.index({ published: 1, featured: 1 });
productSchema.index({ name: 'text', shortDescription: 'text' });

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
