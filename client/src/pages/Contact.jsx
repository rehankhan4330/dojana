import { useSettings } from '../context/SettingsContext.jsx';
import { Seo } from '../components/ui/Seo.jsx';
import { EnquiryForm } from '../components/enquiry/EnquiryForm.jsx';
import { ContactBlock } from '../components/ContactBlock.jsx';
import { Icon } from '../components/ui/Icon.jsx';

export default function Contact() {
  const s = useSettings();
  const showrooms = (s.showrooms || []).filter((r) => r.name || r.address);
  return (
    <>
      <Seo title="Contact" description="Send us your enquiry or ask for a call back. We make sofas to measure in Bengaluru." path="/contact" />
      <section className="wrap grid gap-10 pb-16 pt-8 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow text-cobalt">Contact</p>
          <h1 className="display h-page mt-3">Talk to us</h1>
          <p className="mt-4 max-w-md text-lg text-muted">Tell us what you are looking for. We will call you back to plan the right piece.</p>
          <ContactBlock className="mt-8" />
          {showrooms.length > 0 && (
            <ul className="mt-6 grid gap-3">
              {showrooms.map((r, i) => (
                <li key={i} className="rounded-[28px] bg-paper p-5 flat">
                  <p className="font-bold">{r.name || `Showroom ${i + 1}`}</p>
                  {r.address && <p className="text-muted">{r.address}</p>}
                  {r.hours && <p className="text-sm text-muted">{r.hours}</p>}
                  {r.mapsUrl && (
                    <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-cobalt">
                      <Icon name="map" size={18} />
                      Directions
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
          {s.deliveryLine && <p className="mt-6 text-muted">{s.deliveryLine}</p>}
        </div>
        <div className="flat h-fit rounded-[48px] bg-paper p-6 sm:p-8">
          <h2 className="display-sm mb-5 text-3xl">Send an enquiry</h2>
          <EnquiryForm ctx={{ intent: 'consult' }} />
        </div>
      </section>
    </>
  );
}
