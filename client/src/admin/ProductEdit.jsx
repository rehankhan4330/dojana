import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { adminApi } from './AdminApp.jsx';
import { Badge, Card, Field, PageTitle, Toggle, useConfirm, useToast } from './ui.jsx';
import { ImageUploader } from './ImageUploader.jsx';
import { FurnitureSvg } from '../three/fallback/FurnitureSvg.jsx';
import { ARM_LABELS, ARMS, KIND_LABELS, KINDS, LEG_LABELS, LEG_STYLES, LEGS, isSofaKind, resolveKind, shapeForKind } from '../three/config.js';

const EMPTY = {
  name: '',
  slug: '',
  category: '',
  shortDescription: '',
  description: '',
  images: [],
  basePrice: null,
  priceNote: '',
  sizeLabel: '',
  widthCm: null,
  depthCm: null,
  heightCm: null,
  seats: null,
  specs: [],
  fabricIds: [],
  model3d: { kind: 'sofa', seats: 3, shape: 'straight', arms: 'round', legs: 'wood', legStyle: 'taper', defaultFabricId: null, pillow: '#EDE6D8', headrest: false },
  featured: false,
  published: true,
  order: 0,
  isSample: false,
};

const numOrNull = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

export default function ProductEdit() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const [p, setP] = useState(isNew ? EMPTY : null);
  const [cats, setCats] = useState([]);
  const [fabrics, setFabrics] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi('/categories').then(setCats).catch(() => {});
    adminApi('/fabrics').then(setFabrics).catch(() => {});
    if (!isNew)
      adminApi(`/products/${id}`)
        .then((d) => setP({ ...EMPTY, ...d, category: d.category || '', model3d: { ...EMPTY.model3d, ...d.model3d, kind: resolveKind(d.model3d) } }))
        .catch((e) => toast(e.message, 'error'));
  }, [id, isNew, toast]);

  if (!p) return <p className="text-muted">Loading…</p>;

  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const setM = (k, v) => setP((x) => ({ ...x, model3d: { ...x.model3d, [k]: v } }));
  // Kind drives the illustration; sofa kinds also set the 3D shape.
  const setKind = (kind) => setP((x) => ({ ...x, model3d: { ...x.model3d, kind, shape: shapeForKind(kind) } }));
  const kind = resolveKind(p.model3d);
  const sofaKind = isSofaKind(p.model3d);
  const priceOnRequest = p.basePrice === null;
  const defFabric = fabrics.find((f) => f._id === p.model3d.defaultFabricId) || fabrics.find((f) => p.fabricIds.includes(f._id));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    const body = {
      ...p,
      category: p.category || null,
      basePrice: numOrNull(p.basePrice),
      widthCm: numOrNull(p.widthCm),
      depthCm: numOrNull(p.depthCm),
      heightCm: numOrNull(p.heightCm),
      seats: numOrNull(p.seats),
      order: Number(p.order) || 0,
      specs: p.specs.filter((s) => s.label.trim() && s.value.trim()),
      model3d: { ...p.model3d, seats: Number(p.model3d.seats), defaultFabricId: p.model3d.defaultFabricId || null },
    };
    for (const k of ['_id', '__v', 'createdAt', 'updatedAt']) delete body[k];
    try {
      const saved = isNew ? await adminApi('/products', { method: 'POST', body }) : await adminApi(`/products/${id}`, { method: 'PUT', body });
      toast('Saved');
      if (isNew) navigate(`/admin/products/${saved._id}`, { replace: true });
      else setP((x) => ({ ...x, slug: saved.slug }));
    } catch (err) {
      if (err.fields) setErrors(err.fields);
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!(await confirm(`"${p.name}" and its photos will be deleted permanently.`))) return;
    try {
      await adminApi(`/products/${id}`, { method: 'DELETE' });
      toast('Product deleted');
      navigate('/admin/products');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  return (
    <form onSubmit={save} noValidate>
      <PageTitle
        actions={
          <>
            <Link to="/admin/products" className="btn btn-sm btn-paper border-2 border-line">
              Back
            </Link>
            {!isNew && p.published && (
              <a href={`/products/${p.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-paper border-2 border-line">
                View
              </a>
            )}
            <button type="submit" className="btn btn-sm btn-cobalt" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </>
        }
      >
        {isNew ? 'New product' : p.name || 'Edit product'} {p.isSample && <Badge tone="sample">sample</Badge>}
      </PageTitle>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="grid gap-6">
          <Card>
            <div className="grid gap-4">
              <Field label="Name" id="p-name" error={errors.name}>
                <input id="p-name" className="field" value={p.name} onChange={(e) => set('name', e.target.value)} required maxLength={120} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Link (slug)" id="p-slug" hint="Leave empty to create from the name" error={errors.slug}>
                  <input id="p-slug" className="field" value={p.slug} onChange={(e) => set('slug', e.target.value)} maxLength={80} />
                </Field>
                <Field label="Category" id="p-cat">
                  <select id="p-cat" className="field" value={p.category || ''} onChange={(e) => set('category', e.target.value)}>
                    <option value="">— None —</option>
                    {cats.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Short description" id="p-short" hint="One line shown on cards" error={errors.shortDescription}>
                <input id="p-short" className="field" value={p.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} maxLength={300} />
              </Field>
              <Field label="Description" id="p-desc" error={errors.description}>
                <textarea id="p-desc" className="field" rows={5} value={p.description} onChange={(e) => set('description', e.target.value)} maxLength={5000} />
              </Field>
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">Photos</h2>
            <ImageUploader value={p.images} onChange={(v) => set('images', v)} />
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">Price & size</h2>
            <div className="grid gap-4">
              <Toggle id="p-por" label="Price on request" checked={priceOnRequest} onChange={(v) => set('basePrice', v ? null : '')} />
              {!priceOnRequest && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Price (₹)" id="p-price" error={errors.basePrice}>
                    <input id="p-price" className="field" inputMode="numeric" value={p.basePrice ?? ''} onChange={(e) => set('basePrice', e.target.value.replace(/\D/g, ''))} />
                  </Field>
                  <Field label="Price note" id="p-pnote" hint='e.g. "Starting price, in the fabric shown"'>
                    <input id="p-pnote" className="field" value={p.priceNote} onChange={(e) => set('priceNote', e.target.value)} maxLength={120} />
                  </Field>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-4">
                {[
                  ['widthCm', 'Width cm'],
                  ['depthCm', 'Depth cm'],
                  ['heightCm', 'Height cm'],
                  ['seats', 'Seats'],
                ].map(([k, l]) => (
                  <Field key={k} label={l} id={`p-${k}`} error={errors[k]}>
                    <input id={`p-${k}`} className="field" inputMode="numeric" value={p[k] ?? ''} onChange={(e) => set(k, e.target.value.replace(/\D/g, ''))} />
                  </Field>
                ))}
              </div>
              <Field label="Size label" id="p-size" hint='Shown in the spec table, e.g. "234 × 92 cm"'>
                <input id="p-size" className="field" value={p.sizeLabel} onChange={(e) => set('sizeLabel', e.target.value)} maxLength={80} />
              </Field>
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">Specifications</h2>
            <div className="grid gap-2">
              {p.specs.map((s, i) => (
                <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
                  <input aria-label="Label" className="field !min-h-11" placeholder="Label" value={s.label} onChange={(e) => set('specs', p.specs.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
                  <input aria-label="Value" className="field !min-h-11" placeholder="Value" value={s.value} onChange={(e) => set('specs', p.specs.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} />
                  <button type="button" className="px-2 font-semibold text-danger" onClick={() => set('specs', p.specs.filter((_, k) => k !== i))} aria-label="Remove row">
                    ✕
                  </button>
                </div>
              ))}
              <button type="button" className="btn btn-sm btn-paper justify-self-start border-2 border-line" onClick={() => set('specs', [...p.specs, { label: '', value: '' }])}>
                + Add row
              </button>
            </div>
          </Card>
        </div>

        <div className="grid h-fit gap-6">
          <Card>
            <h2 className="mb-3 text-lg font-bold">Visibility</h2>
            <div className="grid gap-1">
              <Toggle id="p-pub" label="Published (visible on site)" checked={p.published} onChange={(v) => set('published', v)} />
              <Toggle id="p-feat" label='Featured ("In the showroom now")' checked={p.featured} onChange={(v) => set('featured', v)} />
              <Toggle id="p-sample" label="Sample (replace me)" checked={p.isSample} onChange={(v) => set('isSample', v)} />
              <Field label="Order" id="p-order" hint="Lower numbers show first">
                <input id="p-order" className="field" inputMode="numeric" value={p.order} onChange={(e) => set('order', e.target.value.replace(/[^\d-]/g, ''))} />
              </Field>
            </div>
          </Card>

          <Card>
            <h2 className="mb-2 text-lg font-bold">Fabrics offered</h2>
            <div className="grid max-h-64 gap-1 overflow-y-auto">
              {fabrics.map((f) => (
                <label key={f._id} className="flex min-h-10 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-cobalt"
                    checked={p.fabricIds.includes(f._id)}
                    onChange={(e) => set('fabricIds', e.target.checked ? [...p.fabricIds, f._id] : p.fabricIds.filter((x) => x !== f._id))}
                  />
                  <span className="h-5 w-5 rounded-full border border-line" style={{ background: f.hex }} aria-hidden="true" />
                  {f.name}
                  {!f.active && <Badge tone="off">inactive</Badge>}
                </label>
              ))}
              {!fabrics.length && <p className="text-sm text-muted">Add fabrics first.</p>}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">3D / illustration</h2>
            <p className="-mt-2 mb-3 text-sm text-muted">{sofaKind ? 'Sofa kinds also get the live 3D view on the product page.' : 'This kind shows the illustration only (no 3D view).'}</p>
            <div className="mb-4 aspect-[4/3] rounded-2xl bg-sky-pale p-3">
              <FurnitureSvg {...p.model3d} kind={kind} fabric={defFabric || undefined} jellyKey={JSON.stringify(p.model3d) + (defFabric?._id || '')} className="h-full w-full" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Field label="Kind" id="m-kind">
                  <select id="m-kind" aria-label="Kind" className="field" value={kind} onChange={(e) => setKind(e.target.value)}>
                  {KINDS.map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
                </Field>
              </div>
              <Field label="Seats" id="m-seats">
                <select id="m-seats" className="field" value={p.model3d.seats} onChange={(e) => setM('seats', Number(e.target.value))}>
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </Field>
              <Field label={kind === 'chair' ? 'Style (round = accent, track = dining)' : kind === 'bed' || kind === 'headboard' ? 'Tufting (round = channel, track = buttons)' : 'Arms'} id="m-arms">
                <select id="m-arms" className="field" value={p.model3d.arms} onChange={(e) => setM('arms', e.target.value)}>
                  {ARMS.map((s) => (
                    <option key={s} value={s}>
                      {ARM_LABELS[s]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Legs" id="m-legs">
                <select id="m-legs" className="field" value={p.model3d.legs} onChange={(e) => setM('legs', e.target.value)}>
                  {LEGS.map((s) => (
                    <option key={s} value={s}>
                      {LEG_LABELS[s]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Leg style" id="m-ls">
                <select id="m-ls" className="field" value={p.model3d.legStyle} onChange={(e) => setM('legStyle', e.target.value)}>
                  {LEG_STYLES.map((s) => (
                    <option key={s} value={s}>
                      {s === 'taper' ? 'Tapered' : 'Block'}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Pillow colour" id="m-pil">
                <input id="m-pil" type="color" className="field !p-1" value={p.model3d.pillow} onChange={(e) => setM('pillow', e.target.value.toUpperCase())} />
              </Field>
              <div className="col-span-2">
                <Field label="Default fabric" id="m-fab">
                  <select id="m-fab" className="field" value={p.model3d.defaultFabricId || ''} onChange={(e) => setM('defaultFabricId', e.target.value || null)}>
                    <option value="">First offered fabric</option>
                    {fabrics.map((f) => (
                      <option key={f._id} value={f._id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="col-span-2">
                <Toggle id="m-head" label="Headrests (recliner look)" checked={p.model3d.headrest} onChange={(v) => setM('headrest', v)} />
              </div>
            </div>
          </Card>

          {!isNew && (
            <button type="button" onClick={remove} className="justify-self-start text-sm font-semibold text-danger underline">
              Delete product
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
