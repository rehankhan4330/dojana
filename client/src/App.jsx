import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { EnquiryProvider } from './context/EnquiryContext.jsx';
import { Layout } from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';

// Route-level code splitting (Home is in the main chunk for the fastest first paint).
const Collections = lazy(() => import('./pages/Collections.jsx'));
const Category = lazy(() => import('./pages/Category.jsx'));
const Product = lazy(() => import('./pages/Product.jsx'));
const Build = lazy(() => import('./pages/Build.jsx'));
const Visit = lazy(() => import('./pages/Visit.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Privacy = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Terms })));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

function PageFallback() {
  return <div className="min-h-[110dvh]" aria-busy="true" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/admin/*" element={<AdminApp />} />
            <Route
              element={
                <EnquiryProvider>
                  <Layout />
                </EnquiryProvider>
              }
            >
              <Route index element={<Home />} />
              <Route path="collections" element={<Collections />} />
              <Route path="collections/:slug" element={<Category />} />
              <Route path="products/:slug" element={<Product />} />
              <Route path="build" element={<Build />} />
              <Route path="visit" element={<Visit />} />
              <Route path="contact" element={<Contact />} />
              <Route path="privacy" element={<Privacy />} />
              <Route path="terms" element={<Terms />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </SettingsProvider>
    </BrowserRouter>
  );
}
