import { useEffect, useState } from 'react';
import { adminApi } from './AdminApp.jsx';
import { Badge, Card, Field, PageTitle, Toggle, useConfirm, useToast } from './ui.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { ImageUploader } from './ImageUploader.jsx';
import { FurnitureSvg } from '../three/fallback/FurnitureSvg.jsx';
import { ARM_LABELS, ARMS, KIND_LABELS, KINDS, LEG_LABELS, LEGS, MATERIAL_LABELS, MATERIALS, resolveKind, shapeForKind } from '../three/config.js';

const ACCENTS = ['butter', 'paper', 'cobalt', 'sky', 'navy', 'cream'];
const ACCENT_HEX = { butter: '#F5DB84', paper: '#FBF7EC', cobalt: '#3A55D6', sky: '#B9C9F4', navy: '#1A2150', cream: '#EDE6D8' };
const EMPTY = {
  name: '',
  slug: '',
  description: '',
  order: 0,
  published: true,
  accent: 'paper',
  sampleModel3d: { kind: 'sofa', seats: 3, shape: 'straight', arms: 'round', legs: 'wood', fabricHex: '#F5DB84', material: 'velvet', pillow: '#EDE6D8' },
  image: null,
  isSample: false,
};
const pick = ({ name, slug, description, order, published, accent, sampleModel3d, image, isSample }) => ({
  name,
  slug,
  description,
  order: Number(order) || 0,
  published,
  accent,
  sampleModel3d,
  image: image?.url ? { url: image.url, publicId: image.publicId || '' } : null,
  isSample: Boolean(isSample),
});

