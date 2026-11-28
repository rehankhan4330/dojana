import { Link, useParams } from 'react-router';
import { useApi } from '../lib/useApi.js';
import { Seo, useSiteUrl } from '../components/ui/Seo.jsx';
import { ProductBrowser } from '../components/cards/ProductBrowser.jsx';
import { ACCENT_STYLES } from '../components/cards/CategoryTile.jsx';
import { FurnitureSvg } from '../three/fallback/FurnitureSvg.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { breadcrumbJsonLd } from '../lib/jsonld.js';
import NotFound from './NotFound.jsx';

export default function Category() {
  const { slug } = useParams();
  const { data: cats, loading } = useApi('/categories');
  const site = useSiteUrl();
  const cat = cats?.find((c) => c.slug === slug);

  if (!loading && cats && !cat) return <NotFound />;
  const a = ACCENT_STYLES[cat?.accent] || ACCENT_STYLES.paper;
  const dark = ['cobalt', 'navy'].includes(cat?.accent);
  const m = cat?.sampleModel3d || {};

  return (
    <>
      {cat && (
        <Seo
          title={cat.name}
          description={cat.description || `${cat.name} made to your size and fabric in our Bengaluru factory.`}
          path={`/collections/${cat.slug}`}
          jsonLd={breadcrumbJsonLd(site, [
            { name: 'Home', path: '/' },
            { name: 'Collections', path: '/collections' },
            { name: cat.name, path: `/collections/${cat.slug}` },
          ])}
        />
      )}
      <section className="wrap pt-8">
        <div className={`${a.bg} ${a.text} ${dark ? 'on-dark' : ''} grid min-h-[260px] items-center gap-6 overflow-hidden rounded-[56px] p-8 sm:p-12 md:grid-cols-[1.3fr_1fr]`}>
          <div>
            <nav aria-label="Breadcrumb" className={`text-sm font-semibold ${a.sub}`}>
              <Link to="/collections" className="underline-offset-4 hover:underline">
                Collections
              </Link>{' '}
              /
            </nav>
            <h1 className="display h-page mt-3 break-words">{cat?.name || ' '}</h1>
            {cat?.description && <p className={`mt-4 max-w-xl text-lg ${a.sub}`}>{cat.description}</p>}
          </div>
          {cat && (
            <div className="hidden h-[200px] md:block">
              <FurnitureSvg {...m} fabric={{ hex: m.fabricHex, material: m.material }} pillow={m.pillow || undefined} className="h-full w-full" />
            </div>
          )}
        </div>
      </section>
      <section className="wrap py-12" aria-label="Products">
        {cat && <ProductBrowser fixedCategory={cat.slug} />}
      </section>
      <section className="wrap pb-16">
        <div className="inflate flat flex flex-col items-start justify-between gap-6 rounded-[48px] bg-butter p-8 text-ink sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="display text-4xl sm:text-5xl">Not quite right?</h2>
            <p className="mt-2 text-lg">Build your own: seats, shape, arms, legs and fabric.</p>
          </div>
          <Link to="/build" className="btn btn-lg btn-navy">
            Build your sofa
            <Icon name="arrow" size={20} />
          </Link>
        </div>
      </section>
    </>
  );
}
