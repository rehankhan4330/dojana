import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { cl, srcSet } from '../lib/images.js';
import { Icon } from './ui/Icon.jsx';

/** Embla photo gallery with thumbnails and keyboard-accessible controls. */
export function Gallery({ images, name }) {
  const [ref, embla] = useEmblaCarousel({ loop: images.length > 1 });
  const [index, setIndex] = useState(0);

  const onSelect = useCallback(() => embla && setIndex(embla.selectedScrollSnap()), [embla]);
  useEffect(() => {
    if (!embla) return undefined;
    embla.on('select', onSelect);
    return () => embla.off('select', onSelect);
  }, [embla, onSelect]);

  return (
    <div>
      <div className="relative">
        <div ref={ref} className="overflow-hidden rounded-[44px]" aria-roledescription="carousel" aria-label={`${name} photos`}>
          <div className="flex">
            {images.map((img, i) => (
              <div key={img.url} className="aspect-[4/3] min-w-0 flex-[0_0_100%]" aria-roledescription="slide" aria-label={`${i + 1} of ${images.length}`}>
                <img
                  src={cl(img.url, 1080)}
                  srcSet={srcSet(img.url, [540, 720, 1080, 1440])}
                  sizes="(min-width: 1024px) 640px, 100vw"
                  alt={img.alt || `${name} – photo ${i + 1}`}
                  width="1080"
                  height="810"
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : undefined}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
        {images.length > 1 && (
          <>
            <button type="button" className="btn btn-paper absolute left-3 top-1/2 !h-12 !w-12 -translate-y-1/2 !p-0" onClick={() => embla?.scrollPrev()} aria-label="Previous photo">
              <Icon name="arrow" size={20} className="rotate-180" />
            </button>
            <button type="button" className="btn btn-paper absolute right-3 top-1/2 !h-12 !w-12 -translate-y-1/2 !p-0" onClick={() => embla?.scrollNext()} aria-label="Next photo">
              <Icon name="arrow" size={20} />
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => embla?.scrollTo(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={index === i ? 'true' : undefined}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-[16px] border-[3px] ${index === i ? 'border-cobalt' : 'border-transparent'}`}
            >
              <img src={cl(img.url, 160)} alt="" width="80" height="64" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Gallery;
