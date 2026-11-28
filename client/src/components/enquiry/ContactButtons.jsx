import { useSettings } from '../../context/SettingsContext.jsx';
import { telLink, waLink } from '../../lib/whatsapp.js';
import { track } from '../../lib/tracking.js';
import { Icon } from '../ui/Icon.jsx';

/** WhatsApp link built ONLY from Settings.whatsapp. Renders nothing when the number is empty. */
export function WhatsAppButton({ text = '', className = 'btn btn-butter', children = 'WhatsApp us', iconSize = 20, ...rest }) {
  const s = useSettings();
  const href = waLink(s.whatsapp, text);
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={() => track('Contact', { method: 'whatsapp' })} {...rest}>
      <Icon name="whatsapp" size={iconSize} />
      {children}
    </a>
  );
}

export function CallButton({ className = 'btn btn-paper', children = 'Call us', iconSize = 18, phone, ...rest }) {
  const s = useSettings();
  const href = telLink(phone ?? s.phone);
  if (!href) return null;
  return (
    <a href={href} className={className} onClick={() => track('Contact', { method: 'call' })} {...rest}>
      <Icon name="phone" size={iconSize} />
      {children}
    </a>
  );
}
