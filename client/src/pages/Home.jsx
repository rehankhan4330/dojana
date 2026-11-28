import { Link } from 'react-router';
import { useSettings } from '../context/SettingsContext.jsx';
import { useEnquiry } from '../context/EnquiryContext.jsx';
import { useApi } from '../lib/useApi.js';
import { buildFaq } from '../lib/faq.js';
import { waLink } from '../lib/whatsapp.js';
import { track } from '../lib/tracking.js';
import { Seo, useSiteUrl } from '../components/ui/Seo.jsx';
import { LetterDrop } from '../components/ui/LetterDrop.jsx';
import { SectionHead } from '../components/ui/SectionHead.jsx';
import { Accordion } from '../components/ui/Accordion.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { SwatchRow } from '../components/ui/Swatch.jsx';
import { SofaStage } from '../three/SofaStage.jsx';
import { CategoryTile } from '../components/cards/CategoryTile.jsx';
import { ProductCard, ProductGridSkeleton } from '../components/cards/ProductCard.jsx';
import { Strip } from '../components/layout/Strip.jsx';
import { EnquiryForm } from '../components/enquiry/EnquiryForm.jsx';
import { useConfigurator, buildQuery } from '../components/configurator/useConfigurator.js';
import { EstimateLine, OptionButton, SeatButton } from '../components/configurator/Parts.jsx';
import { SHAPE_LABELS } from '../three/config.js';
import { businessJsonLd } from '../lib/jsonld.js';

const CHIPS = ['Sofas', 'Recliners', 'Beds', 'Headboards', 'Chairs', 'Any fabric', 'Any wood', 'Any size'];

