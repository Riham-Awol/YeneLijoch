import { useRef, useState } from 'react';
import { Mic, Trash2 } from 'lucide-react';
import { uploadMedia } from '../../services/mediaService.js';
import { toApiError } from '../../services/apiClient.js';
import { Button } from '../ui/Button.jsx';

/** Upload / replace / remove an audio track (narration, pronunciation, sounds), with an in-page player to preview it. */
export function AudioUpload({ label, asset, onUploaded, onRemove, disabled, purpose = 'NARRATION' }) {
  const input = useRef();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handle(file) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      await onUploaded(await uploadMedia(file, purpose));
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {asset ? (
        <audio controls preload="none" src={asset.url} aria-label={`${label} preview`} className="h-9 max-w-full" />
      ) : (
        <span className="text-xs font-bold text-ink-muted">No audio</span>
      )}
      {asset?.durationMs && <span className="text-xs text-ink-muted">{(asset.durationMs / 1000).toFixed(1)} s</span>}
      <input ref={input} type="file" accept="audio/mpeg,audio/mp4,audio/ogg,audio/wav,audio/webm,.mp3,.m4a,.ogg,.wav,.webm" className="hidden" aria-label={`${label} file`} onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ''; }} />
      {!disabled && (
        <>
          <Button type="button" variant="secondary" icon={Mic} loading={busy} onClick={() => input.current.click()}>{asset ? 'Replace audio' : 'Upload audio'}</Button>
          {asset && <Button type="button" variant="ghost" icon={Trash2} aria-label={`Remove ${label}`} onClick={onRemove} />}
        </>
      )}
      {error && <p role="alert" className="w-full text-sm font-semibold text-berbere-600">{error}</p>}
    </div>
  );
}
