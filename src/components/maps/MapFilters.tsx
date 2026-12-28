import { useMemo, useState } from 'react';
import { Filter, Search } from 'lucide-react';
import { REPORT_CATEGORIES, REPORT_PRIORITIES, REPORT_STATUSES } from '@/types';
import { STATUS_LABELS, PRIORITY_LABELS } from '@/utils/format';
import { cn } from '@/utils/cn';

export interface MapFilterState {
  query: string;
  categories: string[];
  statuses: string[];
  priorities: string[];
}

export const emptyFilters: MapFilterState = {
  query: '',
  categories: [],
  statuses: [],
  priorities: [],
};

export function MapFilters({
  value,
  onChange,
  className,
}: {
  value: MapFilterState;
  onChange: (next: MapFilterState) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const activeCount = value.categories.length + value.statuses.length + value.priorities.length;

  const toggle = (key: 'categories' | 'statuses' | 'priorities', item: string) => {
    const list = value[key];
    onChange({ ...value, [key]: list.includes(item) ? list.filter((i) => i !== item) : [...list, item] });
  };

  const Chip = ({ active, children, onClick }: { active: boolean; children: string; onClick: () => void }) => (
    <button
      onClick={onClick}
      className={cn(
        'rounded-full px-3 py-1.5 text-xs font-medium ring-1 transition-all',
        active
          ? 'bg-royal text-white ring-royal'
          : 'bg-white text-slate-600 ring-slate-300 hover:ring-slate-400'
      )}
    >
      {children}
    </button>
  );

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={value.query}
            onChange={(e) => onChange({ ...value, query: e.target.value })}
            placeholder="Search by location or report ID..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/40"
          />
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-3.5 text-sm font-semibold ring-1 transition-all',
            activeCount > 0
              ? 'bg-royal text-white ring-royal'
              : 'bg-white text-navy-900 ring-slate-300 hover:ring-slate-400'
          )}
        >
          <Filter className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-white/25 px-1.5 text-[11px]">{activeCount}</span>
          )}
        </button>
      </div>

      {open && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card animate-fade-in">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Category</p>
            <div className="flex flex-wrap gap-2">
              {REPORT_CATEGORIES.map((c) => (
                <Chip key={c} active={value.categories.includes(c)} onClick={() => toggle('categories', c)}>
                  {c}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Status</p>
            <div className="flex flex-wrap gap-2">
              {REPORT_STATUSES.map((s) => (
                <Chip key={s} active={value.statuses.includes(s)} onClick={() => toggle('statuses', s)}>
                  {STATUS_LABELS[s]}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Priority</p>
            <div className="flex flex-wrap gap-2">
              {REPORT_PRIORITIES.map((p) => (
                <Chip key={p} active={value.priorities.includes(p)} onClick={() => toggle('priorities', p)}>
                  {PRIORITY_LABELS[p]}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function applyMapFilters<T extends { id: string; locationName: string; category: string; status: string; priority: string; title: string }>(
  items: T[],
  f: MapFilterState
): T[] {
  const q = f.query.trim().toLowerCase();
  return items.filter((i) => {
    if (q && !(i.locationName.toLowerCase().includes(q) || i.title.toLowerCase().includes(q) || i.id.toLowerCase().includes(q))) return false;
    if (f.categories.length && !f.categories.includes(i.category)) return false;
    if (f.statuses.length && !f.statuses.includes(i.status)) return false;
    if (f.priorities.length && !f.priorities.includes(i.priority)) return false;
    return true;
  });
}
