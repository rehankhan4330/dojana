import { useState } from 'react';
import { useNavigate } from 'react-router';
import { adminApi, useAdmin } from './AdminApp.jsx';

export default function Login({ serverError, onRetry }) {
  const { setAdmin } = useAdmin();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await adminApi('/login', { method: 'POST', body: { email, password }, retries: 1, timeout: 45000 });
      setAdmin(r.admin);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err?.network ? 'Server is not reachable. Please try again in a moment.' : err?.message || 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-cream p-4">
      <form onSubmit={submit} className="flat w-full max-w-sm rounded-[36px] border-2 border-line bg-white p-8" noValidate>
        <h1 className="display-sm text-3xl">
          Dojana <span className="text-cobalt">Admin</span>
        </h1>
        {serverError && (
          <div className="mt-4 rounded-2xl bg-butter p-3 text-sm font-semibold">
            {serverError}{' '}
            <button type="button" className="underline" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}
        <div className="mt-6 grid gap-4">
          <div>
            <label htmlFor="a-email" className="label">
              Email
            </label>
            <input id="a-email" type="email" autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label htmlFor="a-pass" className="label">
              Password
            </label>
            <input id="a-pass" type="password" autoComplete="current-password" className="field" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div aria-live="polite">{error && <p className="text-sm font-semibold text-danger">{error}</p>}</div>
          <button type="submit" className="btn btn-cobalt w-full" disabled={busy || !email || !password}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </div>
      </form>
    </main>
  );
}
