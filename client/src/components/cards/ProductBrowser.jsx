import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api, onApiRetry } from '../../lib/api.js';
import { useApi } from '../../lib/useApi.js';
import { ProductCard, ProductGridSkeleton } from './ProductCard.jsx';
import { MATERIAL_LABELS, MATERIALS } from '../../three/config.js';
import { Icon } from '../ui/Icon.jsx';

const PAGE = 12;

/**
 * Filterable product grid with "Load more". Filters live in the URL.
 * Price filter and price sorting only appear when at least one product has a price.
 */
export function ProductBrowser({ fixedCategory, categories = [] }) {
  const [params, setParams] = useSearchParams();
  const category = fixedCategory || params.get('category') || '';
  const seats = params.get('seats') || '';
  const material = params.get('material') || '';
  const sort = params.get('sort') || 'order';
  const minPrice = params.get('min') || '';
  const maxPrice = params.get('max') || '';

  const { data: priced } = useApi('/products?sort=price_desc&limit=1', { critical: false });
  const pricesExist = Boolean(priced?.items?.length);

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState('loading'); // loading | ready | error | more
  const seq = useRef(0);

  const query = useMemo(() => {
    const q = new URLSearchParams({ limit: String(PAGE) });
    if (category) q.set('category', category);
    if (seats) q.set('seats', seats);
    if (material) q.set('material', material);
    if (pricesExist && sort !== 'order') q.set('sort', sort);
    if (!pricesExist && sort === 'newest') q.set('sort', 'newest');
    if (pricesExist && minPrice) q.set('minPrice', minPrice);
    if (pricesExist && maxPrice) q.set('maxPrice', maxPrice);
    return q.toString();
  }, [category, seats, material, sort, minPrice, maxPrice, pricesExist]);

  const load = async (p, append) => {
    const id = ++seq.current;
    setState(append ? 'more' : 'loading');
    try {
      const res = await api(`/products?${query}&page=${p}`);
      if (id !== seq.current) return;
      setItems((prev) => (append ? [...prev, ...res.items] : res.items));
      setTotal(res.total);
      setPage(p);
      setState('ready');
    } catch {
      if (id === seq.current) setState('error');
    }
  };

  useEffect(() => {
    load(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);
  useEffect(() => onApiRetry(() => load(1, false)));

  const setParam = (k, v) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v);
    else n.delete(k);
    setParams(n, { replace: true, preventScrollReset: true });
  };

  const selectCls = 'field !min-h-12 !rounded-full !py-2 pr-10';

  return (
    <div>
      <form className="flat mb-8 grid gap-4 rounded-[36px] border-2 border-line bg-paper p-5 sm:grid-cols-2 lg:grid-cols-5" onSubmit={(e) => e.preventDefault()} aria-label="Filter products">
        {!fixedCategory && categories.length > 0 && (
          <div>
            <label htmlFor="f-cat" className="label">
              Category
            </label>
            <select id="f-cat" className={selectCls} value={category} onChange={(e) => setParam('category', e.target.value)}>
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c._id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="f-seats" className="label">
            Seats
          </label>
          <select id="f-seats" className={selectCls} value={seats} onChange={(e) => setParam('seats', e.target.value)}>
            <option value="">Any</option>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} seat{n > 1 ? 's' : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-mat" className="label">
            Fabric type
          </label>
          <select id="f-mat" className={selectCls} value={material} onChange={(e) => setParam('material', e.target.value)}>
            <option value="">Any</option>
            {MATERIALS.map((m) => (
              <option key={m} value={m}>
                {MATERIAL_LABELS[m]}
              </option>
            ))}
          </select>
        </div>
        {pricesExist && (
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="f-min" className="label">
                Min ₹
              </label>
              <input id="f-min" className="field !min-h-12 !rounded-full !py-2" inputMode="numeric" value={minPrice} onChange={(e) => setParam('min', e.target.value.replace(/\D/g, '').slice(0, 9))} />
            </div>
            <div>
              <label htmlFor="f-max" className="label">
                Max ₹
              </label>
              <input id="f-max" className="field !min-h-12 !rounded-full !py-2" inputMode="numeric" value={maxPrice} onChange={(e) => setParam('max', e.target.value.replace(/\D/g, '').slice(0, 9))} />
            </div>
          </div>
        )}
        <div>
          <label htmlFor="f-sort" className="label">
            Sort
          </label>
          <select id="f-sort" className={selectCls} value={sort} onChange={(e) => setParam('sort', e.target.value === 'order' ? '' : e.target.value)}>
            <option value="order">Featured</option>
            <option value="newest">Newest</option>
            {pricesExist && <option value="price_asc">Price: low to high</option>}
            {pricesExist && <option value="price_desc">Price: high to low</option>}
          </select>
        </div>
      </form>

      <p className="sr-only-x" aria-live="polite">
        {state === 'ready' ? `${total} products` : ''}
      </p>

      {state === 'loading' && <ProductGridSkeleton count={3} />}
      {state === 'error' && (
        <div className="rounded-[32px] bg-paper p-8 text-center">
          <p className="font-semibold">We couldn&apos;t load the range right now.</p>
          <button type="button" className="btn btn-cobalt mt-4" onClick={() => load(1, false)}>
            <Icon name="retry" size={18} />
            Retry
          </button>
        </div>
      )}
      {(state === 'ready' || state === 'more') && items.length === 0 && (
        <div className="rounded-[32px] bg-paper p-8 text-center">
          <p className="display-sm text-2xl">Nothing matches these filters.</p>
          <p className="mt-2 text-muted">Try fewer filters, or build exactly what you want in the planner.</p>
        </div>
      )}
      {items.length > 0 && state !== 'loading' && (
        <div className="grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))]">
          {items.map((p, i) => (
            <ProductCard key={p._id} product={p} eager={i < 3} />
          ))}
        </div>
      )}
      {items.length > 0 && items.length < total && (
        <div className="mt-10 flex justify-center">
          <button type="button" className="btn btn-lg btn-cobalt" onClick={() => load(page + 1, true)} disabled={state === 'more'}>
            {state === 'more' ? 'Loading…' : `Load more (${total - items.length} more)`}
          </button>
        </div>
      )}
    </div>
  );
}

export default ProductBrowser;
