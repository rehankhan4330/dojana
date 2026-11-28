import mongoose from 'mongoose';

export const ACCENTS = ['butter', 'paper', 'cobalt', 'sky', 'navy', 'cream'];
export const SHAPES = ['straight', 'lshape', 'ushape'];
// What the illustration shows. Only sofa / lshape / ushape have a 3D model.
export const KINDS = ['sofa', 'lshape', 'ushape', 'recliner', 'chair', 'bed', 'headboard'];
export const ARMS = ['round', 'track'];
export const LEGS = ['wood', 'black', 'brass'];
export const LEG_STYLES = ['taper', 'block'];
export const MATERIALS = ['velvet', 'linen', 'chenille', 'boucle', 'leather'];

const imageSchema = new mongoose.Schema(
  { url: { type: String, default: '' }, publicId: { type: String, default: '' } },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    order: { type: Number, default: 0 },
    published: { type: Boolean, default: true },
    accent: { type: String, enum: ACCENTS, default: 'paper' },
    sampleModel3d: {
      kind: { type: String, enum: KINDS, default: 'sofa' },
      seats: { type: Number, min: 1, max: 4, default: 3 },
      shape: { type: String, enum: SHAPES, default: 'straight' },
      arms: { type: String, enum: ARMS, default: 'round' },
      legs: { type: String, enum: LEGS, default: 'wood' },
      fabricHex: { type: String, default: '#F5DB84' },
      material: { type: String, enum: MATERIALS, default: 'velvet' },
      pillow: { type: String, default: '#EDE6D8' },
    },
    image: { type: imageSchema, default: undefined },
    isSample: { type: Boolean, default: false },
  },
  { timestamps: true }
);

categorySchema.index({ published: 1, order: 1 });

export const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
