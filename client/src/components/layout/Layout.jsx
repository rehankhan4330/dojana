import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Nav } from './Nav.jsx';
import { Footer } from './Footer.jsx';
import { FloatingWhatsApp, MobileBar } from './FloatingContact.jsx';
import { ColdStartLoader } from './ColdStartLoader.jsx';
import { ConsentBanner } from './ConsentBanner.jsx';
import { ExitIntent } from '../enquiry/ExitIntent.jsx';
import { trackPageView } from '../../lib/tracking.js';

export function Layout() {
  const { pathname, search } = useLocation();

  // Scroll to top on route change (not on query-string changes like configurator state).
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main" tabIndex={-1} key={pathname} className="page-in outline-none" data-search={search ? '1' : undefined}>
        {/* Full-height fallback keeps the footer below the fold while a route chunk loads (no CLS). */}
        <Suspense fallback={<div className="min-h-[110dvh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <FloatingWhatsApp />
      <MobileBar />
      <ColdStartLoader />
      <ConsentBanner />
      <ExitIntent />
    </>
  );
}

export default Layout;
