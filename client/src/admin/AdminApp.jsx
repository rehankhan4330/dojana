import { createContext, lazy, Suspense, useCallback, useContext, useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router';
import { api } from '../lib/api.js';
import { ConfirmProvider, ToastProvider } from './ui.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import Login from './Login.jsx';

const Dashboard = lazy(() => import('./Dashboard.jsx'));
const Leads = lazy(() => import('./Leads.jsx'));
const Products = lazy(() => import('./Products.jsx'));
const ProductEdit = lazy(() => import('./ProductEdit.jsx'));
const Categories = lazy(() => import('./Categories.jsx'));
const Fabrics = lazy(() => import('./Fabrics.jsx'));
const SettingsPage = lazy(() => import('./SettingsPage.jsx'));

const AuthCtx = createContext(null);
export const useAdmin = () => useContext(AuthCtx);

/** Admin API: never triggers the public cold-start overlay; redirects to login on 401. */
export function adminApi(path, opts = {}) {
  return api(`/admin${path}`, { silent: true, retries: opts.method && opts.method !== 'GET' ? 0 : 2, ...opts });
}

const NAV = [
  ['/admin', 'Dashboard', true],
  ['/admin/leads', 'Leads'],
  ['/admin/products', 'Products'],
  ['/admin/categories', 'Categories'],
  ['/admin/fabrics', 'Fabrics'],
  ['/admin/settings', 'Settings'],
];

function Shell({ children }) {
  const { admin, logout } = useAdmin();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <div className="min-h-dvh bg-cream lg:grid lg:grid-cols-[250px_1fr]">
      <a href="#admin-main" className="skip-link">
        Skip to content
      </a>
      <aside className={`${open ? 'block' : 'hidden'} border-b-2 border-line bg-white lg:sticky lg:top-0 lg:block lg:h-dvh lg:border-b-0 lg:border-r-2`}>
        <div className="flex h-full flex-col p-4">
          <p className="display-sm hidden px-3 py-4 text-xl lg:block">
            Dojana <span className="text-cobalt">Admin</span>
          </p>
          <nav aria-label="Admin">
            <ul className="grid gap-1">
              {NAV.map(([to, label, end]) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) => `flex min-h-11 items-center rounded-2xl px-3 font-semibold ${isActive ? 'bg-cobalt text-white' : 'text-ink hover:bg-cream'}`}
                  >
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-2 border-t-2 border-line pt-4 text-sm">
            <p className="truncate px-3 text-muted">{admin?.email}</p>
            <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-2xl px-3 font-semibold hover:bg-cream">
              View website
            </a>
            <button type="button" onClick={logout} className="flex min-h-11 items-center rounded-2xl px-3 text-left font-semibold text-danger hover:bg-cream">
              Log out
            </button>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b-2 border-line bg-white px-4 py-3 lg:hidden">
          <p className="display-sm text-lg">
            Dojana <span className="text-cobalt">Admin</span>
          </p>
          <button type="button" className="btn btn-sm btn-paper border-2 border-line" aria-expanded={open} onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <Icon name={open ? 'close' : 'menu'} size={18} />
          </button>
        </header>
        <main id="admin-main" className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<p className="text-muted">Loading…</p>}>{children}</Suspense>
        </main>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [state, setState] = useState({ checking: true, admin: null, error: '' });
  const navigate = useNavigate();

  const check = useCallback(async () => {
    try {
      const r = await adminApi('/me', { retries: 3, timeout: 30000 });
      setState({ checking: false, admin: r.admin, error: '' });
    } catch (err) {
      setState({
        checking: false,
        admin: null,
        error: err?.status === 401 ? '' : err?.status ? err.message : 'Server is not reachable. It may be waking up — try again in a moment.',
      });
    }
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  const logout = useCallback(async () => {
    try {
      await adminApi('/logout', { method: 'POST' });
    } catch {
      /* ignore */
    }
    setState({ checking: false, admin: null, error: '' });
    navigate('/admin/login');
  }, [navigate]);

  return (
    <AuthCtx.Provider value={{ admin: state.admin, setAdmin: (a) => setState({ checking: false, admin: a, error: '' }), logout, recheck: check }}>
      <title>Admin | Dojana Studio</title>
      <meta name="robots" content="noindex, nofollow" />
      <ToastProvider>
        <ConfirmProvider>
          {state.checking ? (
            <div className="grid min-h-dvh place-items-center bg-cream" aria-busy="true">
              <p className="font-semibold text-muted">Connecting… (the server may take up to a minute to wake up)</p>
            </div>
          ) : (
            <Routes>
              <Route path="login" element={state.admin ? <Navigate to="/admin" replace /> : <Login serverError={state.error} onRetry={check} />} />
              <Route
                path="*"
                element={
                  state.admin ? (
                    <Shell>
                      <Routes>
                        <Route index element={<Dashboard />} />
                        <Route path="leads" element={<Leads />} />
                        <Route path="products" element={<Products />} />
                        <Route path="products/new" element={<ProductEdit />} />
                        <Route path="products/:id" element={<ProductEdit />} />
                        <Route path="categories" element={<Categories />} />
                        <Route path="fabrics" element={<Fabrics />} />
                        <Route path="settings" element={<SettingsPage />} />
                        <Route path="*" element={<Navigate to="/admin" replace />} />
                      </Routes>
                    </Shell>
                  ) : (
                    <Navigate to="/admin/login" replace />
                  )
                }
              />
            </Routes>
          )}
        </ConfirmProvider>
      </ToastProvider>
    </AuthCtx.Provider>
  );
}
