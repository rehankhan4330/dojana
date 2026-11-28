/** Section title block (display caps + optional eyebrow/sub). Inflates on scroll. */
export function SectionHead({ eyebrow, title, sub, as: Tag = 'h2', align = 'left', dark = false, id, children }) {
  return (
    <div className={`mb-10 flex flex-col gap-4 ${align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={align === 'center' ? 'max-w-3xl' : 'max-w-3xl'}>
        {eyebrow && <p className={`eyebrow mb-3 ${dark ? 'text-butter' : 'text-cobalt'}`}>{eyebrow}</p>}
        <Tag id={id} className={`inflate display h-section ${dark ? 'text-white' : 'text-ink'}`} style={{ transformOrigin: align === 'center' ? '50% 100%' : '0 100%' }}>
          {title}
        </Tag>
        {sub && <p className={`mt-4 max-w-xl text-lg ${dark ? 'text-sky-pale' : 'text-muted'}`}>{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export default SectionHead;
