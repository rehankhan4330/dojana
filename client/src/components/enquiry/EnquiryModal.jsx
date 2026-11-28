import { Modal } from '../ui/Modal.jsx';
import { EnquiryForm } from './EnquiryForm.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';

const COPY = {
  consult: { title: 'Free consultation', line: 'Tell us about your room. We will call you back to plan the right sofa.' },
  product: { title: 'Enquire about this piece', line: 'Share your number and we will call you with details for your size and fabric.' },
  custom: { title: 'Send us your sofa', line: 'We have your configuration. Add your name and number and we will call you.' },
  visit: { title: 'Book a visit', line: 'Tell us when suits you and we will confirm your showroom visit.' },
  exit: { title: 'Not sure yet?', line: "Tell us your wall size and we'll suggest a sofa." },
};

export default function EnquiryModal({ ctx, onClose }) {
  const s = useSettings();
  const c = COPY[ctx.intent] || COPY.consult;
  const showrooms = (s.showrooms || []).filter((r) => r.name || r.address);
  return (
    <Modal title={ctx.heading || c.title} onClose={onClose}>
      <p className="mt-2 mb-5 text-muted">{ctx.line || c.line}</p>
      {ctx.intent === 'visit' && showrooms.length > 0 && (
        <ul className="mb-5 grid gap-2 text-sm">
          {showrooms.map((r, i) => (
            <li key={i} className="rounded-[20px] bg-paper p-3">
              <strong>{r.name || `Showroom ${i + 1}`}</strong>
              {r.address && <span className="block text-muted">{r.address}</span>}
              {r.hours && <span className="block text-muted">{r.hours}</span>}
            </li>
          ))}
        </ul>
      )}
      <EnquiryForm ctx={ctx} compact />
    </Modal>
  );
}
