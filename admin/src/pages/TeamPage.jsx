import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, X } from 'lucide-react';
import { useAuth } from '../auth/useAuth.js';
import { PERMISSIONS, ROLE_OPTIONS } from '../auth/permissions.js';
import { createAdminUser, listAdminUsers, updateAdminUser } from '../services/adminUsersService.js';
import { toApiError } from '../services/apiClient.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { SelectField, TextField } from '../components/forms/TextField.jsx';
import { FormAlert } from '../components/forms/FormAlert.jsx';
import { applyServerFieldErrors } from '../components/forms/serverErrors.js';

const createSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().pipe(z.email('Enter a valid email address')),
  role: z.enum(ROLE_OPTIONS.map((r) => r.value)),
  password: z
    .string()
    .min(12, 'At least 12 characters')
    .regex(/[A-Za-z]/, 'Must contain a letter')
    .regex(/[0-9]/, 'Must contain a number'),
});

function AddStaffForm({ onDone }) {
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState(null);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: { fullName: '', email: '', role: 'STORY_EDITOR', password: '' },
  });
  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await createAdminUser(values);
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      onDone();
    } catch (e) {
      const err = toApiError(e);
      if (!applyServerFieldErrors(err, setError, ['fullName', 'email', 'role', 'password'])) setServerError(err.message);
    }
  });

  return (
    <Card className="mb-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-extrabold">Add a staff member</h2>
        <Button variant="ghost" icon={X} onClick={onDone} aria-label="Close form" />
      </div>
      <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormAlert>{serverError}</FormAlert>
        <TextField label="Full name" error={errors.fullName?.message} {...register('fullName')} />
        <TextField label="Email" type="email" error={errors.email?.message} {...register('email')} />
        <SelectField label="Role" options={ROLE_OPTIONS} error={errors.role?.message} {...register('role')} />
        <TextField
          label="Initial password"
          type="password"
          autoComplete="new-password"
          hint="At least 12 characters. Share it privately with the new team member."
          error={errors.password?.message}
          {...register('password')}
        />
        <div className="sm:col-span-2">
          <Button type="submit" icon={UserPlus} loading={isSubmitting}>Create account</Button>
        </div>
      </form>
    </Card>
  );
}

export function TeamPage() {
  const { admin: me, can } = useAuth();
  const canManage = can(PERMISSIONS.ADMIN_USERS_MANAGE);
  const [showForm, setShowForm] = useState(false);
  const [rowError, setRowError] = useState(null);
  const queryClient = useQueryClient();
  const users = useQuery({ queryKey: ['admin-users'], queryFn: listAdminUsers });

  const update = useMutation({
    mutationFn: ({ id, changes }) => updateAdminUser(id, changes),
    onMutate: () => setRowError(null),
    onError: (e) => setRowError(toApiError(e).message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  return (
    <>
      <PageHeader
        title="Team"
        description="Staff accounts and their roles. Roles decide what each person can do."
        actions={canManage && !showForm && <Button icon={UserPlus} onClick={() => setShowForm(true)}>Add staff member</Button>}
      />
      {showForm && <AddStaffForm onDone={() => setShowForm(false)} />}
      <FormAlert>{rowError}</FormAlert>
      {users.isError && <FormAlert>{toApiError(users.error).message}</FormAlert>}

      <Card className="mt-4 overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-cream/60 text-ink-muted">
            <tr>
              <th className="px-5 py-3 font-bold">Name</th>
              <th className="px-5 py-3 font-bold">Role</th>
              <th className="px-5 py-3 font-bold">Status</th>
              <th className="px-5 py-3 font-bold">Last sign-in</th>
              {canManage && <th className="px-5 py-3 font-bold"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {users.isLoading && (
              <tr><td className="px-5 py-6 text-ink-muted" colSpan={5}>Loading…</td></tr>
            )}
            {users.data?.map((u) => {
              const isMe = u.id === me.id;
              return (
                <tr key={u.id} className="border-b border-line last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-bold">{u.fullName}{isMe && <span className="ml-2 text-xs text-ink-muted">(you)</span>}</div>
                    <div className="text-ink-muted">{u.email}</div>
                  </td>
                  <td className="px-5 py-3">
                    {canManage && !isMe ? (
                      <select
                        aria-label={`Role for ${u.fullName}`}
                        className="rounded-lg border-2 border-line bg-white px-2 py-1.5"
                        value={u.role}
                        disabled={update.isPending}
                        onChange={(e) => update.mutate({ id: u.id, changes: { role: e.target.value } })}
                      >
                        {ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    ) : (
                      u.roleLabel
                    )}
                  </td>
                  <td className="px-5 py-3">{u.isActive ? <StatusBadge tone="ok">Active</StatusBadge> : <StatusBadge tone="neutral">Disabled</StatusBadge>}</td>
                  <td className="px-5 py-3 text-ink-muted">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}</td>
                  {canManage && (
                    <td className="px-5 py-3 text-right">
                      {!isMe && (
                        <Button
                          variant={u.isActive ? 'secondary' : 'primary'}
                          disabled={update.isPending}
                          onClick={() => update.mutate({ id: u.id, changes: { isActive: !u.isActive } })}
                        >
                          {u.isActive ? 'Disable' : 'Enable'}
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}
