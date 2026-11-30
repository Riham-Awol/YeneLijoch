import { useState } from 'react';
import { useAuth } from '../auth/useAuth.js';
import { LANGUAGES, PERMISSIONS as P } from '../auth/permissions.js';
import { educationService } from '../services/libraryService.js';
import { toApiError } from '../services/apiClient.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextAreaField } from '../components/forms/MoreFields.jsx';

const STYLE = { DRAFT: 'bg-stone-100 text-ink-muted', IN_REVIEW: 'bg-sky-50 text-sky-800', APPROVED: 'bg-brand-50 text-brand-700', REJECTED: 'bg-red-50 text-berbere-600' };

/** Language versions of a quiz or game: what is missing, and the Language Reviewer's decision. */
export function LanguageVersionsPanel({ resource, item, onChanged }) {
  const { can } = useAuth();
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const reviewer = can(P.REVIEW_LANGUAGE);
  const decide = async (lang, decision) => {
    setBusy(true);
    setError(null);
    try {
      onChanged(await educationService.languageDecision(resource, item.id, lang, decision, notes || undefined));
      setNotes('');
    } catch (e) {
      const err = toApiError(e);
      setError(err.details?.length ? `${err.message}: ${err.details.map((d) => d.message).join('; ')}` : err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <h2 className="font-extrabold">Language versions</h2>
      <p className="mt-1 text-sm text-ink-muted">Children see a language only after a Language Reviewer approves it. Otherwise they get the original language.</p>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-berbere-600">{error}</p>}
      <ul className="mt-3 space-y-3">
        {item.languageReport.map((r) => {
          const l = LANGUAGES.find((x) => x.code === r.language);
          return (
            <li key={r.language} className="rounded-xl bg-cream/60 p-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-28 text-sm font-bold" lang={r.language}>{l.native}{r.isOriginal ? ' ★' : ''}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${r.status ? STYLE[r.status] : 'bg-stone-100 text-stone-400'}`}>{r.status ? r.status.toLowerCase().replace('_', ' ') : 'not started'}</span>
                {reviewer && r.exists && r.status !== 'APPROVED' && <Button variant="secondary" disabled={busy || !r.complete} onClick={() => decide(r.language, 'approve')} aria-label={`Approve ${l.label}`}>Approve</Button>}
                {reviewer && r.exists && <Button variant="ghost" disabled={busy || !notes.trim()} onClick={() => decide(r.language, 'reject')} aria-label={`Reject ${l.label}`}>Reject</Button>}
              </div>
              {r.exists && r.missing.length > 0 && <p className="mt-1 text-xs text-ink-muted">Missing: {r.missing.slice(0, 6).join(', ')}{r.missing.length > 6 ? ` +${r.missing.length - 6} more` : ''}</p>}
              {r.reviewNotes && <p className="mt-1 text-xs text-ink-muted">Notes: {r.reviewNotes}</p>}
            </li>
          );
        })}
      </ul>
      {reviewer && <TextAreaField className="mt-3" label="Language review notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} hint="Required to reject." />}
    </Card>
  );
}