/* ---------------- 1. Hero ---------------- */
function Hero({ fabric }) {
  const s = useSettings();
  const wa = waLink(s.whatsapp, 'Hi, I would like to plan a sofa.');
  const { openEnquiry } = useEnquiry();
  return (
    <section className="on-dark relative -mt-[76px] overflow-hidden rounded-b-[64px] bg-cobalt pb-16 pt-32 text-white shadow-[inset_0_-14px_30px_rgba(10,15,44,.25),0_30px_60px_-30px_rgba(10,15,44,.6)] sm:pb-20 lg:pt-36">
      {/* Wobbling clay blobs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob-1 clay absolute -left-16 top-24 h-56 w-56 rounded-[45%_55%_60%_40%] bg-cobalt-soft" />
        <div className="blob-2 clay absolute -right-10 top-10 h-40 w-40 rounded-[60%_40%_45%_55%] bg-butter" />
        <div className="blob-3 clay absolute bottom-10 left-[42%] h-24 w-24 rounded-full bg-sky" />
        <div className="blob-2 clay-s absolute bottom-24 left-[8%] hidden h-14 w-14 rounded-full bg-white md:block" />
      </div>

      <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="eyebrow mb-5 inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-butter">Made to measure in Bengaluru</p>
          <LetterDrop text="SIT BIGGER." className="display text-[clamp(4.2rem,15vw,10.5rem)] text-white" />
          <p className="mt-6 max-w-xl text-lg text-sky-pale sm:text-xl">
            Sofas from our own Bengaluru factory. Your size, your fabric, your finish. {s.leadTimeLine || 'Usually ready in about 10–15 days.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/build" className="btn btn-lg btn-butter clay">
              Plan my seating
              <Icon name="arrow" size={20} />
            </Link>
            {wa ? (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-white clay" onClick={() => track('Contact', { method: 'whatsapp' })}>
                <Icon name="whatsapp" size={22} />
                WhatsApp us
              </a>
            ) : (
              <button type="button" className="btn btn-lg btn-white clay" onClick={() => openEnquiry({ intent: 'consult' })}>
                Free consultation
              </button>
            )}
          </div>
        </div>

        {/* Clay-framed 3D stage */}
        <div className="relative">
          <div className="clay relative rounded-[56px] bg-sky p-4 sm:p-6">
            <div className="dent relative overflow-hidden rounded-[44px] bg-sky-pale">
              <div className="breathe">
                <SofaStage
                  config={{ seats: 3, shape: 'straight', arms: 'round', legs: 'wood', legStyle: 'taper' }}
                  fabric={fabric}
                  pillow="#3A55D6"
                  className="aspect-[5/4] w-full"
                  svgClassName="h-[86%] w-[92%]"
                  showHint
                  drop
                  title="A three-seat sofa in butter velvet"
                />
              </div>
              <div aria-hidden="true" className="breathe-shadow pointer-events-none absolute inset-x-[18%] bottom-[6%] h-5 rounded-full bg-ink/30 blur-md" />
            </div>
            {/* Floating glass chip */}
            <div className="glass absolute left-6 top-6 rounded-full px-4 py-2 text-sm font-bold text-ink sm:left-9 sm:top-9">Made in Bengaluru</div>
          </div>
          {/* Pendulum sticker */}
          <div aria-hidden="true" className="pendulum absolute -right-2 -top-10 sm:-right-6">
            <div className="mx-auto h-8 w-1 rounded-full bg-white/70" />
            <div className="clay display grid h-28 w-28 place-items-center rounded-full bg-butter p-3 text-center text-[1.05rem] leading-[0.95] text-ink">
              Made to
              <br />
              measure
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 2. Wave chips ---------------- */
function WaveChips() {
  return (
    <div className="wrap py-10">
      <ul className="flex flex-wrap justify-center gap-3" aria-label="What we make">
        {CHIPS.map((c, i) => (
          <li key={c} className="wave-chip chip flat !px-5 !py-2.5 !text-base" style={{ '--i': i }}>
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- 3. Mini planner teaser ---------------- */
function PlannerTeaser() {
  const cfg = useConfigurator({ preferFabric: 'Cobalt velvet' });
  const { openEnquiry } = useEnquiry();
  return (
    <section aria-labelledby="planner-title" className="wrap py-10">
      <div className="on-dark rounded-[60px] bg-cobalt-deep p-4 sm:p-6 lg:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          {/* Clay panel */}
          <div className="clay rounded-[52px] bg-sky-pale p-6 text-ink sm:p-8">
            <h2 id="planner-title" className="inflate display text-4xl sm:text-6xl">
              How many are sitting?
            </h2>
            <div className="mt-6 grid grid-cols-4 gap-3 sm:max-w-sm" role="group" aria-label="Seats">
              {[1, 2, 3, 4].map((n) => (
                <SeatButton key={n} n={n} selected={cfg.config.seats === n} onClick={() => cfg.update({ seats: n })} />
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3" role="group" aria-label="Shape">
              {['straight', 'lshape'].map((sh) => (
                <OptionButton key={sh} selected={cfg.config.shape === sh} onClick={() => cfg.update({ shape: sh })}>
                  {SHAPE_LABELS[sh]}
                </OptionButton>
              ))}
            </div>
            {cfg.fabrics.length > 0 && (
              <div className="mt-5">
                <SwatchRow fabrics={cfg.fabrics.slice(0, 8)} value={cfg.fabric} onChange={cfg.pickFabric} size="sm" />
              </div>
            )}
            <div className="dent mt-6 rounded-[40px] bg-paper px-3 pt-3">
              <SofaStage
                config={cfg.config}
                fabric={cfg.shownFabric}
                pillow="#F5DB84"
                jellyKey={cfg.jellyKey}
                className="aspect-[16/9] w-full"
                svgClassName="h-[92%] w-[94%]"
                interactive={false}
                title={`${cfg.config.seats}-seat ${SHAPE_LABELS[cfg.config.shape]} sofa`}
              />
            </div>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-muted">Approx. width</p>
                <p className="text-2xl font-extrabold">{cfg.widthCm} cm</p>
              </div>
              <EstimateLine estimate={cfg.estimate} onQuote={() => openEnquiry(cfg.enquiryCtx)} />
              <Link to={`/build?${buildQuery(cfg.config, cfg.fabric)}`} className="btn btn-cobalt">
                Fine-tune in the planner
                <Icon name="arrow" size={18} />
              </Link>
            </div>
          </div>

          {/* Your pick */}
          <div className="flat rounded-[52px] bg-paper p-6 text-ink sm:p-8">
            <p className="eyebrow text-cobalt">Your pick</p>
            <p className="display-sm mt-2 text-3xl">
              {cfg.config.seats}-seat {SHAPE_LABELS[cfg.config.shape].toLowerCase()}
              {cfg.fabric ? `, ${cfg.fabric.name.toLowerCase()}` : ''}
            </p>
            <p className="mt-2 text-muted">Send it to us. We&apos;ll call you to confirm size, fabric and price.</p>
            <div className="mt-6">
              <EnquiryForm ctx={cfg.enquiryCtx} compact showSummary={false} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 4. Range ---------------- */
function Range() {
  const { data: cats, loading } = useApi('/categories');
  if (!loading && !cats?.length) return null;
  return (
    <section aria-labelledby="range-title" className="wrap py-16">
      <SectionHead id="range-title" eyebrow="The range" title="Pick your piece" sub="Every design can be made to your size, in the fabric or leather you like.">
        <Link to="/collections" className="btn btn-paper flat shrink-0">
          See all
          <Icon name="arrow" size={18} />
        </Link>
      </SectionHead>
      <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]">
        {loading && !cats ? Array.from({ length: 3 }, (_, i) => <div key={i} className="h-[320px] rounded-[44px] bg-paper/70" />) : cats.map((c) => <CategoryTile key={c._id} category={c} />)}
      </div>
    </section>
  );
}

/* ---------------- 5. In the showroom now ---------------- */
function ShowroomNow() {
  const { data, loading } = useApi('/products?featured=true&limit=6');
  const items = data?.items || [];
  if (!loading && items.length === 0) return null;
  return (
    <section aria-labelledby="now-title" className="wrap py-16">
      <SectionHead id="now-title" eyebrow="In the showroom now" title="Come sit on these" />
      {loading && !data ? (
        <ProductGridSkeleton count={3} />
      ) : (
        <div className="grid gap-6 [grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))]">
          {items.slice(0, 6).map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- 6. Three taps ---------------- */
const STEPS = [
  { n: '1', t: 'Pick & size it', d: 'Choose a design or build your own. Seats, shape, arms, legs and fabric.', cls: 'bg-butter text-ink', num: 'bg-ink text-butter' },
  { n: '2', t: 'Send it to us', d: 'One tap on WhatsApp or ask for a call back. We confirm size and price with you.', cls: 'bg-sky text-ink', num: 'bg-cobalt text-white' },
  { n: '3', t: 'We build & deliver', d: 'Made in our own Bengaluru factory and delivered to your home.', cls: 'bg-cobalt text-white on-dark', num: 'bg-butter text-ink' },
];
function ThreeTaps() {
  return (
    <section aria-labelledby="taps-title" className="wrap py-16">
      <SectionHead id="taps-title" eyebrow="How it works" title="Three taps to your sofa" align="center" />
      <ol className="grid gap-6 md:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.n} className={`inflate card-tile flat rounded-[44px] p-8 ${s.cls}`}>
            <span className={`display grid h-16 w-16 place-items-center rounded-full text-3xl ${s.num}`} aria-hidden="true">
              {s.n}
            </span>
            <h3 className="display mt-6 text-4xl">{s.t}</h3>
            <p className="mt-3 text-lg opacity-90">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------- 8. Visit ---------------- */
export function VisitPanel() {
  const s = useSettings();
  const { openEnquiry } = useEnquiry();
  const showrooms = (s.showrooms || []).filter((r) => r.name || r.address);
  const maps = (s.mapsLinks || []).filter((m) => m.url);
  return (
    <section aria-labelledby="visit-title" className="wrap py-16">
      <div className="inflate on-dark rounded-[60px] bg-cobalt p-8 text-white sm:p-12">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow text-white">Visit us</p>
            <h2 id="visit-title" className="display h-section mt-3">
              Come sit on it.
            </h2>
            <p className="mt-4 max-w-md text-lg text-sky-pale">
              Two showrooms near Marathahalli and our own factory a little further out. Sit, feel the fabrics, and plan your size with us.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button type="button" className="btn btn-lg btn-butter clay" onClick={() => openEnquiry({ intent: 'visit' })}>
                Book a visit
              </button>
              {maps.map((m, i) => (
                <a key={i} href={m.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  <Icon name="map" size={18} />
                  {m.label || 'Directions'}
                </a>
              ))}
            </div>
          </div>
          {showrooms.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {showrooms.map((r, i) => (
                <div key={i} className="flat rounded-[40px] bg-paper p-6 text-ink">
                  <h3 className="display-sm text-2xl">{r.name || `Showroom ${i + 1}`}</h3>
                  {r.address && <p className="mt-2 text-muted">{r.address}</p>}
                  {r.hours && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                      <Icon name="clock" size={16} />
                      {r.hours}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {r.mapsUrl && (
                      <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-cobalt">
                        <Icon name="map" size={16} />
                        Directions
                      </a>
                    )}
                    {r.phone && (
                      <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="btn btn-sm btn-paper border-2 border-line" onClick={() => track('Contact', { method: 'call' })}>
                        <Icon name="phone" size={16} />
                        Call
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 9. FAQ ---------------- */
export function Faq() {
  const s = useSettings();
  const items = buildFaq(s);
  return (
    <section aria-labelledby="faq-title" className="wrap py-16">
      <SectionHead id="faq-title" eyebrow="Good to know" title="Questions" />
      <div className="max-w-3xl">
        <Accordion items={items} />
      </div>
    </section>
  );
}

export default function Home() {
  const s = useSettings();
  const site = useSiteUrl();
  const { data: fabrics } = useApi('/fabrics', { critical: false });
  const heroFabric = fabrics?.find((f) => /butter/i.test(f.name)) || { name: 'Butter velvet', hex: '#F5DB84', material: 'velvet' };
  const faq = buildFaq(s);

  return (
    <>
      <Seo
        description="Sofas, L-shapes, recliners, beds and chairs made to your size and fabric in our own Bengaluru factory. Plan your seating online and get a free consultation."
        path="/"
        jsonLd={[
          businessJsonLd(s, site),
          { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
        ]}
      />
      <Hero fabric={heroFabric} />
      <WaveChips />
      <PlannerTeaser />
      <Range />
      <ShowroomNow />
      <ThreeTaps />
      <Strip />
      <VisitPanel />
      <Faq />
    </>
  );
}
