import { mkdir, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env.js';

/*
 * Object storage drivers. Both store a file under a key and return a public URL.
 *   local       — files on disk, served by this API at /media (development and tests only)
 *   cloudinary  — Cloudinary (required in production)
 */
export const uploadRoot = () => path.resolve(env.UPLOAD_DIR);

const localDriver = {
  name: 'local',
  async put(key, buffer) {
    const file = path.join(uploadRoot(), key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, buffer);
    return `/media/${key}`; // made absolute per request (see lib/requestContext.js)
  },
  async remove(key) {
    await rm(path.join(uploadRoot(), key), { force: true });
  },
};

let configured = false;
const cloudinaryDriver = {
  name: 'cloudinary',
  configure() {
    if (configured) return;
    cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET, secure: true });
    configured = true;
  },
  async put(key, buffer, { kind }) {
    this.configure();
    const publicId = `${env.CLOUDINARY_FOLDER}/${key.replace(/\.[a-z0-9]+$/i, '')}`;
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { public_id: publicId, resource_type: kind === 'AUDIO' ? 'video' : 'image', overwrite: true },
        (err, res) => (err ? reject(err) : resolve(res)),
      );
      stream.end(buffer);
    });
    return result.secure_url;
  },
  async remove(key, { kind } = {}) {
    this.configure();
    await cloudinary.uploader.destroy(`${env.CLOUDINARY_FOLDER}/${key.replace(/\.[a-z0-9]+$/i, '')}`, { resource_type: kind === 'AUDIO' ? 'video' : 'image' });
  },
};

let override = null;
/** Tests can swap in a fake driver. */
export const setStorageDriver = (d) => { override = d; };
export const storage = () => override || (env.MEDIA_DRIVER === 'cloudinary' ? cloudinaryDriver : localDriver);
