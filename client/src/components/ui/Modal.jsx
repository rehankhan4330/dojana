import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon.jsx';

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Glass dialog: focus trap, Esc to close, scroll lock, returns focus (handled by the opener). */
export function Modal({ title, onClose, children, size = 'md', labelledBy }) {
  const ref = useRef(null);
  const autoId = useId();
  const titleId = labelledBy || `${autoId}-title`;

  useEffect(() => {
    const el = ref.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = el?.querySelector('[data-autofocus]') || el?.querySelector(FOCUSABLE);
    first?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !el) return;
      const items = [...el.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null || n === document.activeElement);
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const width = size === 'lg' ? 'max-w-2xl' : 'max-w-lg';

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-ink/55 fade-in" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`glass modal-in relative max-h-[92dvh] w-full ${width} overflow-y-auto rounded-t-[36px] p-6 sm:rounded-[40px] sm:p-8`}
      >
        <button
          type="button"
          onClick={onClose}
          className="btn btn-sm btn-paper absolute right-4 top-4 !min-h-11 !w-11 !p-0"
          aria-label="Close"
        >
          <Icon name="close" size={18} />
        </button>
        {title && (
          <h2 id={titleId} className="display-sm pr-12 text-2xl sm:text-3xl">
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
