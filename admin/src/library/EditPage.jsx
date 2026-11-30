import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, ArchiveRestore, ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { libraryService } from '../services/libraryService.js';
import { toApiError } from '../services/apiClient.js';
import { useAuth } from '../auth/useAuth.js';
import { Button } from '../components/ui/Button.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { Tag } from '../components/data/ContentStatusBadge.jsx';
import { WorkflowPanel } from './WorkflowPanel.jsx';

/**
 * Loads an item (or starts a new one), renders the resource form and handles save, archive and workflow.
 * renderForm({ item, onSubmit, readOnly }) → the form. onSubmit(body) returns a promise; throws API errors.
 */
export function EditPage({ resource, basePath, titleNew, titleEdit, writePermission, archivable = true, editorial = false, renderForm, renderSide }) {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { can } = useAuth();
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const query = useQuery({ queryKey: ['library', resource, 'item', id], queryFn: () => libraryService.get(resource, id), enabled: !isNew });
  const item = query.data;
  const readOnly = !can(writePermission) || item?.status === 'ARCHIVED';

  const refresh = (next) => {
    queryClient.setQueryData(['library', resource, 'item', next.id], next);
    queryClient.invalidateQueries({ queryKey: ['library', resource], exact: false });
    queryClient.invalidateQueries({ queryKey: ['lookup'] });
  };

  const onSubmit = async (body) => {
    setError(null);
    setSaved(false);
    const next = isNew ? await libraryService.create(resource, body) : await libraryService.update(resource, id, body);
    refresh(next);
    setSaved(true);
    if (isNew) navigate(`${basePath}/${next.id}`, { replace: true });
    return next;
  };

  const act = useMutation({
    mutationFn: ({ action, notes }) =>
      action === 'archive' && !editorial ? libraryService.archive(resource, id) : action === 'restore' && !editorial ? libraryService.restore(resource, id) : libraryService.action(resource, id, action, notes),
    onMutate: () => setError(null),
    onSuccess: refresh,
    onError: (e) => setError(toApiError(e)),
  });

  if (!isNew && query.isLoading) return <p className="text-ink-muted">Loading…</p>;
  if (!isNew && query.isError) return <FormAlert>{toApiError(query.error).message}</FormAlert>;

  return (
    <>
      <Link to={basePath} className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft className="size-4" /> Back to list</Link>
      <PageHeader
        title={isNew ? titleNew : titleEdit(item)}
        actions={
          !isNew && archivable && !editorial && can(writePermission) && (
            item.archivedAt ? (
              <Button variant="secondary" icon={ArchiveRestore} loading={act.isPending} onClick={() => act.mutate({ action: 'restore' })}>Restore</Button>
            ) : (
              <Button variant="danger" icon={Archive} loading={act.isPending} onClick={() => act.mutate({ action: 'archive' })}>Archive</Button>
            )
          )
        }
      />
      {item?.archivedAt && <div className="mb-4"><Tag tone="archived">Archived — hidden from children and pickers</Tag></div>}
      {item?.isSample && <div className="mb-4"><Tag tone="sample">Sample content — must be reviewed before release</Tag></div>}
      {error && <div className="mb-4"><FormAlert>{error.message}{error.details?.length ? `: ${error.details.map((d) => d.message).join('; ')}` : ''}</FormAlert></div>}
      {saved && <div role="status" className="mb-4 rounded-xl bg-brand-50 px-4 py-3 text-sm font-bold text-brand-700">Saved.</div>}
      <div className={editorial && !isNew ? 'grid gap-6 lg:grid-cols-[1fr_320px]' : ''}>
        <div>{renderForm({ item, onSubmit, readOnly, isNew })}</div>
        {editorial && !isNew && (
          <div className="space-y-4">
            <WorkflowPanel item={item} kind={editorial === 'story' ? 'story' : 'content'} busy={act.isPending} onAction={(action, notes) => act.mutateAsync({ action, notes }).catch(() => {})} />
            {renderSide?.({ item, onChanged: refresh })}
          </div>
        )}
      </div>
    </>
  );
}
