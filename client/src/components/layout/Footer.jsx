import { Link } from 'react-router';
import { Logo } from './Logo.jsx';
import { Icon } from '../ui/Icon.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useApi } from '../../lib/useApi.js';
import { telLink, waLink } from '../../lib/whatsapp.js';

export function Footer() {
  const s = useSettings();
  const { data: cats } = useApi('/categories', { critical: false });
  const year = new Date().getFullYear();
  const tel = telLink(s.phone);
  const wa = waLink(s.whatsapp);
  const contact = [
    tel && { href: tel, icon: 'phone', label: s.phone },
    wa && { href: wa, icon: 'whatsapp', label: 'WhatsApp', ext: true },
    s.email && { href: `mailto:${s.email}`, icon: 'mail', label: s.email },
    s.instagram && { href: s.instagram, icon: 'instagram', label: 'Instagram', ext: true },
    s.facebook && { href: s.facebook, icon: 'facebook', label: 'Facebook', ext: true },
  ].filter(Boolean);
  const showrooms = (s.showrooms || []).filter((r) => r.address || r.name);

  return (
    <footer className="on-dark mt-0 bg-navy pb-28 pt-16 text-white lg:pb-14">
      <div className="wrap grid gap-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Logo dark brand={s.brandName || 'Dojana Studio'} />
          {s.tagline && <p className="mt-4 max-w-xs text-sky-pale">{s.tagline}</p>}
          {s.deliveryLine && (
            <p className="mt-4 flex items-start gap-2 text-sky-pale">
              <Icon name="truck" size={20} className="mt-0.5 shrink-0 text-butter" />
              {s.deliveryLine}
            </p>
          )}
        </div>

        {cats?.length > 0 && (
          <nav aria-label="Range">
            <h2 className="eyebrow text-butter">The range</h2>
            <ul className="mt-4 grid gap-1">
              {cats.map((c) => (
                <li key={c._id}>
                  <Link to={`/collections/${c.slug}`} className="inline-flex min-h-10 items-center text-sky-pale hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <nav aria-label="Site">
          <h2 className="eyebrow text-butter">Visit &amp; plan</h2>
          <ul className="mt-4 grid gap-1">
            {[
              ['/build', 'Build your sofa'],
              ['/collections', 'All collections'],
              ['/visit', 'Showrooms & factory'],
              ['/contact', 'Contact'],
              ['/privacy', 'Privacy'],
              ['/terms', 'Terms'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="inline-flex min-h-10 items-center text-sky-pale hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {(contact.length > 0 || showrooms.length > 0) && (
          <div>
            <h2 className="eyebrow text-butter">Get in touch</h2>
            <ul className="mt-4 grid gap-1">
              {contact.map((c) => (
                <li key={c.href}>
                  <a
                    href={c.href}
                    className="inline-flex min-h-10 items-center gap-2.5 text-sky-pale hover:text-white"
                    {...(c.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <Icon name={c.icon} size={18} />
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
            {showrooms.map((r, i) => (
              <p key={i} className="mt-4 text-sm text-sky-pale">
                <strong className="text-white">{r.name || `Showroom ${i + 1}`}</strong>
                {r.address && <span className="block">{r.address}</span>}
              </p>
            ))}
          </div>
        )}
      </div>
      <div className="wrap mt-14 flex flex-col gap-2 border-t border-white/15 pt-6 text-sm text-sky-pale sm:flex-row sm:justify-between">
        <p>
          © {year} {s.legalName || s.brandName || 'Dojana Studio'}
          {s.gstin && <span> · GSTIN {s.gstin}</span>}
        </p>
        <p>Made to measure in Bengaluru.</p>
      </div>
    </footer>
  );
}

export default Footer;
