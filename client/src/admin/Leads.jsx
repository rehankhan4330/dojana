import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { adminApi } from './AdminApp.jsx';
import { Card, fmtDate, PageTitle, useConfirm, useDebounced, useToast } from './ui.jsx';
import { apiBase } from '../lib/api.js';
import { digits } from '../lib/whatsapp.js';
import { formatINR } from '../lib/pricing.js';
import { Icon } from '../components/ui/Icon.jsx';
import { SHAPE_LABELS, ARM_LABELS, LEG_LABELS } from '../three/config.js';

const STATUSES = ['new', 'contacted', 'quoted', 'won', 'lost'];

function StatusSelect({ value, onChange, id }) {
  return (
    <select id={id} aria-label="Status" className="field !min-h-10 !rounded-full !px-3 !py-1 text-sm font-semibold" value={value} onChange={(e) => onChange(e.target.value)}>
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}

function Drawer({ id, onClose, onChanged }) {
  const [lead, setLead] = useState(null);
  const [note, setNote] = useState('');
  const toast = useToast();
  const confirm = useConfirm();

  useEffect(() => {
    adminApi(`/leads/${id}`)
      .then(setLead)
      .catch((e) => toast(e.message, 'error'));
  }, [id, toast]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const setStatus = async (status) => {
    try {
      const l = await adminApi(`/leads/${id}`, { method: 'PATCH', body: { status } });
      setLead((x) => ({ ...x, status: l.status }));
      onChanged();
      toast('Status updated');
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      const l = await adminApi(`/leads/${id}/notes`, { method: 'POST', body: { text: note } });
      setLead((x) => ({ ...x, notes: l.notes }));
      setNote('');
      toast('Note added');
    } catch (err) {
      toast(err.message, 'error');
    }
  };
  const remove = async () => {
    if (!(await confirm('This lead will be deleted permanently.'))) return;
    try {
      await adminApi(`/leads/${id}`, { method: 'DELETE' });
      toast('Lead deleted');
      onChanged();
      onClose();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const c = lead?.customConfig || {};
  const utm = lead?.utm || {};
  const rows = lead
    ? [
        ['Email', lead.email],
        ['Type', lead.type],
        ['Via', lead.channel],
        ['Product', lead.productName],
        ['Seats', c.seats],
        ['Shape', SHAPE_LABELS[c.shape] || c.shape],
        ['Arms', ARM_LABELS[c.arms] || c.arms],
        ['Legs', LEG_LABELS[c.legs] || c.legs],
        ['Fabric', c.fabricName],
        ['Width', c.widthCm ? `${c.widthCm} cm` : ''],
        ['Estimate shown', c.estimateMin ? `${formatINR(c.estimateMin)} – ${formatINR(c.estimateMax || 0)}` : ''],
        ['Room note', c.roomNote],
        ['Page', lead.sourcePage],
        ['Landing page', lead.landingPage],
        ['UTM', [utm.source, utm.medium, utm.campaign, utm.term, utm.content].filter(Boolean).join(' / ')],
        ['fbclid', lead.fbclid ? 'yes (Meta ad)' : ''],
        ['gclid', lead.gclid ? 'yes (Google ad)' : ''],
        ['Referrer', lead.referrer],
      ].filter(([, v]) => v !== undefined && v !== null && v !== '')
    : [];
  const waHello = lead ? `https://wa.me/${digits(lead.phone)}?text=${encodeURIComponent(`Hello ${lead.name}, this is Dojana Studio about your enquiry.`)}` : '';

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} aria-hidden="true" />
      <aside role="dialog" aria-modal="true" aria-label="Lead details" className="absolute inset-y-0 right-0 w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
        <button type="button" className="btn btn-sm btn-paper absolute right-4 top-4 border-2 border-line !w-11 !p-0" onClick={onClose} aria-label="Close" autoFocus>
          <Icon name="close" size={18} />
        </button>
        {!lead ? (
          <p className="text-muted">Loading…</p>
        ) : (
          <>
            <h2 className="display-sm pr-12 text-3xl">{lead.name}</h2>
            <p className="text-muted">
              {lead.phone} · {fmtDate(lead.createdAt)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${lead.phone}`} className="btn btn-sm btn-cobalt">
                <Icon name="phone" size={16} />
                Call
              </a>
              <a href={waHello} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-butter">
                <Icon name="whatsapp" size={16} />
                WhatsApp
              </a>
              <StatusSelect value={lead.status} onChange={setStatus} id="drawer-status" />
            </div>
            {lead.message && <p className="mt-5 whitespace-pre-line rounded-2xl bg-cream p-4">{lead.message}</p>}
            {c.fabricHex && <span className="mt-4 inline-block h-6 w-6 rounded-full border border-line" style={{ background: c.fabricHex }} aria-hidden="true" />}
            <dl className="mt-4 grid grid-cols-[130px_1fr] gap-x-3 gap-y-2 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="font-semibold text-muted">{k}</dt>
                  <dd className="break-words">{String(v)}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-6 font-bold">Notes</h3>
            <ol className="mt-2 grid gap-2">
              {(lead.notes || []).map((n, i) => (
                <li key={i} className="rounded-2xl border-2 border-line p-3 text-sm">
                  <p className="whitespace-pre-line">{n.text}</p>
                  <p className="mt-1 text-xs text-muted">{fmtDate(n.at)}</p>
                </li>
              ))}
              {!lead.notes?.length && <li className="text-sm text-muted">No notes yet.</li>}
            </ol>
            <form onSubmit={addNote} className="mt-3 grid gap-2">
              <label htmlFor="note" className="sr-only-x">
                New note
              </label>
              <textarea id="note" className="field" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Called, sent fabric photos…" />
              <button type="submit" className="btn btn-sm btn-navy justify-self-start" disabled={!note.trim()}>
                Add note
              </button>
            </form>
            <button type="button" onClick={remove} className="mt-8 text-sm font-semibold text-danger underline">
              Delete lead
            </button>
          </>
        )}
      </aside>
    </div>,
    document.body
  );
}

export default function Leads() {
  const [filters, setFilters] = useState({ status: '', type: '', from: '', to: '', q: '' });
  const q = useDebounced(filters.q);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState(null);
  const toast = useToast();

  const qs = new URLSearchParams(Object.entries({ ...filters, q }).filter(([, v]) => v)).toString();

  const load = useCallback(async () => {
    try {
      setError('');
      setData(await adminApi(`/leads?${qs}&page=${page}&limit=25`));
    } catch (e) {
      setError(e.message);
    }
  }, [qs, page]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => setPage(1), [qs]);

  const setF = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
  const quickStatus = async (id, status) => {
    try {
      await adminApi(`/leads/${id}`, { method: 'PATCH', body: { status } });
      setData((d) => ({ ...d, items: d.items.map((l) => (l._id === id ? { ...l, status } : l)) }));
      toast('Status updated');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <>
      <PageTitle
        actions={
          <a href={`${apiBase}/admin/leads/export.csv?${qs}`} className="btn btn-sm btn-navy">
            Export CSV
          </a>
        }
      >
        Leads
      </PageTitle>
      <Card className="mb-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <label htmlFor="lq" className="label">
              Search
            </label>
            <input id="lq" className="field" placeholder="Name, phone, product…" value={filters.q} onChange={setF('q')} />
          </div>
          <div>
            <label htmlFor="ls" className="label">
              Status
            </label>
            <select id="ls" className="field" value={filters.status} onChange={setF('status')}>
              <option value="">All</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lt" className="label">
              Type
            </label>
            <select id="lt" className="field" value={filters.type} onChange={setF('type')}>
              <option value="">All</option>
              <option value="general">General</option>
              <option value="product">Product</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="lf" className="label">
                From
              </label>
              <input id="lf" type="date" className="field !px-2" value={filters.from} onChange={setF('from')} />
            </div>
            <div>
              <label htmlFor="lto" className="label">
                To
              </label>
              <input id="lto" type="date" className="field !px-2" value={filters.to} onChange={setF('to')} />
            </div>
          </div>
        </div>
      </Card>

      {error && <p className="mb-4 font-semibold text-danger">{error}</p>}
      {!data ? (
        <p className="text-muted">Loading…</p>
      ) : data.items.length === 0 ? (
        <Card>
          <p className="text-muted">No leads match.</p>
        </Card>
      ) : (
        <Card className="overflow-x-auto !p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b-2 border-line bg-cream/60">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Interest</th>
                <th className="p-3">Source</th>
                <th className="p-3">Status</th>
                <th className="p-3">
                  <span className="sr-only-x">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((l) => (
                <tr key={l._id} className="border-b border-line last:border-0 hover:bg-cream/40">
                  <td className="whitespace-nowrap p-3 text-muted">{fmtDate(l.createdAt)}</td>
                  <td className="p-3">
                    <strong>{l.name}</strong>
                    <span className="block text-muted">{l.phone}</span>
                  </td>
                  <td className="p-3">
                    {l.productName || (l.type === 'custom' ? `Custom ${l.customConfig?.seats || ''}-seat ${SHAPE_LABELS[l.customConfig?.shape] || ''}` : 'General')}
                    {l.customConfig?.fabricName && <span className="block text-muted">{l.customConfig.fabricName}</span>}
                  </td>
                  <td className="p-3 text-muted">
                    {l.utm?.source || '—'}
                    <span className="block text-xs">via {l.channel}</span>
                  </td>
                  <td className="p-3">
                    <StatusSelect value={l.status} onChange={(s) => quickStatus(l._id, s)} id={`st-${l._id}`} />
                  </td>
                  <td className="p-3">
                    <button type="button" className="btn btn-sm btn-paper border-2 border-line" onClick={() => setOpenId(l._id)}>
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button type="button" className="btn btn-sm btn-paper border-2 border-line" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span className="text-sm text-muted">
            Page {page} of {data.pages} · {data.total} leads
          </span>
          <button type="button" className="btn btn-sm btn-paper border-2 border-line" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
      {openId && <Drawer id={openId} onClose={() => setOpenId(null)} onChanged={load} />}
    </>
  );
}
