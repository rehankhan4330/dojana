import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useEnquiry } from '../../context/EnquiryContext.jsx';

/**
 * Desktop only, once per session, never on /admin: when the cursor leaves through the top
 * of the window, open the enquiry modal with a soft line.
 */
const KEY = 'dj_exit_shown';

export function ExitIntent() {
  const { openEnquiry, isOpen } = useEnquiry();
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname.startsWith('/admin')) return undefined;
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches;
    if (!desktop) return undefined;
    try {
      if (sessionStorage.getItem(KEY)) return undefined;
    } catch {
      return undefined;
    }
    let armed = false;
    const arm = setTimeout(() => (armed = true), 8000); // not in the first seconds

    const onOut = (e) => {
      if (!armed || isOpen) return;
      if (e.relatedTarget || e.toElement) return;
      if (e.clientY > 8) return;
      try {
        if (sessionStorage.getItem(KEY)) return;
        sessionStorage.setItem(KEY, '1');
      } catch {
        return;
      }
      openEnquiry({ intent: 'exit' });
      document.removeEventListener('mouseout', onOut);
    };
    document.addEventListener('mouseout', onOut);
    return () => {
      clearTimeout(arm);
      document.removeEventListener('mouseout', onOut);
    };
  }, [pathname, openEnquiry, isOpen]);

  return null;
}

export default ExitIntent;
