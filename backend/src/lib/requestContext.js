import { AsyncLocalStorage } from 'node:async_hooks';
import { env } from '../config/env.js';

/* Per-request context, so serializers can build absolute URLs for the host the client actually used
   (e.g. 10.0.2.2 from the Android emulator, localhost from a browser). */
const store = new AsyncLocalStorage();

export const requestContext = (req, _res, next) => store.run({ baseUrl: `${req.protocol}://${req.get('host')}` }, next);

/** Absolute URL for stored media. Cloudinary URLs are already absolute; local ones are "/media/…". */
export function mediaUrl(url) {
  if (!url || /^https?:\/\//.test(url)) return url;
  const base = store.getStore()?.baseUrl || env.PUBLIC_BASE_URL;
  return `${base.replace(/\/$/, '')}${url}`;
}
