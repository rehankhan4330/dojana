import { useApi } from '../lib/useApi.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { Seo, useSiteUrl } from '../components/ui/Seo.jsx';
import { CategoryTile } from '../components/cards/CategoryTile.jsx';
import { ProductBrowser } from '../components/cards/ProductBrowser.jsx';
import { breadcrumbJsonLd } from '../lib/jsonld.js';

export default function Collections() {
  const { data: cats } = useApi('/categories');
  const site = useSiteUrl();
  useSettings();
  return (
    <>
      <Seo
        title="Collections"
        description="Browse sofas, L-shapes, recliners, beds, headboards and chairs. Every piece made to your size and fabric in Bengaluru."
        path="/collections"
        jsonLd={breadcrumbJsonLd(site, [
          { name: 'Home', path: '/' },
          { name: 'Collections', path: '/collections' },
        ])}
      />
      <section className="wrap pb-6 pt-10">
        <p className="eyebrow text-cobalt">The range</p>
        <h1 className="display h-page mt-3">Collections</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">Every design can be made in your size, with the fabric or leather and legs you like.</p>
      </section>
      {cats?.length > 0 && (
        <section aria-label="Categories" className="wrap py-8">
          <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))]">
            {cats.map((c) => (
              <CategoryTile key={c._id} category={c} />
            ))}
          </div>
        </section>
      )}
      <section aria-labelledby="all-title" className="wrap py-12">
        <h2 id="all-title" className="display mb-8 text-5xl sm:text-6xl">
          All pieces
        </h2>
        <ProductBrowser categories={cats || []} />
      </section>
    </>
  );
}
