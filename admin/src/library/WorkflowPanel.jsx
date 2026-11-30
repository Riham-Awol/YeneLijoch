import { useState } from 'react';
import { useAuth } from '../auth/useAuth.js';
import { PERMISSIONS as P } from '../auth/permissions.js';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { ContentStatusBadge } from '../components/data/ContentStatusBadge.jsx';
import { TextAreaField } from '../components/forms/MoreFields.jsx';

const WRITE = { story: P.STORIES_WRITE, education: P.EDUCATION_MANAGE };

/* Mirrors backend/src/lib/workflow.js. The API enforces every rule; this only shows sensible buttons. */
const ACTIONS = [
  { action: 'submit', label: 'Submit for review', from: ['DRAFT'], perm: (k) => WRITE[k] ?? P.CONTENT_WRITE, variant: 'primary' },
  { action: 'approve', label: 'Approve', from: ['IN_REVIEW'], perm: () => P.REVIEW_CULTURAL, variant: 'primary' },
  { action: 'reject', label: 'Send back with notes', from: ['IN_REVIEW', 'APPROVED'], perm: () => P.REVIEW_CULTURAL, variant: 'secondary', needsNotes: true },
  { action: 'publish', label: 'Publish', from: ['APPROVED'], perm: (k) => (k === 'story' ? P.STORIES_PUBLISH : P.CONTENT_PUBLISH), variant: 'primary' },
  { action: 'unpublish', label: 'Unpublish', from: ['PUBLISHED'], perm: (k) => (k === 'story' ? P.STORIES_PUBLISH : P.CONTENT_PUBLISH), variant: 'secondary' },
  { action: 'archive', label: 'Archive', from: ['DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED'], perm: (k) => (k === 'story' ? P.STORIES_PUBLISH : P.CONTENT_PUBLISH), variant: 'danger' },
  { action: 'restore', label: 'Restore to draft', from: ['ARCHIVED'], perm: (k) => WRITE[k] ?? P.CONTENT_WRITE, variant: 'secondary' },
];

const HELP = {
  DRAFT: 'Being written. Not visible to children.',
  IN_REVIEW: 'Waiting for a Cultural Reviewer.',
  APPROVED: 'Reviewed. A publisher can now make it visible to children.',
  PUBLISHED: 'Visible to children. Editing it will send it back to draft for re-review.',
  ARCHIVED: 'Hidden everywhere. Restore it to work on it again.',
};

export function WorkflowPanel({ item, kind = 'content', onAction, busy }) {
  const { can } = useAuth();
  const [notes, setNotes] = useState('');
  const available = ACTIONS.filter((a) => a.from.includes(item.status) && can(a.perm(kind)));

  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-extrabold">Review and publishing</h2>
        <ContentStatusBadge status={item.status} />
      </div>
      <p className="mt-2 text-sm text-ink-muted">{HELP[item.status]}</p>
      {item.reviewNotes && (
        <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm">
          <div className="font-bold text-amber-900">Reviewer notes</div>
          <p className="mt-1 whitespace-pre-wrap text-amber-900">{item.reviewNotes}</p>
        </div>
      )}
      {available.some((a) => a.needsNotes || a.action === 'approve') && (
        <TextAreaField className="mt-4" label="Notes for the team" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} hint="Required when sending back. Optional when approving." />
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {available.map((a) => (
          <Button key={a.action} variant={a.variant} disabled={busy || (a.needsNotes && !notes.trim())} onClick={() => onAction(a.action, notes).then(() => setNotes(''))}>
            {a.label}
          </Button>
        ))}
        {!available.length && <p className="text-sm text-ink-muted">Your role has no actions for this status.</p>}
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-2 text-xs text-ink-muted">
        {item.submittedAt && (<><dt>Submitted</dt><dd>{new Date(item.submittedAt).toLocaleString()}</dd></>)}
        {item.reviewedAt && (<><dt>Reviewed</dt><dd>{new Date(item.reviewedAt).toLocaleString()}</dd></>)}
        {item.publishedAt && (<><dt>Published</dt><dd>{new Date(item.publishedAt).toLocaleString()}</dd></>)}
      </dl>
    </Card>
  );
}
