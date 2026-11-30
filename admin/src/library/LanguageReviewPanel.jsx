import { useState } from 'react';
import { useAuth } from '../auth/useAuth.js';
import { LANGUAGES, PERMISSIONS as P } from '../auth/permissions.js';
import { libraryService } from '../services/libraryService.js';
import { toApiError } from '../services/apiClient.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { TextAreaField } from '../components/forms/MoreFields.jsx';

const STYLE = { DRAFT: 'bg-stone-100 text-ink-muted', IN_REVIEW: 'bg-sky-50 text-sky-800', APPROVED: 'bg-brand-50 text-brand-700', REJECTED: 'bg-red-50 text-berbere-600' };

/** Per-language review (cultural facts, vocabulary). Children only see approved language versions. */
export function LanguageReviewPanel({ service = libraryService, resource, item, onChanged }) {
  const { can } = useAuth();
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const decide = async (lang, decision) => {
    setBusy(true);
    setError(null);
    try {
      onChanged(await service.languageDecision(resource, item.id, lang, decision, notes || undefined));
      setNotes('');
    } catch (e) {
      setError(toApiError(e).message);
    } finally {
      setBusy(false);
    }
  };
  const reviewer = can(P.REVIEW_LANGUAGE);
  return (
    <Card>
      <h2 className="font-extrabold">Language versions</h2>
      <p className="mt-1 text-sm text-ink-muted">Each language is checked by a Language Reviewer. Children only see approved languages.</p>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-berbere-600">{error}</p>}
      <ul className="mt-3 space-y-3">
        {LANGUAGES.map((l) => {
          const status = item.languageStatus?.[l.code];
          return (
            <li key={l.code} className="flex flex-wrap items-center gap-2">
              <span className="w-28 text-sm font-bold" lang={l.code}>{l.native}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${status ? STYLE[status] : 'bg-stone-100 text-stone-400'}`}>{status ? status.toLowerCase().replace('_', ' ') : 'missing'}</span>
              {reviewer && status && status !== 'APPROVED' && (
                <Button variant="secondary" disabled={busy} onClick={() => decide(l.code, 'approve')} aria-label={`Approve ${l.label}`}>Approve</Button>
              )}
              {reviewer && status && (
                <Button variant="ghost" disabled={busy || !notes.trim()} onClick={() => decide(l.code, 'reject')} aria-label={`Reject ${l.label}`}>Reject</Button>
              )}
            </li>
          );
        })}
      </ul>
      {reviewer && <TextAreaField className="mt-3" label="Language review notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} hint="Required to reject." />}
    </Card>
  );
}
