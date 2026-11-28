import { Router } from 'express';
import crypto from 'node:crypto';
import { Lead } from '../models/Lead.js';
import { Product } from '../models/Product.js';
import { getSettings } from '../models/Settings.js';
import { leadSchema, parseOr400 } from '../lib/schemas.js';
import { notifyNewLead } from '../lib/mail.js';
import { config } from '../config.js';

export const leadsRouter = Router();

export function hashIp(ip) {
  if (!ip) return '';
  return crypto.createHmac('sha256', `ip-salt:${config.jwtSecret}`).update(String(ip)).digest('hex').slice(0, 32);
}

leadsRouter.post('/', async (req, res, next) => {
  try {
    const data = parseOr400(leadSchema, req.body, res);
    if (!data) return;

    // Honeypot filled: pretend success, save nothing.
    if (data.website) return res.status(201).json({ ok: true });

    let product = null;
    if (data.productId) {
      product = await Product.findOne({ _id: data.productId, published: true }).select('_id name').lean();
    }
    const type = data.customConfig ? 'custom' : product ? 'product' : data.type;

    const lead = await Lead.create({
      name: data.name,
      phone: data.phone,
      email: data.email,
      message: data.message,
      type,
      channel: data.channel,
      product: product?._id || null,
      productName: product?.name || data.productName || '',
      customConfig: data.customConfig || undefined,
      sourcePage: data.sourcePage,
      utm: data.utm || {},
      fbclid: data.fbclid,
      gclid: data.gclid,
      referrer: data.referrer,
      landingPage: data.landingPage,
      userAgent: String(req.get('user-agent') || '').slice(0, 300),
      ip: hashIp(req.ip),
      status: 'new',
      consentedToContact: true,
    });

    res.status(201).json({ ok: true, id: String(lead._id) });

    // After the response: email failure never affects the lead.
    getSettings()
      .then((s) => notifyNewLead(lead.toObject(), s))
      .catch(() => {});
  } catch (err) {
    next(err);
  }
});
