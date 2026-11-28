import { useSettings } from '../context/SettingsContext.jsx';
import { telLink, waLink } from '../lib/whatsapp.js';
import { track } from '../lib/tracking.js';
import { Icon } from './ui/Icon.jsx';

/** Contact items that exist (each hidden when its setting is empty). Returns null if none. */
export function ContactBlock({ className = '' }) {
  const s = useSettings();
  const tel = telLink(s.phone);
  const wa = waLink(s.whatsapp, 'Hi, I have a question about a sofa.');
  const items = [
    tel && { href: tel, icon: 'phone', label: 'Call', value: s.phone, onClick: () => track('Contact', { method: 'call' }) },
    wa && { href: wa, icon: 'whatsapp', label: 'WhatsApp', value: 'Chat with us', ext: true, onClick: () => track('Contact', { method: 'whatsapp' }) },
    s.email && { href: `mailto:${s.email}`, icon: 'mail', label: 'Email', value: s.email },
    s.instagram && { href: s.instagram, icon: 'instagram', label: 'Instagram', value: 'See our work', ext: true },
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <ul className={`grid gap-3 ${className}`}>
      {items.map((it) => (
        <li key={it.href}>
          <a
            href={it.href}
            onClick={it.onClick}
            className="card-tile flat flex min-h-16 items-center gap-4 rounded-[28px] border-2 border-line bg-paper px-5 py-3"
            {...(it.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cobalt text-white">
              <Icon name={it.icon} size={20} />
            </span>
            <span>
              <span className="block text-sm font-semibold text-muted">{it.label}</span>
              <span className="block font-bold text-ink">{it.value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default ContactBlock;
