import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Modal } from '../components/ui/Modal.jsx';

/* ---------------- Toasts ---------------- */
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((text, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[90] grid gap-2" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`pop-in rounded-2xl px-4 py-3 font-semibold shadow-lg ${t.kind === 'error' ? 'bg-danger text-white' : 'bg-navy text-white'}`}>
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export const useToast = () => useContext(ToastCtx);

/* ---------------- Confirm ---------------- */
const ConfirmCtx = createContext(async () => false);
export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const confirm = useCallback(
    (message, { title = 'Are you sure?', confirmLabel = 'Delete', danger = true } = {}) =>
      new Promise((resolve) => setState({ message, title, confirmLabel, danger, resolve })),
    []
  );
  const close = (v) => {
    state?.resolve(v);
    setState(null);
  };
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {state && (
        <Modal title={state.title} onClose={() => close(false)}>
          <p className="mt-3 text-muted">{state.message}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" className="btn btn-sm btn-paper border-2 border-line" onClick={() => close(false)} data-autofocus>
              Cancel
            </button>
            <button type="button" className={`btn btn-sm ${state.danger ? 'bg-danger text-white' : 'btn-cobalt'}`} onClick={() => close(true)}>
              {state.confirmLabel}
            </button>
          </div>
        </Modal>
      )}
    </ConfirmCtx.Provider>
  );
}
export const useConfirm = () => useContext(ConfirmCtx);

/* ---------------- Form bits ---------------- */
export function Field({ label, hint, error, children, id }) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p className="mt-1 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}

export function Toggle({ checked, onChange, label, id }) {
  return (
    <label htmlFor={id} className="inline-flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
      <input id={id} type="checkbox" className="peer sr-only-x" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-cobalt peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-cobalt"
      />
      {label}
    </label>
  );
}

export function Card({ children, className = '' }) {
  return <div className={`flat rounded-[28px] border-2 border-line bg-white p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function PageTitle({ children, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="display-sm text-3xl sm:text-4xl">{children}</h1>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Badge({ children, tone = 'muted' }) {
  const tones = {
    muted: 'bg-cream text-ink',
    sample: 'bg-butter text-ink',
    ok: 'bg-sky text-ink',
    off: 'bg-line text-muted',
    new: 'bg-cobalt text-white',
    contacted: 'bg-sky text-ink',
    quoted: 'bg-butter text-ink',
    won: 'bg-navy text-white',
    lost: 'bg-line text-muted',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${tones[tone] || tones.muted}`}>{children}</span>;
}

export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
