import { describe, it, expect, vi } from 'vitest';

const uploads = [];
vi.mock('cloudinary', () => ({
  v2: {
    config: vi.fn(),
    uploader: {
      upload_stream: (opts, cb) => ({ end: (buf) => { uploads.push({ opts, bytes: buf.length }); cb(null, { secure_url: `https://res.cloudinary.com/demo/${opts.resource_type}/upload/${opts.public_id}` }); } }),
      destroy: vi.fn(async () => ({ result: 'ok' })),
    },
  },
}));
process.env.MEDIA_DRIVER = 'cloudinary';
process.env.CLOUDINARY_CLOUD_NAME = 'demo';
process.env.CLOUDINARY_API_KEY = 'key';
process.env.CLOUDINARY_API_SECRET = 'secret';

const { storage } = await import('../src/modules/media/storage.js');

describe('Cloudinary storage driver', () => {
  it('uploads images and audio to the right resource type inside the configured folder', async () => {
    const d = storage();
    expect(d.name).toBe('cloudinary');
    const img = await d.put('slide_illustration/abc/w480.webp', Buffer.from('x'), { kind: 'IMAGE' });
    const aud = await d.put('narration/def/audio.mp3', Buffer.from('yy'), { kind: 'AUDIO' });
    expect(img).toBe('https://res.cloudinary.com/demo/image/upload/little-ethiopia/slide_illustration/abc/w480');
    expect(aud).toBe('https://res.cloudinary.com/demo/video/upload/little-ethiopia/narration/def/audio');
    expect(uploads.map((u) => u.opts.resource_type)).toEqual(['image', 'video']);
  });
});
