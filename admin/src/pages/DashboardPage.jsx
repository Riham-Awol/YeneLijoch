import { useQuery } from '@tanstack/react-query';
import { Activity, Database, RefreshCw, Server } from 'lucide-react';
import { getHealth } from '../services/healthService.js';
import { toApiError } from '../services/apiClient.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../auth/useAuth.js';

function Stat({ icon: Icon, label, children }) {
  return (
    <Card className="flex items-start gap-4">
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="size-5" aria-hidden />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold text-ink-muted">{label}</div>
        <div className="mt-1 text-lg font-extrabold">{children}</div>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const { admin } = useAuth();
  const health = useQuery({ queryKey: ['health'], queryFn: getHealth, refetchInterval: 30000 });
  const data = health.data;
  const err = health.error ? toApiError(health.error) : null;

  return (
    <>
      <PageHeader
        title={`Selam, ${admin.fullName.split(' ')[0]}`}
        description="Temporary overview while the content tools are being built."
        actions={<Button variant="secondary" icon={RefreshCw} loading={health.isFetching} onClick={() => health.refetch()}>Refresh</Button>}
      />

      {err && (
        <div role="alert" className="mb-6 rounded-card border border-red-200 bg-red-50 p-4 font-semibold text-berbere-600">
          {err.message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat icon={Server} label="API">
          {health.isLoading ? 'Checking…' : data ? <StatusBadge tone={data.status === 'ok' ? 'ok' : 'warn'}>{data.status === 'ok' ? 'Online' : 'Degraded'}</StatusBadge> : <StatusBadge tone="error">Offline</StatusBadge>}
        </Stat>
        <Stat icon={Database} label="Database (MySQL)">
          {data ? <StatusBadge tone={data.checks.database.status === 'up' ? 'ok' : 'error'}>{data.checks.database.status === 'up' ? `Connected · ${data.checks.database.latencyMs} ms` : 'Unreachable'}</StatusBadge> : '—'}
        </Stat>
        <Stat icon={Activity} label="Version / environment">
          {data ? `${data.version} · ${data.environment}` : '—'}
        </Stat>
      </div>

      <Card className="mt-6">
        <h2 className="text-lg font-extrabold">Welcome to Little Ethiopia</h2>
        <p className="mt-2 text-ink-muted">
          This dashboard will be where the team writes, illustrates, reviews and publishes stories about Ethiopia's many cultures in
          English, <span lang="am">አማርኛ</span> and Afaan Oromoo.
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          You are signed in as <strong className="text-ink">{admin.roleLabel}</strong> with {admin.permissions.length} permission{admin.permissions.length === 1 ? '' : 's'}:{' '}
          {admin.permissions.join(', ')}.
        </p>
      </Card>
    </>
  );
}