function CategoryForm({ initial, onClose, onSaved }) {
  const [c, setC] = useState({ ...EMPTY, ...initial, sampleModel3d: { ...EMPTY.sampleModel3d, ...initial?.sampleModel3d, kind: resolveKind(initial?.sampleModel3d) } });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const set = (k, v) => setC((x) => ({ ...x, [k]: v }));
  const setM = (k, v) => setC((x) => ({ ...x, sampleModel3d: { ...x.sampleModel3d, [k]: v } }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (c._id) await adminApi(`/categories/${c._id}`, { method: 'PUT', body: pick(c) });
      else await adminApi('/categories', { method: 'POST', body: pick(c) });
      toast('Saved');
      onSaved();
      onClose();
    } catch (err) {
      setErrors(err.fields || {});
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const m = c.sampleModel3d;
  return (
    <Modal title={c._id ? 'Edit category' : 'New category'} onClose={onClose} size="lg">
      <form onSubmit={save} className="mt-5 grid gap-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" id="c-name" error={errors.name}>
            <input id="c-name" className="field" value={c.name} onChange={(e) => set('name', e.target.value)} data-autofocus />
          </Field>
          <Field label="Link (slug)" id="c-slug" hint="Empty = from the name">
            <input id="c-slug" className="field" value={c.slug} onChange={(e) => set('slug', e.target.value)} />
          </Field>
        </div>
        <Field label="Description" id="c-desc">
          <textarea id="c-desc" className="field" rows={2} value={c.description} onChange={(e) => set('description', e.target.value)} maxLength={1000} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Tile colour" id="c-acc">
            <select id="c-acc" className="field" value={c.accent} onChange={(e) => set('accent', e.target.value)}>
              {ACCENTS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="Order" id="c-order">
            <input id="c-order" className="field" inputMode="numeric" value={c.order} onChange={(e) => set('order', e.target.value.replace(/[^\d-]/g, ''))} />
          </Field>
          <div className="pt-6">
            <Toggle id="c-pub" label="Published" checked={c.published} onChange={(v) => set('published', v)} />
          </div>
        </div>
        <fieldset className="rounded-2xl border-2 border-line p-4">
          <legend className="px-1 font-semibold">Illustration (used when there is no image)</legend>
          <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr]">
            <div className="aspect-[16/10] rounded-2xl bg-sky-pale p-2">
              <FurnitureSvg {...m} fabric={{ hex: m.fabricHex, material: m.material }} jellyKey={JSON.stringify(m)} className="h-full w-full" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select aria-label="Seats" className="field" value={m.seats} onChange={(e) => setM('seats', Number(e.target.value))}>
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} seat{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
<select aria-label="Kind" className="field" value={m.kind} onChange={(e) => setC((x) => ({ ...x, sampleModel3d: { ...x.sampleModel3d, kind: e.target.value, shape: shapeForKind(e.target.value) } }))}>
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {KIND_LABELS[k]}
                  </option>
                ))}
              </select>
              <select aria-label="Arms" className="field" value={m.arms} onChange={(e) => setM('arms', e.target.value)}>
                {ARMS.map((s) => (
                  <option key={s} value={s}>
                    {ARM_LABELS[s]}
                  </option>
                ))}
              </select>
              <select aria-label="Legs" className="field" value={m.legs} onChange={(e) => setM('legs', e.target.value)}>
                {LEGS.map((s) => (
                  <option key={s} value={s}>
                    {LEG_LABELS[s]}
                  </option>
                ))}
              </select>
              <select aria-label="Material" className="field" value={m.material} onChange={(e) => setM('material', e.target.value)}>
                {MATERIALS.map((s) => (
                  <option key={s} value={s}>
                    {MATERIAL_LABELS[s]}
                  </option>
                ))}
              </select>
              <input aria-label="Fabric colour" type="color" className="field !p-1" value={m.fabricHex} onChange={(e) => setM('fabricHex', e.target.value.toUpperCase())} />
              <label className="col-span-2 flex items-center gap-2 text-sm font-semibold">
                Pillow colour
                <input aria-label="Pillow colour" type="color" className="field !w-20 !p-1" value={m.pillow || '#EDE6D8'} onChange={(e) => setM('pillow', e.target.value.toUpperCase())} />
              </label>
            </div>
          </div>
        </fieldset>
        <div>
          <p className="label">Tile photo (optional)</p>
          <ImageUploader folder="categories" multiple={false} value={c.image?.url ? [c.image] : []} onChange={(v) => set('image', v[0] || null)} />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-sm btn-paper border-2 border-line" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-sm btn-cobalt" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Categories() {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const toast = useToast();
  const confirm = useConfirm();
  const load = () =>
    adminApi('/categories')
      .then(setItems)
      .catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const move = async (i, d) => {
    const a = items[i];
    const b = items[i + d];
    if (!b) return;
    try {
      // Re-number everything so equal orders can still be swapped.
      const ordered = [...items];
      [ordered[i], ordered[i + d]] = [b, a];
      await Promise.all(ordered.map((c, k) => (c.order !== k + 1 ? adminApi(`/categories/${c._id}`, { method: 'PUT', body: pick({ ...c, order: k + 1 }) }) : null)));
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const remove = async (c) => {
    if (!(await confirm(`Delete the category "${c.name}"?`))) return;
    try {
      await adminApi(`/categories/${c._id}`, { method: 'DELETE' });
      toast('Category deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <>
      <PageTitle
        actions={
          <button type="button" className="btn btn-sm btn-cobalt" onClick={() => setEditing({})}>
            + New category
          </button>
        }
      >
        Categories
      </PageTitle>
      {!items ? (
        <p className="text-muted">Loading…</p>
      ) : (
        <Card className="!p-0">
          <ul className="divide-y divide-line">
            {items.map((c, i) => (
              <li key={c._id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="flex flex-col">
                  <button type="button" className="px-2 text-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${c.name} up`}>
                    ↑
                  </button>
                  <button type="button" className="px-2 text-sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${c.name} down`}>
                    ↓
                  </button>
                </div>
                <span className="h-8 w-8 rounded-full border border-line" style={{ background: ACCENT_HEX[c.accent] }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {c.name} {c.isSample && <Badge tone="sample">sample</Badge>} {!c.published && <Badge tone="off">hidden</Badge>}
                  </p>
                  <p className="text-sm text-muted">
                    /{c.slug} · {c.productCount} product{c.productCount === 1 ? '' : 's'}
                  </p>
                </div>
                <button type="button" className="btn btn-sm btn-paper border-2 border-line" onClick={() => setEditing(c)}>
                  Edit
                </button>
                <button type="button" className="btn btn-sm text-danger" onClick={() => remove(c)}>
                  Delete
                </button>
              </li>
            ))}
            {!items.length && <li className="p-4 text-muted">No categories yet.</li>}
          </ul>
        </Card>
      )}
      {editing && <CategoryForm initial={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </>
  );
}
