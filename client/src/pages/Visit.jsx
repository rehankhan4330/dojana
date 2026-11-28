import { useSettings } from '../context/SettingsContext.jsx';
import { Seo, useSiteUrl } from '../components/ui/Seo.jsx';
import { SectionHead } from '../components/ui/SectionHead.jsx';
import { EnquiryForm } from '../components/enquiry/EnquiryForm.jsx';
import { ContactBlock } from '../components/ContactBlock.jsx';
import { Strip } from '../components/layout/Strip.jsx';
import { VisitPanel } from './Home.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { breadcrumbJsonLd, businessJsonLd } from '../lib/jsonld.js';

export default function Visit() {
  const s = useSettings();
  const site = useSiteUrl();
  const steps = [
    ['Tell us what you need', 'Pick a design, build one in the planner, or just send us your wall size.'],
    ['We plan it with you', 'Size, fabric or leather, legs and finish. We confirm the final price with you.'],
    ['Made in our factory', s.leadTimeLine || 'Usually ready in about 10–15 days.'],
    ['Delivered to you', s.deliveryLine || 'Delivery across Bengaluru. Charge quoted for your area.'],
  ];
  return (
    <>
      <Seo
        title="Showrooms & factory"
        description="Two showrooms near Marathahalli and our own factory in Bengaluru. Visit, sit on our sofas and plan yours with us."
        path="/visit"
        jsonLd={[
          businessJsonLd(s, site),
          breadcrumbJsonLd(site, [
            { name: 'Home', path: '/' },
            { name: 'Visit', path: '/visit' },
          ]),
        ]}
      />
      <section className="wrap pb-6 pt-8">
        <p className="eyebrow text-cobalt">About &amp; showrooms</p>
        <h1 className="display h-page mt-3">Made here. Sat on here.</h1>
        <div className="mt-6 grid gap-6 text-lg text-muted md:grid-cols-2">
          <p>
            {s.brandName || 'Dojana Studio'} makes sofas, L-shapes, recliners, chairs, beds and headboards in our own factory in Bengaluru, a little beyond
            Marathahalli. Mid-range to luxury, in all wood types, and fully customisable: size, shape, fabric or leather, and finish.
          </p>
          <p>
            We have two showrooms about 4–5 km apart near Marathahalli. Come in to sit on our pieces, feel the fabrics and plan the right size for your room.
            {s.factoryNote && s.factoryNote !== 'Our own factory in Bengaluru, a little beyond Marathahalli.' ? ` ${s.factoryNote}` : ''}
          </p>
        </div>
      </section>

      <VisitPanel />

      <section className="wrap py-12" aria-labelledby="delivery-title">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="inflate flat rounded-[44px] bg-butter p-8 text-ink">
            <Icon name="truck" size={34} />
            <h2 id="delivery-title" className="display mt-4 text-4xl">
              Delivery area
            </h2>
            <p className="mt-3 text-lg">{s.deliveryLine}</p>
            {s.priorityRadius && <p className="mt-2 text-lg">{s.priorityRadius}</p>}
          </div>
          <div className="inflate flat rounded-[44px] bg-sky p-8 text-ink">
            <Icon name="clock" size={34} />
            <h2 className="display mt-4 text-4xl">Lead time</h2>
            <p className="mt-3 text-lg">{s.leadTimeLine}</p>
            <p className="mt-2 text-lg">We confirm the timeline for your piece when you order.</p>
          </div>
        </div>
      </section>

      <section className="wrap py-12" aria-labelledby="how-title">
        <SectionHead id="how-title" eyebrow="Custom orders" title="How it works" />
        <ol className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
          {steps.map(([t, d], i) => (
            <li key={t} className="inflate card-tile flat rounded-[40px] border-2 border-line bg-paper p-7">
              <span className="display grid h-12 w-12 place-items-center rounded-full bg-cobalt text-2xl text-white" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="display-sm mt-4 text-2xl">{t}</h3>
              <p className="mt-2 text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <Strip />

      <section className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="enq-title">
        <div>
          <h2 id="enq-title" className="display text-5xl sm:text-6xl">
            Plan a visit
          </h2>
          <p className="mt-4 text-lg text-muted">Send us a note with a day that suits you. We will confirm and share directions.</p>
          <ContactBlock className="mt-8" />
        </div>
        <div className="flat rounded-[48px] bg-paper p-6 sm:p-8">
          <EnquiryForm ctx={{ intent: 'visit' }} submitLabel="Request a call back" />
        </div>
      </section>
    </>
  );
}
