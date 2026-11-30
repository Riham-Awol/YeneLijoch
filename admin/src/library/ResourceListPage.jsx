import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router';
import { libraryService } from '../services/libraryService.js';
import { toApiError } from '../services/apiClient.js';
import { useAuth } from '../auth/useAuth.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { DataTable, FilterSelect, Pagination, SearchBox } from '../components/data/DataTable.jsx';
import { CheckboxField } from '../components/forms/MoreFields.jsx';

/**
 * Generic list page with search, filters, pagination and "show archived".
 * State lives in the URL (?q=&page=&…) so lists are shareable and survive reloads.
 */
export function ResourceListPage({ service = libraryService, resource, title, description, columns, filters = [], writePermission, basePath, archivedToggle = true, rowLabel, fetcher }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { can } = useAuth();
  const query = Object.fromEntries(params.entries());
  const set = (patch) => {
    const next = { ...query, ...patch };
    if (!('page' in patch)) next.page = '1';
    setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== undefined && v !== 'false')));
  };
  const list = useQuery({ queryKey: ['library', resource, query], queryFn: () => (fetcher ? fetcher({ pageSize: 20, ...query }) : service.list(resource, { pageSize: 20, ...query })) });

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={writePermission && can(writePermission) && <Button icon={Plus} onClick={() => navigate(`${basePath}/new`)}>New</Button>}
      />
      <Card className="mb-4 flex flex-wrap items-center gap-3 p-4">
        <SearchBox value={query.q} onChange={(q) => set({ q })} placeholder="Search in English, አማርኛ or Afaan Oromoo…" />
        {filters.map((f) => <FilterSelect key={f.name} label={f.label} value={query[f.name]} onChange={(v) => set({ [f.name]: v })} options={f.options} />)}
        {archivedToggle && (
          <CheckboxField label="Show archived" checked={query.includeArchived === 'true'} onChange={(e) => set({ includeArchived: e.target.checked ? 'true' : '' })} />
        )}
      </Card>
      {list.isError && <FormAlert>{toApiError(list.error).message}</FormAlert>}
      <Card className="p-0">
        <DataTable columns={columns} rows={list.data?.items} loading={list.isLoading} onRowClick={(row) => navigate(`${basePath}/${row.id}`)} rowLabel={rowLabel} />
        <Pagination page={list.data?.page} totalPages={list.data?.totalPages} total={list.data?.total} onPage={(page) => set({ page: String(page) })} />
      </Card>
    </>
  );
}
