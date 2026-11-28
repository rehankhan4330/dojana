/** Bengaluru strip: navy band, butter display text, slow continuous scroll. Decorative. */
export function Strip() {
  const phrase = 'Built here ✦ Delivered across Bengaluru ✦ ';
  const half = phrase.repeat(4);
  return (
    <div aria-hidden="true" className="overflow-hidden bg-navy py-5 sm:py-7">
      <div className="marquee-track flex w-max whitespace-nowrap">
        <span className="display pr-4 text-4xl text-butter sm:text-6xl">{half}</span>
        <span className="display pr-4 text-4xl text-butter sm:text-6xl">{half}</span>
      </div>
    </div>
  );
}

export default Strip;
