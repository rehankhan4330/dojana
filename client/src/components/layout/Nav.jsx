import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { Logo } from './Logo.jsx';
import { Icon } from '../ui/Icon.jsx';
import { useEnquiry } from '../../context/EnquiryContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';

const LINKS = [
  { to: '/build', label: 'Build your sofa' },
  { to: '/collections', label: 'Range' },
  { to: '/visit', label: 'Visit' },
  { to: '/contact', label: 'Contact' },
];

export function Nav() {
  const { openEnquiry } = useEnquiry();
  const s = useSettings();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);

  const linkCls = ({ isActive }) =>
    `inline-flex min-h-11 items-center rounded-full px-4 font-semibold transition-colors ${isActive ? 'bg-ink text-white' : 'text-ink hover:bg-white/70'}`;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <nav aria-label="Main" className="glass mx-auto flex max-w-[1320px] items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 sm:pl-5">
        <Logo brand={s.brandName || 'Dojana Studio'} />
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={linkCls}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-cobalt hidden sm:inline-flex" onClick={() => openEnquiry({ intent: 'consult' })}>
            Free consultation
          </button>
          <button
            type="button"
            className="btn btn-paper !min-h-11 !w-11 !p-0 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </nav>
      {open && (
        <div id="mobile-menu" className="glass modal-in mx-auto mt-2 max-w-[1320px] rounded-[32px] p-3 lg:hidden">
          <ul className="grid gap-1">
            {LINKS.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className={({ isActive }) => `${linkCls({ isActive })} w-full text-lg`}>
                  {l.label}
                </NavLink>
              </li>
            ))}
            <li className="pt-2 sm:hidden">
              <button type="button" className="btn btn-cobalt w-full" onClick={() => openEnquiry({ intent: 'consult' })}>
                Free consultation
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

export default Nav;
