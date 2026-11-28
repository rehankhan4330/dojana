import { Link } from 'react-router';
import { FurnitureSvg } from '../../three/fallback/FurnitureSvg.jsx';
import { useEnquiry } from '../../context/EnquiryContext.jsx';
import { formatINR } from '../../lib/pricing.js';
import { cl, srcSet } from '../../lib/images.js';
import { Icon } from '../ui/Icon.jsx';
import { DEFAULT_FABRIC } from '../../three/config.js';

export function productFabric(p) {
  const f = p?.model3d?.defaultFabricId;
  return f && typeof f === 'object' && f.hex ? f : null;
}

export function PriceTag({ product, className = '' }) {
  if (product.basePrice === null || product.basePrice === undefined) {
    return <p className={`font-bold text-ink ${className}`}>Price on request</p>;
  }
  return (
    <p className={className}>
      <span className="text-lg font-extrabold text-ink">{formatINR(product.basePrice)}</span>
      {product.priceNote && <span className="block text-xs font-medium text-muted">{product.priceNote}</span>}
    </p>
  );
}

export function ProductCard({ product: p, eager = false }) {
  const { openEnquiry } = useEnquiry();
  const fabric = productFabric(p);
  const img = p.images?.[0];
  const m = p.model3d || {};
  const width = p.widthCm;

  return (
    <article className="inflate card-tile flat flex h-full flex-col rounded-[40px] border-2 border-line bg-paper p-4">
      <Link to={`/products/${p.slug}`} className="block rounded-[30px] focus-visible:outline-offset-4" tabIndex={-1} aria-hidden="true">
        <div className="dent relative aspect-[4/3] overflow-hidden rounded-[30px] bg-cream">
          {img ? (
            <img
              src={cl(img.url, 540)}
              srcSet={srcSet(img.url)}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
              alt={img.alt || p.name}
              width="540"
              height="405"
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center p-4 pt-6">
              <FurnitureSvg {...m} fabric={fabric || DEFAULT_FABRIC} title={p.name} className="h-full w-full" />
            </div>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col px-2 pt-4">
        <div className="mb-2 flex flex-wrap gap-2">
          {fabric && (
            <span className="chip !py-1 !text-xs">
              <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full border border-ink/20" style={{ background: fabric.hex }} />
              {fabric.name}
            </span>
          )}
          {width ? (
            <span className="chip !py-1 !text-xs">
              <Icon name="ruler" size={14} />
              {width} cm wide
            </span>
          ) : null}
        </div>
        <h3 className="display-sm text-2xl">
          <Link to={`/products/${p.slug}`} className="hover:text-cobalt">
            {p.name}
          </Link>
        </h3>
        {p.shortDescription && <p className="mt-1 line-clamp-2 text-sm text-muted">{p.shortDescription}</p>}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <PriceTag product={p} />
          <button
            type="button"
            className="btn btn-sm btn-cobalt"
            onClick={() => openEnquiry({ intent: 'product', productId: p._id, productName: p.name, fabric: fabric || undefined })}
            aria-label={`Enquire about ${p.name}`}
          >
            Enquire
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGridSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-[440px] rounded-[40px] border-2 border-line bg-paper/70" />
      ))}
    </div>
  );
}

export default ProductCard;
