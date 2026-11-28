import { useEffect, useState } from 'react';
import { adminApi } from './AdminApp.jsx';
import { Badge, Card, Field, PageTitle, Toggle, useConfirm, useToast } from './ui.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { MATERIAL_LABELS, MATERIALS } from '../three/config.js';

const EMPTY = { name: '', hex: '#3A55D6', material: 'velvet', priceFactor: 1, active: true, order: 0 };
const pick = ({ name, hex, material, priceFactor, active, order }) => ({
  name,
  hex: hex.toUpperCase(),
  material,
  priceFactor: Number(priceFactor) || 1,
  active,
  order: Number(order) || 0,
});

function FabricForm({ initial, onClose, onSaved }) {
  const [f, setF] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const toast = useToast();
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const save = async (e) => {
    e.preventDefault();
    try {
      if (f._id) await adminApi(`/fabrics/${f._id}`, { method: 'PUT', body: pick(f) });
      else await adminApi('/fabrics', { method: 'POST', body: pick(f) });
      toast('Saved');
      onSaved();
      onClose();
    } catch (err) {
      setErrors(err.fields || {});
      toast(err.message, 'error');
    }
  };
  return (
    <Modal title={f._id ? 'Edit fabric' : 'New fabric'} onClose={onClose}>
      <form onSubmit={save} className="mt-5 grid gap-4" noValidate>
        <Field label="Name" id="f-name" error={errors.name}>
          <input id="f-name" className="field" value={f.name} onChange={(e) => set('name', e.target.value)} data-autofocus maxLength={60} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Colour" id="f-hex" error={errors.hex}>
            <input id="f-hex" type="color" className="field !p-1" value={f.hex} onChange={(e) => set('hex', e.target.value)} />
          </Field>
          <Field label="Type" id="f-mat">
            <select id="f-mat" className="field" value={f.material} onChange={(e) => set('material', e.target.value)}>
              {MATERIALS.map((m) => (
                <option key={m} value={m}>
                  {MATERIAL_LABELS[m]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Price factor" id="f-pf" hint="1 = base price, 1.2 = 20% more" error={errors.priceFactor}>
            <input id="f-pf" className="field" inputMode="decimal" value={f.priceFactor} onChange={(e) => set('priceFactor', e.target.value.replace(/[^\d.]/g, ''))} />
          </Field>
          <Field label="Order" id="f-order">
            <input id="f-order" className="field" inputMode="numeric" value={f.order} onChange={(e) => set('order', e.target.value.replace(/[^\d-]/g, ''))} />
          </Field>
        </div>
        <Toggle id="f-act" label="Active (shown on site)" checked={f.active} onChange={(v) => set('active', v)} />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-sm btn-paper border-2 border-line" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-sm btn-cobalt">
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Fabrics() {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(null);
  const toast = useToast();
  const confirm = useConfirm();
  const load = () =>
    adminApi('/fabrics')
      .then(setItems)
      .catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const move = async (i, d) => {
    if (!items[i + d]) return;
    const ordered = [...items];
    [ordered[i], ordered[i + d]] = [ordered[i + d], ordered[i]];
    try {
      await Promise.all(ordered.map((f, k) => (f.order !== k + 1 ? adminApi(`/fabrics/${f._id}`, { method: 'PUT', body: pick({ ...f, order: k + 1 }) }) : null)));
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };
  const remove = async (f) => {
    if (!(await confirm(`Delete "${f.name}"? It will be removed from every product.`))) return;
    try {
      await adminApi(`/fabrics/${f._id}`, { method: 'DELETE' });
      toast('Fabric deleted');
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
            + New fabric
          </button>
        }
      >
        Fabrics
      </PageTitle>
      {!items ? (
        <p className="text-muted">Loading…</p>
      ) : (
        <Card className="!p-0">
          <ul className="divide-y divide-line">
            {items.map((f, i) => (
              <li key={f._id} className="flex flex-wrap items-center gap-3 p-3">
                <div className="flex flex-col">
                  <button type="button" className="px-2 text-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${f.name} up`}>
                    ↑
                  </button>
                  <button type="button" className="px-2 text-sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${f.name} down`}>
                    ↓
                  </button>
                </div>
                <span className="h-10 w-10 rounded-full border border-line" style={{ background: f.hex }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {f.name} {!f.active && <Badge tone="off">inactive</Badge>}
                  </p>
                  <p className="text-sm text-muted">
                    {MATERIAL_LABELS[f.material]} · {f.hex} · price × {f.priceFactor}
                  </p>
                </div>
                <button type="button" className="btn btn-sm btn-paper border-2 border-line" onClick={() => setEditing(f)}>
                  Edit
                </button>
                <button type="button" className="btn btn-sm text-danger" onClick={() => remove(f)}>
                  Delete
                </button>
              </li>
            ))}
            {!items.length && <li className="p-4 text-muted">No fabrics yet.</li>}
          </ul>
        </Card>
      )}
      {editing && <FabricForm initial={editing} onClose={() => setEditing(null)} onSaved={load} />}
    </>
  );
}
