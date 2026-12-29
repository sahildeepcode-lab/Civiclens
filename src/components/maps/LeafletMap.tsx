import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CalendarDays, MapPin, Maximize2, Minus, Navigation, Plus, X } from 'lucide-react';
import type { Report } from '@/types';
import { CATEGORY_HEX_COLORS } from '@/components/reports/categoryMeta';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';

/**
 * A report is mappable only when it carries a plausible real coordinate pair.
 * The admin service maps SQL `NULL` coordinates to the `0,0` sentinel, so that
 * value — along with non-finite and out-of-range pairs — is treated as missing.
 */
export function hasValidCoordinates(report: { latitude: number; longitude: number }): boolean {
  const { latitude: lat, longitude: lng } = report;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false;
  if (lat === 0 && lng === 0) return false;
  return true;
}

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const MARKER_RADIUS = 9;

/**
 * Real interactive map powered by Leaflet + OpenStreetMap tiles (no API key
 * required). Markers are plotted at each report's actual coordinates and are
 * coloured by issue category. Panning, zooming and fit-to-reports controls are
 * provided; the map resizes responsively with its container.
 */
export function LeafletMap({
  reports,
  selectedId,
  onSelect,
  className,
}: {
  reports: Report[];
  selectedId?: string | null;
  onSelect?: (report: Report) => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const onSelectRef = useRef(onSelect);

  // Keep the latest click handler without retriggering marker redraws.
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Create the map once on mount.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      zoomControl: false,
      center: [20, 0],
      zoom: 2,
      worldCopyJump: true,
      attributionControl: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const invalidate = () => map.invalidateSize();
    window.addEventListener('resize', invalidate);
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => map.invalidateSize()) : null;
    observer?.observe(container);

    return () => {
      window.removeEventListener('resize', invalidate);
      observer?.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  const fitAll = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const markerList = [...markersRef.current.values()];
    if (markerList.length === 0) {
      map.setView([20, 0], 2);
      return;
    }
    map.fitBounds(L.latLngBounds(markerList.map((m) => m.getLatLng())), {
      padding: [48, 48],
      maxZoom: 15,
    });
  }, []);

  // A lightweight signature so markers only redraw when the plotted set changes.
  const signature = useMemo(
    () => reports.map((r) => `${r.id}:${r.latitude}:${r.longitude}`).join('|'),
    [reports]
  );

  // Draw markers for every report that has a real, valid coordinate pair.
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    layer.clearLayers();
    markersRef.current.clear();

    const markerList: L.CircleMarker[] = [];
    reports.forEach((report) => {
      if (!hasValidCoordinates(report)) return;
      const marker = L.circleMarker([report.latitude, report.longitude], {
        radius: MARKER_RADIUS,
        color: '#ffffff',
        weight: 2,
        fillColor: CATEGORY_HEX_COLORS[report.category] ?? CATEGORY_HEX_COLORS.Other,
        fillOpacity: 0.95,
      });
      marker.on('click', () => onSelectRef.current?.(report));
      marker.addTo(layer);
      markersRef.current.set(report.id, marker);
      markerList.push(marker);
    });

    fitAll();
    // `reports` is intentionally tracked via `signature` (id + coordinates).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, fitAll]);

  // Reflect selection state and pan the map to the selected marker.
  useEffect(() => {
    markersRef.current.forEach((marker, id) => {
      if (id === selectedId) {
        marker.setStyle({ radius: MARKER_RADIUS + 4, color: '#101D36', weight: 3 });
        marker.bringToFront();
      } else {
        marker.setStyle({ radius: MARKER_RADIUS, color: '#ffffff', weight: 2 });
      }
    });

    if (selectedId) {
      const selected = markersRef.current.get(selectedId);
      if (selected && mapRef.current) mapRef.current.panTo(selected.getLatLng());
    }
  }, [selectedId, signature]);

  const controlButton =
    'flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-navy-900 shadow-card transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200',
        className
      )}
    >
      <div ref={containerRef} className="absolute inset-0 h-full w-full" aria-label="Map of civic issues" />

      {/* Map controls: zoom in / zoom out / fit all reports */}
      <div className="absolute right-3 top-3 z-[1000] flex flex-col gap-1.5">
        <button type="button" onClick={() => mapRef.current?.zoomIn()} className={controlButton} aria-label="Zoom in">
          <Plus className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => mapRef.current?.zoomOut()} className={controlButton} aria-label="Zoom out">
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={fitAll}
          className={controlButton}
          aria-label="Fit all reports in view"
          title="Fit all reports"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>

      {/* Category legend */}
      <div className="absolute bottom-3 left-3 z-[1000] max-w-[15rem] rounded-xl bg-white/95 px-4 py-3 shadow-card backdrop-blur">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Categories</p>
        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
          {Object.entries(CATEGORY_HEX_COLORS).map(([category, color]) => (
            <span key={category} className="flex items-center gap-1.5 text-[11px] text-slate-600">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
              <span className="truncate">{category}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Popup card shown when a marker is selected, linking to the admin detail page. */
export function ReportMapPopup({
  report,
  onClose,
  detailHref,
}: {
  report: Report;
  onClose: () => void;
  detailHref: string;
}) {
  return (
    <div className="absolute inset-x-4 bottom-4 z-[1100] mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-card-hover animate-slide-up sm:inset-x-auto sm:right-4">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close report summary"
        className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-navy-900"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3">
        {report.imageUrls[0] && (
          <img src={report.imageUrls[0]} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
        )}
        <div className="min-w-0 flex-1 pr-6">
          <p className="text-xs font-semibold text-royal">{report.id}</p>
          <h4 className="truncate text-sm font-semibold text-navy-900">{report.title}</h4>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {report.category}
            {report.subcategory ? ` · ${report.subcategory}` : ''}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={report.status} />
        <PriorityBadge priority={report.priority} />
      </div>

      <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{report.locationName || 'Location not provided'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>Reported {formatDate(report.createdAt)}</span>
        </div>
      </dl>

      <Link
        to={detailHref}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-royal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-royal-dark"
      >
        <Navigation className="h-4 w-4" /> Open report details
      </Link>
    </div>
  );
}
