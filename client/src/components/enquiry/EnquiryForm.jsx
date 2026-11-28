import { useEffect, useId, useRef, useState } from 'react';
import { useSettings } from '../../context/SettingsContext.jsx';
import { buildWaMessage, contextLines, waLink } from '../../lib/whatsapp.js';
import { saveLeadInBackground, submitLead, validateLead } from '../../lib/leads.js';
import { Icon } from '../ui/Icon.jsx';
import { CallButton, WhatsAppButton } from './ContactButtons.jsx';

/**
 * THE single enquiry form used everywhere (modal, /contact, /visit, planner card, product page).
 * Two actions: "Send on WhatsApp" (saves the lead in the background, then opens wa.me)
 * and "Request a call back" (saves the lead, shows success). WhatsApp is hidden when no number is set.
 * Typed values survive errors and modal close (sessionStorage draft).
 */
const DRAFT_KEY = 'dj_enquiry_draft';

function readDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}');
  } catch {
    return {};
  }
}

export function EnquiryForm({ ctx = {}, compact = false, showSummary = true, onSuccess, submitLabel = 'Request a call back', dark = false }) {
  const s = useSettings();
  const uid = useId();
  const [values, setValues] = useState(() => ({ name: '', phone: '', email: '', message: '', website: '', ...readDraft() }));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done | error
  const [errorMsg, setErrorMsg] = useState('');
  const statusRef = useRef(null);
  const hasWa = Boolean(waLink(s.whatsapp));

  useEffect(() => {
    try {
      const { name, phone, email } = values;
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ name, phone, email }));
    } catch {
      /* ignore */
    }
  }, [values]);

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const check = () => {
    const er = validateLead(values);
    setErrors(er);
    if (Object.keys(er).length) {
      const first = Object.keys(er)[0];
      document.getElementById(`${uid}-${first}`)?.focus();
      return false;
    }
    return true;
  };

  const onCallback = async (e) => {
    e?.preventDefault();
    if (status === 'sending' || !check()) return;
    setStatus('sending');
    setErrorMsg('');
    try {
      await submitLead(values, ctx, 'callback');
      setStatus('done');
      setValues((v) => ({ ...v, message: '' }));
      onSuccess?.();
    } catch (err) {
      if (err?.fields) {
        const fe = {};
        for (const [k, m] of Object.entries(err.fields)) fe[k.split('.')[0]] = m;
        setErrors(fe);
      }
      setErrorMsg(err?.network ? "We couldn't reach our server. Your details are still here — please try again." : err?.message || 'Something went wrong.');
      setStatus('error');
    }
  };

  const waText = buildWaMessage({ brandName: s.brandName, name: values.name.trim(), message: values.message.trim(), ctx });

  const onWhatsApp = () => {
    if (!check()) return;
    const href = waLink(s.whatsapp, waText);
    saveLeadInBackground(values, ctx);
    const w = window.open(href, '_blank', 'noopener,noreferrer');
    if (!w) window.location.href = href;
    setStatus('done');
    onSuccess?.();
  };

  useEffect(() => {
    if (status === 'done' || status === 'error') statusRef.current?.focus();
  }, [status]);

  const lines = showSummary ? contextLines(ctx) : [];
  const labelCls = dark ? 'label !text-white' : 'label';

  if (status === 'done') {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="pop-in py-4 text-center outline-none">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-butter text-ink clay-s">
          <Icon name="check" size={30} />
        </div>
        <p className={`display-sm text-2xl ${dark ? 'text-white' : 'text-ink'}`}>Thank you. We&apos;ll call you shortly.</p>
        {hasWa && (
          <div className="mt-5 flex justify-center">
            <WhatsAppButton text={waText} className="btn btn-butter">
              Message us on WhatsApp
            </WhatsAppButton>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onCallback} noValidate className="grid gap-4">
      {lines.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Your enquiry">
          {ctx.fabric?.hex && (
            <li className="chip">
              <span aria-hidden="true" className="h-4 w-4 rounded-full border border-ink/20" style={{ background: ctx.fabric.hex }} />
              {ctx.fabric.name}
            </li>
          )}
          {lines
            .filter((l) => !l.startsWith('Fabric:'))
            .map((l) => (
              <li key={l} className="chip">
                {l.replace(/^Product: /, '')}
              </li>
            ))}
        </ul>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={labelCls}>
            Your name
          </label>
          <input
            id={`${uid}-name`}
            className="field"
            autoComplete="name"
            value={values.name}
            onChange={set('name')}
            maxLength={80}
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${uid}-name-err` : undefined}
            data-autofocus
          />
          {errors.name && (
            <p id={`${uid}-name-err`} className={`mt-1.5 text-sm font-semibold ${dark ? 'text-butter' : 'text-danger'}`}>
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={labelCls}>
            Mobile number
          </label>
          <input
            id={`${uid}-phone`}
            className="field"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            value={values.phone}
            onChange={set('phone')}
            maxLength={20}
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
          />
          {errors.phone && (
            <p id={`${uid}-phone-err`} className={`mt-1.5 text-sm font-semibold ${dark ? 'text-butter' : 'text-danger'}`}>
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      {!compact && (
        <div>
          <label htmlFor={`${uid}-email`} className={labelCls}>
            Email <span className={dark ? 'font-normal text-sky-pale' : 'font-normal text-muted'}>(optional)</span>
          </label>
          <input
            id={`${uid}-email`}
            className="field"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={set('email')}
            maxLength={120}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${uid}-email-err` : undefined}
          />
          {errors.email && (
            <p id={`${uid}-email-err`} className={`mt-1.5 text-sm font-semibold ${dark ? 'text-butter' : 'text-danger'}`}>
              {errors.email}
            </p>
          )}
        </div>
      )}

      <div>
        <label htmlFor={`${uid}-message`} className={labelCls}>
          Message <span className={dark ? 'font-normal text-sky-pale' : 'font-normal text-muted'}>(optional)</span>
        </label>
        <textarea
          id={`${uid}-message`}
          className="field min-h-[96px] resize-y"
          rows={compact ? 2 : 3}
          value={values.message}
          onChange={set('message')}
          maxLength={1000}
          placeholder="Wall size, room, colours you like…"
        />
      </div>

      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {hasWa && (
          <button type="button" onClick={onWhatsApp} className="btn btn-lg btn-butter clay-s flex-1">
            <Icon name="whatsapp" size={22} />
            Send on WhatsApp
          </button>
        )}
        <button type="submit" className={`btn btn-lg flex-1 ${dark ? 'btn-white' : 'btn-cobalt'}`} disabled={status === 'sending'}>
          {status === 'sending' ? (
            <>
              <span className="spin inline-block h-5 w-5 rounded-full border-[3px] border-current border-r-transparent" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              <Icon name="phone" size={18} />
              {submitLabel}
            </>
          )}
        </button>
      </div>

      <p className={`text-sm ${dark ? 'text-sky-pale' : 'text-muted'}`}>We&apos;ll contact you about this enquiry only.</p>

      <div aria-live="polite" ref={statusRef} tabIndex={-1} className="outline-none">
        {status === 'error' && (
          <div className="pop-in rounded-[24px] border-2 border-danger/40 bg-white p-4 text-ink">
            <p className="font-semibold">{errorMsg}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={onCallback} className="btn btn-sm btn-cobalt">
                <Icon name="retry" size={16} />
                Retry
              </button>
              <WhatsAppButton text={waText} className="btn btn-sm btn-butter" iconSize={16}>
                WhatsApp instead
              </WhatsAppButton>
              <CallButton className="btn btn-sm btn-paper" iconSize={16}>
                Call us
              </CallButton>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

export default EnquiryForm;
