import { Router } from 'express';
import { Lead } from '../models/Lead.js';
import { leadListQuerySchema, leadNoteSchema, leadStatusSchema, parseOr400 } from '../lib/schemas.js';
import { escapeRegex } from '../lib/sanitize.js';

export const adminLeadsRouter = Router();

const isId = (s) => /^[a-f0-9]{24}$/i.test(String(s || ''));
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function buildFilter(q) {
  const filter = {};
  if (q.status) filter.status = q.status;
  if (q.type) filter.type = q.type;
  if (q.from || q.to) {
    filter.createdAt = {};
    if (q.from) filter.createdAt.$gte = new Date(`${q.from}T00:00:00+05:30`);
    if (q.to) filter.createdAt.$lte = new Date(`${q.to}T23:59:59.999+05:30`);
  }
  if (q.q) {
    const rx = { $regex: escapeRegex(q.q), $options: 'i' };
    filter.$or = [{ name: rx }, { phone: rx }, { email: rx }, { productName: rx }, { message: rx }];
  }
  return filter;
}

const LIST_FIELDS = 'name phone email type channel productName status createdAt customConfig.fabricName customConfig.seats customConfig.shape utm.source';

adminLeadsRouter.get(
  '/',
  wrap(async (req, res) => {
    const q = parseOr400(leadListQuerySchema, req.query, res);
    if (!q) return;
    const filter = buildFilter(q);
    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 }).skip((q.page - 1) * q.limit).limit(q.limit).select(LIST_FIELDS).lean(),
      Lead.countDocuments(filter),
    ]);
    res.json({ items, total, page: q.page, pages: Math.ceil(total / q.limit) });
  })
);

// CSV export (same filters as the list). Must be registered before "/:id".
adminLeadsRouter.get(
  '/export.csv',
  wrap(async (req, res) => {
    const q = parseOr400(leadListQuerySchema.omit({ page: true, limit: true }), req.query, res);
    if (!q) return;
    const leads = await Lead.find(buildFilter(q)).sort({ createdAt: -1 }).limit(20000).lean();
    const cols = [
      ['Date', (l) => new Date(l.createdAt).toISOString()],
      ['Name', (l) => l.name],
      ['Phone', (l) => l.phone],
      ['Email', (l) => l.email],
      ['Type', (l) => l.type],
      ['Via', (l) => l.channel],
      ['Status', (l) => l.status],
      ['Product', (l) => l.productName],
      ['Seats', (l) => l.customConfig?.seats],
      ['Shape', (l) => l.customConfig?.shape],
      ['Arms', (l) => l.customConfig?.arms],
      ['Legs', (l) => l.customConfig?.legs],
      ['Fabric', (l) => l.customConfig?.fabricName],
      ['Width cm', (l) => l.customConfig?.widthCm],
      ['Estimate min', (l) => l.customConfig?.estimateMin],
      ['Estimate max', (l) => l.customConfig?.estimateMax],
      ['Room note', (l) => l.customConfig?.roomNote],
      ['Message', (l) => l.message],
      ['Page', (l) => l.sourcePage],
      ['UTM source', (l) => l.utm?.source],
      ['UTM medium', (l) => l.utm?.medium],
      ['UTM campaign', (l) => l.utm?.campaign],
      ['UTM term', (l) => l.utm?.term],
      ['UTM content', (l) => l.utm?.content],
      ['fbclid', (l) => l.fbclid],
      ['gclid', (l) => l.gclid],
      ['Referrer', (l) => l.referrer],
      ['Notes', (l) => (l.notes || []).map((n) => n.text).join(' | ')],
    ];
    const cell = (v) => {
      let s = v === undefined || v === null ? '' : String(v);
      // Spreadsheet formula injection guard.
      // Plain phone numbers like +919876543210 are safe and stay readable.
      if (/^[=+\-@\t\r]/.test(s) && !/^\+\d{6,15}$/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [cols.map(([h]) => cell(h)).join(','), ...leads.map((l) => cols.map(([, f]) => cell(f(l))).join(','))];
    const stamp = new Date().toISOString().slice(0, 10);
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', `attachment; filename="dojana-leads-${stamp}.csv"`);
    res.send(`﻿${lines.join('\r\n')}\r\n`);
  })
);

adminLeadsRouter.get(
  '/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(404).json({ error: 'Not found.' });
    const lead = await Lead.findById(req.params.id).select('-ip').populate('product', 'name slug').lean();
    if (!lead) return res.status(404).json({ error: 'Not found.' });
    res.json(lead);
  })
);

adminLeadsRouter.patch(
  '/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(404).json({ error: 'Not found.' });
    const data = parseOr400(leadStatusSchema, req.body, res);
    if (!data) return;
    const lead = await Lead.findByIdAndUpdate(req.params.id, { status: data.status }, { new: true }).select('-ip').lean();
    if (!lead) return res.status(404).json({ error: 'Not found.' });
    res.json(lead);
  })
);

adminLeadsRouter.post(
  '/:id/notes',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(404).json({ error: 'Not found.' });
    const data = parseOr400(leadNoteSchema, req.body, res);
    if (!data) return;
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { $push: { notes: { text: data.text, at: new Date() } } },
      { new: true }
    )
      .select('-ip')
      .lean();
    if (!lead) return res.status(404).json({ error: 'Not found.' });
    res.status(201).json(lead);
  })
);

adminLeadsRouter.delete(
  '/:id',
  wrap(async (req, res) => {
    if (!isId(req.params.id)) return res.status(404).json({ error: 'Not found.' });
    const r = await Lead.findByIdAndDelete(req.params.id);
    if (!r) return res.status(404).json({ error: 'Not found.' });
    res.json({ ok: true });
  })
);
