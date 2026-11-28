import crypto from 'node:crypto';
import { config } from '../config.js';

const FOLDER = 'dojana';

export function cloudinaryConfigured() {
  const c = config.cloudinary;
  return Boolean(c.cloudName && c.apiKey && c.apiSecret);
}

function sign(params) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(toSign + config.cloudinary.apiSecret).digest('hex');
}

/** Detects jpg / png / webp from the file bytes (not the client-sent MIME type). */
export function sniffImageType(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

export async function uploadImage(buffer, mime, folder = 'products') {
  const { cloudName, apiKey } = config.cloudinary;
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { folder: `${FOLDER}/${folder}`, timestamp };
  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mime }), 'upload');
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', params.folder);
  form.append('signature', sign(params));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) {
    const err = new Error(`Cloudinary upload failed (${res.status})`);
    err.status = 502;
    err.expose = 'Image upload failed. Please try again.';
    throw err;
  }
  const data = await res.json();
  return { url: data.secure_url, publicId: data.public_id, width: data.width, height: data.height };
}

export async function destroyImage(publicId) {
  if (!cloudinaryConfigured() || !publicId || !publicId.startsWith(`${FOLDER}/`)) return false;
  const { cloudName, apiKey } = config.cloudinary;
  const timestamp = Math.floor(Date.now() / 1000);
  const params = { public_id: publicId, timestamp };
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature: sign(params),
  });
  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(15000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
