import { useSettings } from '../../context/SettingsContext.jsx';
import { useEnquiry } from '../../context/EnquiryContext.jsx';
import { telLink, waLink } from '../../lib/whatsapp.js';
import { track } from '../../lib/tracking.js';
import { Icon } from '../ui/Icon.jsx';

const WA_HELLO = 'Hi, I have a question about a sofa.';

/** Desktop: floating butter WhatsApp button with a pulsing ring (hidden when no number). */
export function FloatingWhatsApp() {
  const s = useSettings();
  const href = waLink(s.whatsapp, WA_HELLO);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => track('Contact', { method: 'whatsapp' })}
      className="squish fixed bottom-7 right-7 z-40 hidden h-16 w-16 place-items-center rounded-full bg-butter text-ink clay lg:grid"
    >
      <span aria-hidden="true" className="ring-pulse absolute inset-0 rounded-full border-4 border-butter" />
      <Icon name="whatsapp" size={30} />
    </a>
  );
}

/** Mobile: sticky glass bar — Call / WhatsApp / Free consultation (missing ones hidden). */
export function MobileBar() {
  const s = useSettings();
  const { openEnquiry } = useEnquiry();
  const tel = telLink(s.phone);
  const wa = waLink(s.whatsapp, WA_HELLO);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">
      <div className="glass mx-auto flex max-w-md items-center gap-2 rounded-full p-2">
        {tel && (
          <a href={tel} onClick={() => track('Contact', { method: 'call' })} className="btn btn-paper btn-sm flex-1" aria-label="Call us">
            <Icon name="phone" size={18} />
            Call
          </a>
        )}
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track('Contact', { method: 'whatsapp' })}
            className="btn btn-butter btn-sm flex-1"
            aria-label="WhatsApp us"
          >
            <Icon name="whatsapp" size={18} />
            WhatsApp
          </a>
        )}
        <button type="button" className="btn btn-cobalt btn-sm flex-[1.4]" onClick={() => openEnquiry({ intent: 'consult' })}>
          Free consultation
        </button>
      </div>
    </div>
  );
}
