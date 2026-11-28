import mongoose from 'mongoose';
import { MATERIALS } from './Category.js';

const fabricSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    material: { type: String, enum: MATERIALS, required: true },
    priceFactor: { type: Number, default: 1, min: 0.1, max: 10 },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

fabricSchema.index({ active: 1, order: 1 });

export const Fabric = mongoose.models.Fabric || mongoose.model('Fabric', fabricSchema);
