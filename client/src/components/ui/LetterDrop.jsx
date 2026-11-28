/**
 * Letter-drop headline: each letter falls, squashes on landing, rebounds, settles.
 * Screen readers get the plain text via aria-label; the letter spans are aria-hidden.
 */
export function LetterDrop({ text, as: Tag = 'h1', className = '', startIndex = 0 }) {
  const words = String(text).split(' ');
  let i = startIndex;
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {[...w].map((ch, ci) => (
            <span key={ci} className="drop-letter" style={{ '--i': i++ }}>
              {ch}
            </span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}

export default LetterDrop;
