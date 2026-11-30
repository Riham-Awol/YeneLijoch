import { apiClient } from './apiClient.js';

/** Uploads one file. onProgress(0..1). Returns the media asset. */
export async function uploadMedia(file, purpose, onProgress) {
  const form = new FormData();
  form.append('purpose', purpose);
  form.append('file', file);
  const res = await apiClient.post('/admin/media', form, {
    timeout: 120000,
    onUploadProgress: (e) => e.total && onProgress?.(e.loaded / e.total),
  });
  return res.data.asset;
}
