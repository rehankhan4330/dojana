import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import EnquiryModal from '../components/enquiry/EnquiryModal.jsx';

/**
 * Global enquiry modal. Every CTA calls openEnquiry(ctx):
 *   ctx = { intent: 'consult'|'product'|'visit'|'custom'|'exit', heading?, line?,
 *           productId?, productName?, fabric?: {name,hex,material}, config?: {...}, estimate? }
 */
const Ctx = createContext({ openEnquiry: () => {}, closeEnquiry: () => {}, isOpen: false });

export function EnquiryProvider({ children }) {
  const [ctx, setCtx] = useState(null);
  const [returnFocus, setReturnFocus] = useState(null);

  const openEnquiry = useCallback((c = {}) => {
    setReturnFocus(document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setCtx({ intent: 'consult', ...c });
  }, []);

  const closeEnquiry = useCallback(() => {
    setCtx(null);
    // Return focus to the element that opened the modal.
    setTimeout(() => returnFocus?.focus?.(), 0);
  }, [returnFocus]);

  const value = useMemo(() => ({ openEnquiry, closeEnquiry, isOpen: Boolean(ctx) }), [openEnquiry, closeEnquiry, ctx]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {ctx && <EnquiryModal ctx={ctx} onClose={closeEnquiry} />}
    </Ctx.Provider>
  );
}

export function useEnquiry() {
  return useContext(Ctx);
}
