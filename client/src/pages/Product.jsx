import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useApi } from '../lib/useApi.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { useEnquiry } from '../context/EnquiryContext.jsx';
import { Seo, useSiteUrl } from '../components/ui/Seo.jsx';
import { Gallery } from '../components/Gallery.jsx';
import { SofaStage } from '../three/SofaStage.jsx';
import { SwatchRow } from '../components/ui/Swatch.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { PriceTag, ProductCard } from '../components/cards/ProductCard.jsx';
import { WhatsAppButton } from '../components/enquiry/ContactButtons.jsx';
import { buildWaMessage } from '../lib/whatsapp.js';
import { track } from '../lib/tracking.js';
import { breadcrumbJsonLd, productJsonLd } from '../lib/jsonld.js';
import { cl } from '../lib/images.js';
import { DEFAULT_FABRIC, MATERIAL_LABELS, isSofaKind } from '../three/config.js';
import NotFound from './NotFound.jsx';

export default function Product() {
  const { slug } = useParams();
  const s = useSettings();
  const site = useSiteUrl();
  const { openEnquiry } = useEnquiry();
  const { data: p, error, loading } = useApi(`/products/${slug}`);
  const { data: related } = useApi(p?.category?.slug ? `/products?category=${p.category.slug}&exclude=${slug}&limit=3` : null, { critical: false });

  const fabrics = useMemo(() => p?.fabrics || [], [p]);
  const defaultFabric = p?.model3d?.defaultFabricId && typeof p.model3d.defaultFabricId === 'object' ? p.model3d.defaultFabricId : null;
  const [fabric, setFabric] = useState(null);
  const shown = fabric || defaultFabric || fabrics[0] || null;
  const hasPhotos = Boolean(p?.images?.length);
  // Only sofa kinds have a 3D model; others show photos (if any) or the illustration, no toggle.
  const has3d = isSofaKind(p?.model3d);
  const [view, setView] = useState(null); // 'photos' | '3d'
  const activeView = has3d ? view || (hasPhotos ? 'photos' : '3d') : hasPhotos ? 'photos' : '3d';

  useEffect(() => {
    setFabric(null);
    setView(null);
  }, [slug]);

  useEffect(() => {
    if (p?._id) track('ViewContent', { content_name: p.name, content_ids: [p._id], content_type: 'product' });
  }, [p?._id, p?.name]);

  if (error?.status === 404) return <NotFound />;
  if (loading && !p) return <div className="wrap min-h-[80vh] pt-10" aria-busy="true" />;
  if (!p) return <div className="wrap min-h-[60vh] pt-10" />;

  const m = p.model3d || {};
  const ctx = {
    intent: 'product',
    productId: p._id,
    productName: p.name,
    fabric: shown ? { name: shown.name, hex: shown.hex, material: shown.material } : undefined,
  };
  const waText = buildWaMessage({ brandName: s.brandName, ctx });
  const specs = [
    ...(p.sizeLabel ? [{ label: 'Size', value: p.sizeLabel }] : []),
    ...(p.seats ? [{ label: 'Seats', value: String(p.seats) }] : []),
    ...(p.specs || []).filter((x) => !(p.sizeLabel && x.label.toLowerCase() === 'size')),
  ];

  return (
    <>
      <Seo
        title={p.name}
        description={p.shortDescription || `${p.name}, made to your size and fabric in Bengaluru.`}
        path={`/products/${p.slug}`}
        type="product"
        image={hasPhotos ? cl(p.images[0].url, 1200) : undefined}
        jsonLd={[
          productJsonLd(p, site, s),
          breadcrumbJsonLd(site, [
            { name: 'Home', path: '/' },
            ...(p.category ? [{ name: p.category.name, path: `/collections/${p.category.slug}` }] : [{ name: 'Collections', path: '/collections' }]),
            { name: p.name, path: `/products/${p.slug}` },
          ]),
        ]}
      />

      <section className="wrap grid gap-10 pb-12 pt-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          {hasPhotos && has3d && (
            <div className="mb-4 inline-flex rounded-full bg-paper p-1.5 flat" role="group" aria-label="View">
              {[
                ['photos', 'Photos'],
                ['3d', '3D view'],
              ].map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={activeView === k}
                  onClick={() => setView(k)}
                  className={`min-h-11 rounded-full px-5 font-bold ${activeView === k ? 'bg-cobalt text-white' : 'text-ink'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {activeView === 'photos' && hasPhotos ? (
            <Gallery images={p.images} name={p.name} />
          ) : (
            <div className="clay rounded-[52px] bg-sky p-4">
              <div className="dent overflow-hidden rounded-[40px] bg-sky-pale">
                <SofaStage
                  config={m}
                  fabric={shown || DEFAULT_FABRIC}
                  pillow={m.pillow}
                  headrest={m.headrest}
                  jellyKey={shown?.hex}
                  className="aspect-[4/3] w-full"
                  svgClassName="h-[88%] w-[92%]"
                  showHint={has3d}
                  title={`${p.name}${shown ? ` in ${shown.name}` : ''}`}
                />
              </div>
            </div>
          )}
        </div>

        <div>
          <nav aria-label="Breadcrumb" className="text-sm font-semibold text-muted">
            <Link to="/collections" className="hover:underline">
              Collections
            </Link>
            {p.category && (
              <>
                {' / '}
                <Link to={`/collections/${p.category.slug}`} className="hover:underline">
                  {p.category.name}
                </Link>
              </>
            )}
          </nav>
          <h1 className="display h-section mt-3 break-words">{p.name}</h1>
          {p.shortDescription && <p className="mt-4 text-lg text-muted">{p.shortDescription}</p>}
          <PriceTag product={p} className="mt-5 [&>span:first-child]:text-3xl" />

          {fabrics.length > 0 && (
            <div className="mt-7">
              <p className="label">
                Fabric: <span className="font-normal">{shown?.name}</span>
                {shown?.material && <span className="font-normal text-muted"> · {MATERIAL_LABELS[shown.material]}</span>}
              </p>
              <SwatchRow
                fabrics={fabrics}
                value={shown}
                onChange={(f) => {
                  setFabric(f);
                  if (hasPhotos && has3d) setView('3d');
                }}
              />
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" className="btn btn-lg btn-cobalt flex-1" onClick={() => openEnquiry(ctx)}>
              Enquire about this
            </button>
            <WhatsAppButton text={waText} className="btn btn-lg btn-butter flex-1">
              WhatsApp
            </WhatsAppButton>
          </div>

          <ul className="mt-7 grid gap-3">
            {s.deliveryLine && (
              <li className="flex items-start gap-3 text-ink">
                <Icon name="truck" size={22} className="mt-0.5 shrink-0 text-cobalt" />
                {s.deliveryLine}
              </li>
            )}
            {s.leadTimeLine && (
              <li className="flex items-start gap-3 text-ink">
                <Icon name="clock" size={22} className="mt-0.5 shrink-0 text-cobalt" />
                {s.leadTimeLine}
              </li>
            )}
            <li className="flex items-start gap-3 text-ink">
              <Icon name="ruler" size={22} className="mt-0.5 shrink-0 text-cobalt" />
              Size, fabric, legs and finish can be changed for you.
            </li>
          </ul>

          {specs.length > 0 && (
            <table className="mt-8 w-full overflow-hidden rounded-[28px] bg-paper text-left flat">
              <caption className="sr-only-x">Specifications</caption>
              <tbody>
                {specs.map((sp, i) => (
                  <tr key={`${sp.label}-${i}`} className="border-b border-line last:border-0">
                    <th scope="row" className="w-2/5 px-5 py-3.5 font-semibold text-muted">
                      {sp.label}
                    </th>
                    <td className="px-5 py-3.5">{sp.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {p.description && p.description !== p.shortDescription && (
        <section className="wrap pb-10" aria-labelledby="about-title">
          <h2 id="about-title" className="display text-4xl">
            About this piece
          </h2>
          <p className="mt-4 max-w-3xl whitespace-pre-line text-lg text-muted">{p.description}</p>
        </section>
      )}

      {related?.items?.length > 0 && (
        <section className="wrap py-12" aria-labelledby="rel-title">
          <h2 id="rel-title" className="display mb-8 text-5xl">
            You may also like
          </h2>
          <div className="grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr))]">
            {related.items.map((r) => (
              <ProductCard key={r._id} product={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
