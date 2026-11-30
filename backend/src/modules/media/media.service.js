import { randomUUID } from 'node:crypto';
import { prisma } from '../../lib/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { processAudio, processImage, sniff } from './processing.js';
import { storage } from './storage.js';
import { mediaUrl } from '../../lib/requestContext.js';

const EXT = { 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/mp4': 'm4a', 'audio/webm': 'webm' };
const IMAGE_PURPOSES = ['STORY_COVER', 'SLIDE_ILLUSTRATION', 'CHARACTER_REFERENCE', 'VOCABULARY', 'ACTIVITY', 'GENERAL'];
const AUDIO_PURPOSES = ['NARRATION', 'VOCABULARY', 'ACTIVITY', 'GENERAL'];

/** Validates, processes and stores an upload. Returns the MediaAsset row. */
export async function storeUpload({ buffer, originalName, purpose, uploadedById }) {
  const type = sniff(buffer);
  if (!type) throw new ApiError(422, 'INVALID_MEDIA', 'Upload a PNG, JPEG, WebP or AVIF image, or an MP3, M4A, OGG, WAV or WebM audio file');
  const allowed = type.kind === 'IMAGE' ? IMAGE_PURPOSES : AUDIO_PURPOSES;
  if (!allowed.includes(purpose)) throw new ApiError(422, 'INVALID_MEDIA', `A ${type.kind.toLowerCase()} cannot be used as ${purpose.toLowerCase().replace('_', ' ')}`);

  const id = randomUUID();
  const driver = storage();
  const folder = `${purpose.toLowerCase()}/${id}`;

  if (type.kind === 'IMAGE') {
    const { original, variants } = await processImage(buffer);
    const url = await driver.put(`${folder}/original.webp`, original.buffer, { kind: 'IMAGE' });
    const variantMap = {};
    for (const v of variants) {
      variantMap[v.key] = { url: await driver.put(`${folder}/w${v.key}.webp`, v.buffer, { kind: 'IMAGE' }), width: v.width, height: v.height, bytes: v.buffer.length };
    }
    return prisma.mediaAsset.create({
      data: { id, kind: 'IMAGE', purpose, driver: driver.name, storageKey: folder, url, mimeType: original.mime, bytes: original.buffer.length, width: original.width, height: original.height, variants: variantMap, originalName: originalName?.slice(0, 255), uploadedById },
    });
  }

  const { durationMs } = await processAudio(buffer, type.mime);
  const key = `${folder}/audio.${EXT[type.mime]}`;
  const url = await driver.put(key, buffer, { kind: 'AUDIO' });
  return prisma.mediaAsset.create({
    data: { id, kind: 'AUDIO', purpose, driver: driver.name, storageKey: key, url, mimeType: type.mime, bytes: buffer.length, durationMs, originalName: originalName?.slice(0, 255), uploadedById },
  });
}

const absVariants = (v) => Object.fromEntries(Object.entries(v || {}).map(([k, x]) => [k, { ...x, url: mediaUrl(x.url) }]));

export const publicMedia = (m) =>
  m
    ? { id: m.id, kind: m.kind, purpose: m.purpose, url: mediaUrl(m.url), mimeType: m.mimeType, width: m.width, height: m.height, durationMs: m.durationMs, bytes: m.bytes, variants: absVariants(m.variants), originalName: m.originalName, createdAt: m.createdAt, archivedAt: m.archivedAt }
    : null;

/** Compact form for children's apps: only what is needed to pick the right size. */
export const imageForApp = (m) =>
  m && !m.archivedAt ? { url: mediaUrl(m.url), width: m.width, height: m.height, variants: Object.fromEntries(Object.entries(m.variants || {}).map(([k, v]) => [k, mediaUrl(v.url)])) } : null;

export async function assertMedia(id, { kind, field }) {
  if (!id) return null;
  const m = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!m || m.archivedAt || (kind && m.kind !== kind)) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Some fields are invalid', [{ field, message: kind === 'AUDIO' ? 'Choose an uploaded audio file' : 'Choose an uploaded image' }]);
  }
  return m;
}
