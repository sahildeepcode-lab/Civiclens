import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Info,
  Timer,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ReportCategory, ReportPriority } from '@/types';
import { REPORT_CATEGORIES } from '@/types';
import { useReports } from '@/hooks/useReports';
import { StatCard } from '@/components/dashboard/StatCard';
import { ChartCard } from '@/components/dashboard/ChartCard';
import { Select, Field } from '@/components/ui/Input';
import { CATEGORY_COLORS } from '@/data/mockData';
import { PRIORITY_LABELS, STATUS_LABELS } from '@/utils/format';

const RANGES = [
  { value: '30', label: 'Last 30 days' },
  { value: '60', label: 'Last 60 days' },
  { value: '90', label: 'Last 90 days' },
  { value: '', label: 'All time' },
];

const PRIORITY_COLORS: Record<ReportPriority, string> = {
  low: '#94A3B8',
  medium: '#F59E0B',
  high: '#F97316',
  critical: '#E11D48',
};

const STATUS_COLORS: Record<string, string> = {
  Pending: '#F59E0B',
  'Under Review': '#0EA5E9',
  'In Progress': '#2563EB',
  Resolved: '#10B981',
  Rejected: '#F43F5E',
};

export function AnalyticsPage() {
  const reports = useReports();
  const [range, setRange] = useState('');
  const [category, setCategory] = useState<'' | ReportCategory>('');

  const filtered = useMemo(() => {
    const cutoff = range ? Date.now() - Number(range) * 24 * 60 * 60 * 1000 : 0;
    return reports.filter((r) => {
      if (category && r.category !== category) return false;
      if (cutoff && +new Date(r.createdAt) < cutoff) return false;
      return true;
    });
  }, [reports, range, category]);

  const total = filtered.length;
  const resolved = filtered.filter((r) => r.status === 'resolved').length;
  const pending = filtered.filter((r) => r.status === 'pending' || r.status === 'under_review').length;

  const avgResolutionDays = useMemo(() => {
    const resolvedReports = filtered.filter((r) => r.status === 'resolved' && r.resolutionEvidence);
    if (!resolvedReports.length) return null;
    const sum = resolvedReports.reduce(
      (acc, r) => acc + (+new Date(r.resolutionEvidence!.resolvedAt) - +new Date(r.createdAt)) / 86_400_000,
      0
    );
    return Math.round((sum / resolvedReports.length) * 10) / 10;
  }, [filtered]);

  const byCategory = useMemo(() => {
    const counts = new Map<string, number>();
    filtered.forEach((r) => counts.set(r.category, (counts.get(r.category) ?? 0) + 1));
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }, [filtered]);

  const byPriority = useMemo(
    () =>
      (Object.keys(PRIORITY_LABELS) as ReportPriority[]).map((p) => ({
        name: PRIORITY_LABELS[p],
        value: filtered.filter((r) => r.priority === p).length,
      })),
    [filtered]
  );

  const byStatus = useMemo(
    () =>
      (Object.keys(STATUS_LABELS) as Array<keyof typeof STATUS_LABELS>)
        .map((s) => ({ name: STATUS_LABELS[s], value: filtered.filter((r) => r.status === s).length }))
        .filter((d) => d.value > 0),
    [filtered]
  );

  const overTime = useMemo(() => {
    const buckets = new Map<string, { reported: number; resolved: number }>();
    filtered.forEach((r) => {
      const d = new Date(r.createdAt);
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const cur = buckets.get(key) ?? { reported: 0, resolved: 0 };
      cur.reported += 1;
      if (r.status === 'resolved') cur.resolved += 1;
      buckets.set(key, cur);
    });
    return Array.from(buckets.entries()).map(([date, v]) => ({ date, ...v }));
  }, [filtered]);

  const geo = useMemo(() => {
    const counts = new Map<string, number>();
    filtered.forEach((r) => {
      const district = r.locationName.split(',').pop()?.trim() ?? 'Unknown';
      counts.set(district, (counts.get(district) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filtered]);

  const tooltipStyle = {
    borderRadius: '0.75rem',
    border: '1px solid #E2E8F0',
    boxShadow: '0 4px 16px rgba(16,29,54,0.08)',
    fontSize: '12px',
  };

  return (
    <div className="mx-auto max-w-7xl animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Analytics</h1>
          <p className="mt-1.5 text-slate-600">Trends and performance across the demonstration dataset.</p>
        </div>
        <div className="flex gap-3">
          <Field label="Date range">
            <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-44">
              {RANGES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </Select>
          </Field>
          <Field label="Category">
            <Select value={category} onChange={(e) => setCategory(e.target.value as '' | ReportCategory)} className="w-48">
              <option value="">All categories</option>
              {REPORT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
        </div>
      </div>

      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-medium text-sky-800 ring-1 ring-inset ring-sky-200">
        <Info className="h-3.5 w-3.5" /> Demonstration data — figures update as reports change in this demo environment.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Reports" value={total} icon={BarChart3} tone="blue" />
        <StatCard label="Resolution Rate" value={`${total ? Math.round((resolved / total) * 100) : 0}%`} icon={CheckCircle2} tone="emerald" hint={`${resolved} resolved`} />
        <StatCard label="Pending Issues" value={pending} icon={Clock} tone="amber" hint="Awaiting triage or review" />
        <StatCard
          label="Avg. Resolution Time"
          value={avgResolutionDays !== null ? `${avgResolutionDays}d` : '—'}
          icon={Timer}
          tone="sky"
          hint={avgResolutionDays !== null ? 'From resolved sample reports' : 'No resolved reports in range'}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Reports Over Time" subtitle="Reported vs resolved">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={overTime} margin={{ left: -20, right: 12, top: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="reported" name="Reported" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Category Distribution" subtitle="Reports per category">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory} layout="vertical" margin={{ left: 40, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
              <Bar dataKey="value" name="Reports" radius={[0, 6, 6, 0]} barSize={16}>
                {byCategory.map((e) => (
                  <Cell key={e.name} fill={(CATEGORY_COLORS as Record<string, string>)[e.name] ?? '#2563EB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Priority Distribution" subtitle="Open and closed reports">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byPriority} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="80%" paddingAngle={3} strokeWidth={2}>
                {byPriority.map((e) => (
                  <Cell key={e.name} fill={PRIORITY_COLORS[(Object.keys(PRIORITY_LABELS) as ReportPriority[]).find((p) => PRIORITY_LABELS[p] === e.name) ?? 'low']} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Status Distribution" subtitle="Lifecycle stage of every report">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byStatus} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="80%" paddingAngle={3} strokeWidth={2}>
                {byStatus.map((e) => (
                  <Cell key={e.name} fill={STATUS_COLORS[e.name] ?? '#2563EB'} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Geographic Issue Patterns" subtitle="Reports per district" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={geo} margin={{ left: -20, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EEF2F7" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(37,99,235,0.06)' }} />
              <Bar dataKey="value" name="Reports" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {filtered.length === 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          No reports fall inside the selected filters. Widen the date range or category to see trends.
        </div>
      )}
    </div>
  );
}
