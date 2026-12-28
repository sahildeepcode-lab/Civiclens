import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Navigation } from 'lucide-react';
import type { Report } from '@/types';
import { CATEGORY_DOT_COLORS } from '@/components/reports/categoryMeta';
import { hasMapboxToken } from '@/services/mapService';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { cn } from '@/utils/cn';

/** Positions markers pseudo-randomly but deterministically inside the container. */
const markerPos = (report: Report, index: number, total: number) => {
  const seed = report.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const x = 12 + ((seed * 37) % 76);
  const y = 15 + ((seed * 53) % 66);
  const jitter = (index / Math.max(total, 1)) * 4;
  return { x: Math.min(x + jitter, 90), y: Math.min(y + jitter, 88) };
};

export function CivicMap({
  reports,
  onSelect,
  className,
  compact,
}: {
  reports: Report[];
  onSelect?: (report: Report) => void;
  className?: string;
  compact?: boolean;
}) {
  const hasToken = hasMapboxToken();

  const markers = useMemo(
    () =>
      reports.slice(0, compact ? 12 : 40).map((r, i) => ({
        report: r,
        pos: markerPos(r, i, reports.length),
      })),
    [reports, compact]
  );

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#E8EEF5]',
        className
      )}
      role="img"
      aria-label="Map of reported civic issues"
    >
      {/* Stylised demo map base */}
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
        <defs>
          <pattern id="mapGrid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0v48" fill="none" stroke="#D3DCE8" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mapGrid)" />
        <path d="M-20 180 C 200 120, 320 260, 560 200 S 900 140, 1100 220" fill="none" stroke="#CBD8EA" strokeWidth="26" strokeLinecap="round" />
        <path d="M80 -20 C 120 160, 60 320, 140 520" fill="none" stroke="#CBD8EA" strokeWidth="16" strokeLinecap="round" />
        <path d="M300 -20 C 340 140, 280 340, 380 560" fill="none" stroke="#D8E2EE" strokeWidth="10" />
        <path d="M-20 380 C 240 340, 420 440, 700 380" fill="none" stroke="#D8E2EE" strokeWidth="12" />
        <ellipse cx="78%" cy="70%" rx="120" ry="80" fill="#DCE9DC" />
        <ellipse cx="20%" cy="25%" rx="90" ry="60" fill="#DCE9DC" />
      </svg>

      {/* Markers */}
      {markers.map(({ report, pos }) => (
        <button
          key={report.id}
          onClick={() => onSelect?.(report)}
          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          className="group absolute -translate-x-1/2 -translate-y-full focus:outline-none"
          aria-label={`Issue ${report.id}: ${report.title}`}
        >
          <span className={cn('block h-3.5 w-3.5 rounded-full ring-2 ring-white shadow transition-transform duration-200 group-hover:scale-150', CATEGORY_DOT_COLORS[report.category])} />
          <span className={cn('absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 animate-ping-slow rounded-full opacity-40', CATEGORY_DOT_COLORS[report.category])} />
          <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-52 -translate-x-1/2 rounded-xl bg-navy-900 p-3 text-left shadow-card-hover group-hover:block">
            <span className="block truncate text-xs font-semibold text-white">{report.title}</span>
            <span className="mt-0.5 flex items-center justify-between text-[11px] text-slate-300">
              <span className="truncate">{report.locationName}</span>
              <span className="ml-2 shrink-0 font-semibold text-royal-light">{report.id}</span>
            </span>
          </span>
        </button>
      ))}

      {/* Legend */}
      {!compact && (
        <div className="absolute bottom-3 left-3 rounded-xl bg-white/95 px-4 py-3 shadow-card backdrop-blur">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Categories</p>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
            {Object.entries(CATEGORY_DOT_COLORS).map(([cat, dot]) => (
              <span key={cat} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                <span className={cn('h-2 w-2 rounded-full', dot)} />
                {cat}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Token notice */}
      <div className="absolute right-3 top-3 rounded-full bg-navy-900/85 px-3 py-1.5 text-[11px] font-medium text-white shadow-sm backdrop-blur">
        {hasToken ? 'Mapbox view' : 'Demo map — Mapbox token not configured'}
      </div>
    </div>
  );
}

export function IssuePopup({ report, onClose, to }: { report: Report; onClose: () => void; to?: string }) {
  return (
    <div className="absolute inset-x-4 bottom-4 z-30 mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-card-hover animate-slide-up sm:inset-x-auto sm:right-4">
      <button
        onClick={onClose}
        aria-label="Close popup"
        className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12" /></svg>
      </button>
      <div className="flex items-start gap-3">
        {report.imageUrls[0] && (
          <img src={report.imageUrls[0]} alt="" className="h-16 w-16 rounded-xl object-cover" />
        )}
        <div className="min-w-0 flex-1 pr-6">
          <p className="text-xs font-semibold text-royal">{report.id}</p>
          <h4 className="truncate text-sm font-semibold text-navy-900">{report.title}</h4>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="h-3 w-3" /> {report.locationName}
          </p>
          <div className="mt-2"><StatusBadge status={report.status} /></div>
        </div>
      </div>
      <Link
        to={to ?? `/explore?report=${report.id}`}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-royal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-royal-dark"
      >
        <Navigation className="h-4 w-4" /> View report details
      </Link>
    </div>
  );
}
