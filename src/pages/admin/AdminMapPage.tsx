import { useCallback, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  Layers,
  Loader2,
  MapPinOff,
  SearchX,
} from 'lucide-react';
import type { Report } from '@/types';
import { useAllReports } from '@/hooks/useReports';
import { LeafletMap, ReportMapPopup, hasValidCoordinates } from '@/components/maps/LeafletMap';
import { MapFilters, applyMapFilters, emptyFilters } from '@/components/maps/MapFilters';
import type { MapFilterState } from '@/components/maps/MapFilters';
import { StatCard } from '@/components/dashboard/StatCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

export function AdminMapPage() {
  const { reports, loading, error, refresh } = useAllReports();
  const [filters, setFilters] = useState<MapFilterState>(emptyFilters);
  const [selected, setSelected] = useState<Report | null>(null);

  // Only reports with a real, valid coordinate pair are plotted.
  const mappable = useMemo(() => reports.filter(hasValidCoordinates), [reports]);
  const filtered = useMemo(() => applyMapFilters(mappable, filters), [mappable, filters]);
  const hiddenCount = reports.length - mappable.length;

  const stats = useMemo(
    () => ({
      open: reports.filter(
        (r) => r.status === 'pending' || r.status === 'under_review' || r.status === 'in_progress'
      ).length,
      critical: reports.filter((r) => r.priority === 'critical').length,
      inProgress: reports.filter((r) => r.status === 'in_progress').length,
      resolved: reports.filter((r) => r.status === 'resolved').length,
    }),
    [reports]
  );

  const clearFilters = useCallback(() => setFilters(emptyFilters), []);
  const closePopup = useCallback(() => setSelected(null), []);

  // Keep the popup in sync with the filtered set — drop it if its report is filtered out.
  const activeReport = selected && filtered.some((r) => r.id === selected.id) ? selected : null;

  const hasFilters =
    filters.categories.length + filters.statuses.length + filters.priorities.length > 0 ||
    filters.query.trim().length > 0;

  return (
    <div className="mx-auto max-w-7xl animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">Issue Map</h1>
          <p className="mt-1.5 text-slate-600">
            Live geographic monitoring of every citizen report with a known location.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-3.5 py-1.5 text-xs font-medium text-white">
          <Layers className="h-3.5 w-3.5 text-royal-light" /> Real report coordinates · OpenStreetMap
        </span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
        ) : (
          <>
            <StatCard label="Open Issues" value={stats.open} icon={Clock} tone="amber" />
            <StatCard label="Critical Priority" value={stats.critical} icon={AlertTriangle} tone="rose" />
            <StatCard label="In Progress" value={stats.inProgress} icon={Loader2} tone="blue" />
            <StatCard label="Resolved" value={stats.resolved} icon={CheckCircle2} tone="emerald" />
          </>
        )}
      </div>

      <div className="mt-6">
        <MapFilters value={filters} onChange={setFilters} />
      </div>

      <div className="mt-4">
        {loading ? (
          <Skeleton className="h-[34rem] w-full" />
        ) : error ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
            <EmptyState
              icon={<AlertTriangle className="h-7 w-7" />}
              title="Could not load map data"
              message={error}
              action={
                <Button variant="secondary" onClick={refresh}>
                  Try again
                </Button>
              }
            />
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
            <EmptyState
              icon={<FileText className="h-7 w-7" />}
              title="No reports yet"
              message="Citizen reports will appear on the map once they are submitted."
            />
          </div>
        ) : mappable.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
            <EmptyState
              icon={<MapPinOff className="h-7 w-7" />}
              title="No reports with location data"
              message="None of the submitted reports include valid coordinates yet."
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
            <EmptyState
              icon={<SearchX className="h-7 w-7" />}
              title="No reports match your filters"
              message="Try broadening your search or clearing some filters to see more reports."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear all filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="relative">
            <LeafletMap
              reports={filtered}
              selectedId={activeReport?.id ?? null}
              onSelect={setSelected}
              className="h-[34rem] w-full"
            />
            {activeReport && (
              <ReportMapPopup
                report={activeReport}
                onClose={closePopup}
                detailHref={`/admin/reports/${activeReport.id}`}
              />
            )}
          </div>
        )}
      </div>

      {!loading && !error && reports.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            Showing <span className="font-semibold text-navy-900">{filtered.length}</span> of{' '}
            {mappable.length} mapped report{mappable.length !== 1 && 's'}
            {hasFilters && ' (filtered)'}
            {hiddenCount > 0 && (
              <>
                {' '}
                · {hiddenCount} report{hiddenCount !== 1 && 's'} hidden without coordinates
              </>
            )}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5" /> Click a marker for details; marker colours follow report
            category.
          </p>
        </div>
      )}
    </div>
  );
}
