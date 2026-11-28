import { useId, useState } from 'react';
import { Icon } from './Icon.jsx';

/** Flat accordion. items: [{ q, a }] */
export function Accordion({ items }) {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <div className="grid gap-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        const id = `${base}-${i}`;
        return (
          <div key={it.q} className="flat rounded-[28px] border-2 border-line bg-paper">
            <h3>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-lg font-bold"
                aria-expanded={isOpen}
                aria-controls={`${id}-panel`}
                id={`${id}-btn`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {it.q}
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
                  <Icon name="chevron" size={18} />
                </span>
              </button>
            </h3>
            <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`} hidden={!isOpen} className="px-6 pb-6 text-muted">
              {it.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Accordion;
