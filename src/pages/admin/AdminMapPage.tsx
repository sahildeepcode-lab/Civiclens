import { useMemo, useState } from 'react';
import { Flame, Layers } from 'lucide-react';
import type { Report } from '@/types';
import { useReports } from '@/hooks/useReports';
import { reportStore } from '@/services/reportService';
import { CivicMap, IssuePopup } from '@/components/maps/CivicMap';
import { MapFilters, applyMapFilters, emptyFilters } from '@/components/maps/MapFilters';
import type { MapFilterState } from '@/components/maps/MapFilters';
import { StatCard } from '@/components/dashboard/StatCard';
import { AlertTriangle, Clock, Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export function AdminMapPage() {
  const reports = useReports();
  const [filters, setFilters] = useState<MapFilterState>(emptyFilters);
  const [selected, setSelected] = useState<Report | null>(null);
  const stats = useMemo(() => reportStore.getStatistics(), [reports]);
  const filtered = useMemo(() => applyMapFilters(reports, filters), [reports, filters]);

  return (
    <div className="mx-auto max-w-7xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Issue Map</h1>
          <p className="mt-1.5 text-slate-600">Geographic monitoring across every district in the demo dataset.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white">
          <Layers className="h-3.5 w-3.5 text-royal-light" /> Clustering & heatmap layers ready for Mapbox integration
        </span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open Issues" value={stats.pending + stats.underReview + stats.inProgress} icon={Clock} tone="amber" />
        <StatCard label="Critical Priority" value={stats.critical} icon={AlertTriangle} tone="rose" />
        <StatCard label="In Progress" value={stats.inProgress} icon={Loader2} tone="blue" />
        <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
      </div>

      <div className="mt-6">
        <MapFilters value={filters} onChange={setFilters} />
      </div>

      <div className="relative mt-4">
        <CivicMap reports={filtered} onSelect={setSelected} className="h-[34rem] w-full" />
        {selected && <IssuePopup report={selected} onClose={() => setSelected(null)} />}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
        <p>
          Showing {filtered.length} of {reports.length} reports with valid coordinates.
        </p>
        <p className="inline-flex items-center gap-1.5">
          <Flame className="h-3.5 w-3.5" /> Marker colors follow report category; sizes are cluster-ready.
        </p>
      </div>
    </div>
  );
}
