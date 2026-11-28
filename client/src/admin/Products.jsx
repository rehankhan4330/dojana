import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { adminApi } from './AdminApp.jsx';
import { Badge, Card, PageTitle, useConfirm, useToast } from './ui.jsx';
import { formatINR } from '../lib/pricing.js';
import { cl } from '../lib/images.js';
import { FurnitureSvg } from '../three/fallback/FurnitureSvg.jsx';

export default function Products() {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState('');
  const toast = useToast();
  const confirm = useConfirm();
  const load = () =>
    adminApi('/products')
      .then(setItems)
      .catch((e) => toast(e.message, 'error'));
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (p) => {
    if (!(await confirm(`"${p.name}" and its photos will be deleted permanently.`))) return;
    try {
      await adminApi(`/products/${p._id}`, { method: 'DELETE' });
      toast('Product deleted');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const shown = (items || []).filter((p) => !q || p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageTitle
        actions={
          <Link to="/admin/products/new" className="btn btn-sm btn-cobalt">
            + New product
          </Link>
        }
      >
        Products
      </PageTitle>
      <div className="mb-4 max-w-sm">
        <label htmlFor="pq" className="sr-only-x">
          Search products
        </label>
        <input id="pq" className="field" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {!items ? (
        <p className="text-muted">Loading…</p>
      ) : shown.length === 0 ? (
        <Card>
          <p className="text-muted">No products yet.</p>
        </Card>
      ) : (
        <Card className="overflow-x-auto !p-0">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b-2 border-line bg-cream/60">
              <tr>
                <th className="p-3">
                  <span className="sr-only-x">Image</span>
                </th>
                <th className="p-3">Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Price</th>
                <th className="p-3">Flags</th>
                <th className="p-3">
                  <span className="sr-only-x">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p._id} className="border-b border-line last:border-0">
                  <td className="p-2">
                    <div className="h-14 w-20 overflow-hidden rounded-xl bg-cream">
                      {p.images?.[0] ? (
                        <img src={cl(p.images[0].url, 160)} alt="" className="h-full w-full object-cover" width="80" height="56" />
                      ) : (
                        <FurnitureSvg {...p.model3d} fabric={p.model3d?.defaultFabricId?.hex ? p.model3d.defaultFabricId : undefined} className="h-full w-full p-1" />
                      )}
                    </div>
                  </td>
                  <td className="p-3 font-semibold">
                    <Link to={`/admin/products/${p._id}`} className="hover:text-cobalt">
                      {p.name}
                    </Link>
                  </td>
                  <td className="p-3 text-muted">{p.category?.name || '—'}</td>
                  <td className="p-3">{p.basePrice ? formatINR(p.basePrice) : 'On request'}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {p.isSample && <Badge tone="sample">sample</Badge>}
                      {p.featured && <Badge tone="ok">featured</Badge>}
                      {!p.published && <Badge tone="off">hidden</Badge>}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <Link to={`/admin/products/${p._id}`} className="btn btn-sm btn-paper border-2 border-line">
                        Edit
                      </Link>
                      <button type="button" className="btn btn-sm text-danger" onClick={() => remove(p)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
