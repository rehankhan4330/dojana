import { useRef, useState } from 'react';
import { adminApi } from './AdminApp.jsx';
import { useToast } from './ui.jsx';
import { cl } from '../lib/images.js';

const MAX = 8 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Multi-image upload with reorder, alt text and remove. value: [{url, publicId, alt}] */
export function ImageUploader({ value, onChange, folder = 'products', multiple = true }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(0);
  const toast = useToast();

  const upload = async (files) => {
    const list = [...files];
    let next = [...value];
    for (const f of list) {
      if (!TYPES.includes(f.type)) {
        toast(`${f.name}: only JPG, PNG or WebP`, 'error');
        continue;
      }
      if (f.size > MAX) {
        toast(`${f.name}: larger than 8 MB`, 'error');
        continue;
      }
      setBusy((b) => b + 1);
      try {
        const fd = new FormData();
        fd.append('file', f);
        const r = await adminApi(`/upload?folder=${folder}`, { method: 'POST', formData: fd, timeout: 60000 });
        next = multiple ? [...next, { url: r.url, publicId: r.publicId, alt: '' }] : [{ url: r.url, publicId: r.publicId, alt: '' }];
        onChange(next);
      } catch (e) {
        toast(e.message, 'error');
      } finally {
        setBusy((b) => b - 1);
      }
    }
    if (input.current) input.current.value = '';
  };

  const move = (i, d) => {
    const n = [...value];
    const j = i + d;
    if (j < 0 || j >= n.length) return;
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };

  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-3 grid gap-3 sm:grid-cols-2">
          {value.map((img, i) => (
            <li key={img.url} className="flex gap-3 rounded-2xl border-2 border-line p-2">
              <img src={cl(img.url, 200)} alt="" width="96" height="72" className="h-20 w-24 shrink-0 rounded-xl object-cover" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <label className="sr-only-x" htmlFor={`alt-${i}`}>
                  Alt text for image {i + 1}
                </label>
                <input
                  id={`alt-${i}`}
                  className="field !min-h-9 !rounded-xl !px-2 !py-1 text-sm"
                  placeholder="Describe the photo (alt text)"
                  value={img.alt || ''}
                  maxLength={200}
                  onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))}
                />
                <div className="flex gap-1 text-xs">
                  {multiple && (
                    <>
                      <button type="button" className="rounded-lg border border-line px-2 py-1 font-semibold" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">
                        ↑
                      </button>
                      <button type="button" className="rounded-lg border border-line px-2 py-1 font-semibold" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move later">
                        ↓
                      </button>
                    </>
                  )}
                  {i === 0 && multiple && <span className="px-1 py-1 font-semibold text-cobalt">Cover</span>}
                  <button type="button" className="ml-auto rounded-lg px-2 py-1 font-semibold text-danger" onClick={() => onChange(value.filter((_, k) => k !== i))}>
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only-x" id={`up-${folder}`} onChange={(e) => upload(e.target.files)} />
      <label htmlFor={`up-${folder}`} className="btn btn-sm btn-navy cursor-pointer">
        {busy ? `Uploading ${busy}…` : multiple ? '+ Add photos' : value.length ? 'Replace image' : '+ Upload image'}
      </label>
      <p className="mt-1 text-xs text-muted">JPG, PNG or WebP, up to 8 MB each. Removed photos are deleted from storage when you save.</p>
    </div>
  );
}

export default ImageUploader;
