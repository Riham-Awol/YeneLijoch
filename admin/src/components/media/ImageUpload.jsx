import { useId, useRef, useState } from 'react';
import { ImageUp, RefreshCw } from 'lucide-react';
import { uploadMedia } from '../../services/mediaService.js';
import { toApiError } from '../../services/apiClient.js';
import { Button } from '../ui/Button.jsx';

/**
 * Upload or replace an illustration. Shows the current image (smallest variant), drag-and-drop,
 * progress and server validation errors. Only uploaded files are allowed — no external image links.
 */
export function ImageUpload({ label, asset, purpose, onUploaded, disabled, aspect = 'aspect-[8/5]', hint }) {
  const input = useRef();
  const id = useId();
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [drag, setDrag] = useState(false);

  async function handle(file) {
    if (!file) return;
    setError(null);
    setProgress(0);
    try {
      const uploaded = await uploadMedia(file, purpose, setProgress);
      onUploaded(uploaded);
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setProgress(null);
    }
  }

  const src = asset?.variants?.['960']?.url || asset?.variants?.['480']?.url || asset?.url;
  return (
    <div>
      <div className="mb-1.5 text-sm font-bold" id={`${id}-label`}>{label}</div>
      <div
        className={`relative grid ${aspect} w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed ${drag ? 'border-brand-500 bg-brand-50' : 'border-line bg-cream'}`}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled) handle(e.dataTransfer.files?.[0]); }}
        aria-labelledby={`${id}-label`}
      >
        {src ? <img src={src} alt={label} className="h-full w-full object-cover" /> : <span className="px-4 text-center text-sm text-ink-muted">Drop an image here, or choose a file</span>}
        {progress !== null && (
          <div className="absolute inset-x-4 bottom-4 h-2 overflow-hidden rounded-full bg-white/80" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-brand-500 transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
        )}
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/avif" className="hidden" aria-label={`${label} file`} onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" icon={asset ? RefreshCw : ImageUp} loading={progress !== null} disabled={disabled} onClick={() => input.current.click()}>
          {asset ? 'Replace image' : 'Upload image'}
        </Button>
        {asset && <span className="text-xs text-ink-muted">{asset.width}×{asset.height} · {Object.keys(asset.variants || {}).length} sizes</span>}
      </div>
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-sm font-semibold text-berbere-600">{error}</p>}
    </div>
  );
}
