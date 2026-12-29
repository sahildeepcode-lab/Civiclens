import { useMemo, useState } from 'react';
import { AlertTriangle, Eye, Search, Users } from 'lucide-react';
import type { User } from '@/types';
import { useAllReports, useCitizens } from '@/hooks/useReports';
import { Avatar } from '@/components/ui/Avatar';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { SkeletonRows } from '@/components/ui/Skeleton';
import { formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';

const statusStyle = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  suspended: 'bg-rose-50 text-rose-700 ring-rose-200',
};

export function UsersPage() {
  const { users, loading, error } = useCitizens();
  const { reports } = useAllReports();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<'' | User['role']>('');
  const [selected, setSelected] = useState<User | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (q && !(u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))) return false;
      if (role && u.role !== role) return false;
      return true;
    });
  }, [users, query, role]);

  const reportCount = (userId: string) => reports.filter((r) => r.userId === userId).length;

  return (
    <div className="mx-auto max-w-7xl animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">User Management</h1>
        <p className="mt-1.5 text-slate-600">
          Registered platform accounts. Role changes happen through a separate privileged process,
          not this page.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/40"
          />
        </div>
        <Select value={role} onChange={(e) => setRole(e.target.value as '' | User['role'])} className="sm:w-48" aria-label="Role filter">
          <option value="">All roles</option>
          <option value="citizen">Citizen</option>
          <option value="authority">Authority</option>
        </Select>
      </div>

      {loading ? (
        <div className="mt-6">
          <SkeletonRows rows={6} />
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white shadow-card">
          <EmptyState
            icon={<AlertTriangle className="h-7 w-7" />}
            title="Could not load users"
            message={error}
          />
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm text-slate-500">{filtered.length} user{filtered.length !== 1 && 's'} found</p>

          {filtered.length ? (
            <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[52rem] text-left text-sm">
                  <thead className="bg-off-white">
                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-5 py-3.5 font-semibold">Name</th>
                      <th className="px-5 py-3.5 font-semibold">Email</th>
                      <th className="px-5 py-3.5 font-semibold">Role</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold">Registered</th>
                      <th className="px-5 py-3.5 text-right font-semibold">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((u) => (
                      <tr key={u.id} className="transition-colors hover:bg-slate-50/80">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar text={u.avatar} size="sm" />
                            <span className="font-semibold text-navy-900">{u.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                        <td className="px-5 py-3.5">
                          <span className={cn(
                            'rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset',
                            u.role === 'authority' ? 'bg-navy-50 text-navy-700 ring-navy-200' : 'bg-sky-50 text-sky-700 ring-sky-200'
                          )}>
                            {u.role === 'authority' ? 'Authority' : 'Citizen'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1 ring-inset', statusStyle[u.accountStatus ?? 'active'])}>
                            {u.accountStatus ?? 'active'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">{formatDate(u.createdAt)}</td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => setSelected(u)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-royal transition-colors hover:bg-royal/10"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white shadow-card">
              <EmptyState
                icon={<Users className="h-7 w-7" />}
                title="No users match your filters"
                message="Try a different search term or clear the role filter."
                action={
                  <Button variant="secondary" onClick={() => { setQuery(''); setRole(''); }}>
                    Clear filters
                  </Button>
                }
              />
            </div>
          )}
        </>
      )}

      <Modal open={selected !== null} onClose={() => setSelected(null)} title="User profile">
        {selected && (
          <div>
            <div className="flex items-center gap-4">
              <Avatar text={selected.avatar} size="lg" />
              <div>
                <p className="text-lg font-bold text-navy-900">{selected.name}</p>
                <p className="text-sm text-slate-500">{selected.email}</p>
              </div>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-off-white px-4 py-3">
                <dt className="text-xs font-medium text-slate-400">Role</dt>
                <dd className="mt-0.5 font-semibold capitalize text-navy-900">{selected.role}</dd>
              </div>
              <div className="rounded-xl bg-off-white px-4 py-3">
                <dt className="text-xs font-medium text-slate-400">Account status</dt>
                <dd className="mt-0.5 font-semibold capitalize text-navy-900">{selected.accountStatus ?? 'active'}</dd>
              </div>
              <div className="rounded-xl bg-off-white px-4 py-3">
                <dt className="text-xs font-medium text-slate-400">Registered</dt>
                <dd className="mt-0.5 font-semibold text-navy-900">{formatDate(selected.createdAt)}</dd>
              </div>
              <div className="rounded-xl bg-off-white px-4 py-3">
                <dt className="text-xs font-medium text-slate-400">Reports submitted</dt>
                <dd className="mt-0.5 font-semibold text-navy-900">{reportCount(selected.id)}</dd>
              </div>
            </dl>
            <p className="mt-5 text-xs text-slate-400">
              Role and permission changes are managed through a separate privileged process and
              cannot be edited here.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
