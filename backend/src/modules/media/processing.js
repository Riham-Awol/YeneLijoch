import sharp from 'sharp';
import { parseBuffer } from 'music-metadata';
import { ApiError } from '../../utils/ApiError.js';
import { env } from '../../config/env.js';

/** Responsive widths generated for every illustration (never upscaled). */
export const IMAGE_WIDTHS = [480, 960, 1600];

const invalid = (message) => new ApiError(422, 'INVALID_MEDIA', message);

/** Detects the real file type from its first bytes (the file name and browser MIME type are not trusted). */
export function sniff(buf) {
  const hex = buf.subarray(0, 12).toString('hex');
  const ascii = buf.subarray(0, 12).toString('latin1');
  if (hex.startsWith('89504e47')) return { kind: 'IMAGE', mime: 'image/png' };
  if (hex.startsWith('ffd8ff')) return { kind: 'IMAGE', mime: 'image/jpeg' };
  if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP') return { kind: 'IMAGE', mime: 'image/webp' };
  if (ascii.slice(4, 12) === 'ftypavif') return { kind: 'IMAGE', mime: 'image/avif' };
  if (ascii.startsWith('ID3') || (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return { kind: 'AUDIO', mime: 'audio/mpeg' };
  if (ascii.startsWith('OggS')) return { kind: 'AUDIO', mime: 'audio/ogg' };
  if (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WAVE') return { kind: 'AUDIO', mime: 'audio/wav' };
  if (ascii.slice(4, 8) === 'ftyp' && /M4A|mp42|isom|M4B/.test(ascii.slice(8, 12))) return { kind: 'AUDIO', mime: 'audio/mp4' };
  if (hex.startsWith('1a45dfa3')) return { kind: 'AUDIO', mime: 'audio/webm' };
  return null;
}

/**
 * Images: auto-rotate, strip metadata (privacy), convert to WebP, and build 480/960/1600 px variants.
 * Returns { original: {buffer, width, height}, variants: [{key, buffer, width, height}] }.
 */
export async function processImage(buf) {
  if (buf.length > env.MAX_IMAGE_MB * 1024 * 1024) throw invalid(`Images must be smaller than ${env.MAX_IMAGE_MB} MB`);
  let meta;
  try {
    meta = await sharp(buf, { failOn: 'error' }).metadata();
  } catch {
    throw invalid('This image file is damaged or not supported');
  }
  if (!meta.width || !meta.height || meta.width < 200 || meta.height < 200) throw invalid('Images must be at least 200 × 200 pixels');
  if (meta.width * meta.height > 40_000_000) throw invalid('Image is too large (more than 40 megapixels)');

  const base = sharp(buf).rotate();
  const original = await base.clone().webp({ quality: 88 }).toBuffer({ resolveWithObject: true });
  const variants = [];
  for (const w of IMAGE_WIDTHS) {
    if (w >= original.info.width && w !== IMAGE_WIDTHS[0]) continue;
    const out = await base.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    variants.push({ key: String(w), buffer: out.data, width: out.info.width, height: out.info.height });
  }
  return { original: { buffer: original.data, width: original.info.width, height: original.info.height, mime: 'image/webp' }, variants };
}

/** Audio: kept as uploaded (already compressed formats), duration read from the file. */
export async function processAudio(buf, mime) {
  if (buf.length > env.MAX_AUDIO_MB * 1024 * 1024) throw invalid(`Audio must be smaller than ${env.MAX_AUDIO_MB} MB`);
  try {
    const meta = await parseBuffer(buf, { mimeType: mime }, { duration: true });
    const seconds = meta.format.duration;
    if (!seconds || seconds <= 0) throw new Error('no duration');
    if (seconds > 15 * 60) throw invalid('Audio must be shorter than 15 minutes');
    return { durationMs: Math.round(seconds * 1000) };
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw invalid('This audio file is damaged or not supported');
  }
}
