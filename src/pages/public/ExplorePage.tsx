import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, FileText, LayoutGrid, Map as MapIcon, MapPinOff, SearchX } from 'lucide-react';
import type { Report } from '@/types';
import { usePublicReports } from '@/hooks/useReports';
import { LeafletMap, ReportMapPopup, hasValidCoordinates } from '@/components/maps/LeafletMap';
import { MapFilters, applyMapFilters, emptyFilters } from '@/components/maps/MapFilters';
import type { MapFilterState } from '@/components/maps/MapFilters';
import { IssueCard } from '@/components/reports/IssueCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';

export function ExplorePage() {
  const { reports, loading, error, refresh } = usePublicReports();
  const [filters, setFilters] = useState<MapFilterState>(emptyFilters);
  const [view, setView] = useState<'map' | 'list'>('map');
  const [selected, setSelected] = useState<Report | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Only reports with a real, valid coordinate pair can be plotted on the map.
  const mappable = useMemo(() => reports.filter(hasValidCoordinates), [reports]);
  const filtered = useMemo(() => applyMapFilters(reports, filters), [reports, filters]);
  const mappedFiltered = useMemo(() => applyMapFilters(mappable, filters), [mappable, filters]);

  // Deep link from issue cards: ?report=<id>
  const highlightedId = searchParams.get('report');
  const highlighted = highlightedId ? reports.find((r) => r.id === highlightedId) : undefined;
  const activeReport = selected ?? highlighted ?? null;
  const popupReport =
    activeReport && mappedFiltered.some((r) => r.id === activeReport.id) ? activeReport : null;

  const openPopup = (r: Report) => {
    setSelected(r);
    if (highlightedId !== r.id) {
      setSearchParams({ report: r.id }, { replace: true });
    }
  };

  const closePopup = () => {
    setSelected(null);
    if (highlightedId) setSearchParams({}, { replace: true });
  };

  const hiddenCount = reports.length - mappable.length;
  const hasFilters =
    filters.categories.length + filters.statuses.length + filters.priorities.length > 0 ||
    filters.query.trim().length > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Explore Civic Issues
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            Browse reported infrastructure issues across the city. Filter by category, status and
            priority.
          </p>
        </div>
        <div className="inline-flex rounded-xl bg-white p-1 shadow-card ring-1 ring-slate-200" role="tablist" aria-label="View mode">
          {(['map', 'list'] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold capitalize transition-all',
                view === v ? 'bg-royal text-white shadow-sm' : 'text-slate-600 hover:text-navy-900'
              )}
            >
              {v === 'map' ? <MapIcon className="h-4 w-4" /> : <LayoutGrid className="h-4 w-4" />}
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <MapFilters value={filters} onChange={setFilters} />
      </div>

      <p className="mt-4 text-sm text-slate-500">
        Showing <span className="font-semibold text-navy-900">{filtered.length}</span> of {reports.length} report{reports.length !== 1 && 's'}
      </p>

      <div className="mt-4">
        {loading ? (
          <Skeleton className="h-[32rem] w-full" />
        ) : error ? (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
            <EmptyState
              icon={<AlertTriangle className="h-7 w-7" />}
              title="Could not load reports"
              message={error}
              action={<Button variant="secondary" onClick={refresh}>Try again</Button>}
            />
          </div>
        ) : view === 'map' ? (
          mappable.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
              <EmptyState
                icon={<MapPinOff className="h-7 w-7" />}
                title="No reports with location data"
                message="None of the published reports include map coordinates yet."
              />
            </div>
          ) : mappedFiltered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
              <EmptyState
                icon={<SearchX className="h-7 w-7" />}
                title="No issues match your filters"
                message="Try broadening your search or clearing some filters to see more reports."
                action={
                  <Button variant="secondary" onClick={() => setFilters(emptyFilters)}>
                    Clear all filters
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="relative">
              <LeafletMap
                reports={mappedFiltered}
                selectedId={popupReport?.id ?? null}
                onSelect={openPopup}
                className="h-[32rem] w-full"
              />
              {popupReport && (
                <ReportMapPopup
                  report={popupReport}
                  onClose={closePopup}
                  detailHref={`/explore?report=${popupReport.id}`}
                />
              )}
            </div>
          )
        ) : filtered.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r) => (
              <div key={r.id} className="animate-fade-in">
                <IssueCard report={r} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
            <EmptyState
              icon={<SearchX className="h-7 w-7" />}
              title="No issues match your filters"
              message="Try broadening your search or clearing some filters to see more reports."
              action={
                <Button variant="secondary" onClick={() => setFilters(emptyFilters)}>
                  Clear all filters
                </Button>
              }
            />
          </div>
        )}
      </div>

      {!loading && !error && view === 'map' && reports.length > 0 && mappable.length > 0 && (
        <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> Click a marker to preview a report
            {hasFilters && ' (filters applied)'}
          </span>
          {hiddenCount > 0 && (
            <span>
              {hiddenCount} report{hiddenCount !== 1 && 's'} hidden without map coordinates
            </span>
          )}
        </p>
      )}
    </div>
  );
}
