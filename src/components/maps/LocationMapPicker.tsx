import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Loader2, Minus, Plus, Search } from 'lucide-react';
import { geocodingService } from '@/services/geocodingService';
import type { GeocodeResult } from '@/services/geocodingService';
import { cn } from '@/utils/cn';

export interface MapPoint {
  lat: number;
  lng: number;
}

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

/** Draggable blue pin rendered as a div icon (no image assets required). */
const pinIcon = () =>
  L.divIcon({
    className: 'civiclens-location-pin',
    html:
      '<span style="display:block;width:24px;height:24px;border-radius:50% 50% 50% 0;background:#2563EB;border:3px solid #fff;box-shadow:0 2px 8px rgba(16,29,54,.45);transform:rotate(-45deg)"></span>',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
  });

/**
 * Real interactive location picker built on Leaflet + OpenStreetMap.
 *
 * - Click anywhere to drop a pin; drag the pin to fine-tune.
 * - Search for a place by name/address (OpenStreetMap Nominatim).
 * - Zoom controls and a "use my current position" button.
 *
 * The component only reports coordinates; address/name handling lives with the
 * caller so this stays reusable.
 */
export function LocationMapPicker({
  value,
  onChange,
  className,
}: {
  value: MapPoint | null;
  onChange: (point: MapPoint) => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  const didInitRef = useRef(false);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  /** Create the draggable marker lazily, on first use. */
  const ensureMarker = useCallback((): L.Marker | null => {
    const map = mapRef.current;
    if (!map) return null;
    if (!markerRef.current) {
      const marker = L.marker([0, 0], { draggable: true, autoPan: true, keyboard: true, icon: pinIcon() });
      marker.on('dragend', () => {
        const { lat, lng } = marker.getLatLng();
        onChangeRef.current({ lat, lng });
      });
      marker.addTo(map);
      markerRef.current = marker;
    }
    return markerRef.current;
  }, []);

  /** Move the pin and notify the caller; optionally recenter the map. */
  const commit = useCallback(
    (point: MapPoint, center = false) => {
      const marker = ensureMarker();
      marker?.setLatLng([point.lat, point.lng]);
      if (center && mapRef.current) {
        mapRef.current.setView([point.lat, point.lng], Math.max(mapRef.current.getZoom(), 16));
      }
      onChangeRef.current(point);
    },
    [ensureMarker]
  );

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

    map.on('click', (event: L.LeafletMouseEvent) => {
      setShowResults(false);
      commit({ lat: event.latlng.lat, lng: event.latlng.lng });
    });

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
      markerRef.current = null;
    };
  }, [commit]);

  // Reflect coordinates set from outside (manual entry, reset, initial value).
  useEffect(() => {
    if (!value) return;
    const marker = ensureMarker();
    marker?.setLatLng([value.lat, value.lng]);
    const map = mapRef.current;
    if (map) {
      if (!didInitRef.current || !map.getBounds().contains([value.lat, value.lng])) {
        map.setView([value.lat, value.lng], Math.max(map.getZoom(), 16));
      }
      didInitRef.current = true;
    }
    // Tracked by coordinates so a new `value` object with unchanged coords is a no-op.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.lat, value?.lng, ensureMarker]);

  const runSearch = async (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setSearchError('');
    setShowResults(true);
    try {
      const found = await geocodingService.search(q);
      setResults(found);
      if (found.length === 0) setSearchError('No matching places found. Try a different search.');
    } catch (err) {
      setResults([]);
      setSearchError(err instanceof Error ? err.message : 'Search is unavailable right now.');
    } finally {
      setSearching(false);
    }
  };

  const chooseResult = (result: GeocodeResult) => {
    setQuery(result.displayName);
    setShowResults(false);
    setSearchError('');
    commit({ lat: result.lat, lng: result.lng }, true);
  };

  const locate = () => {
    setNotice('');
    if (!('geolocation' in navigator)) {
      setNotice('Location is not available in this browser. Search for a place or click the map instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        commit(
          {
            lat: Number(position.coords.latitude.toFixed(6)),
            lng: Number(position.coords.longitude.toFixed(6)),
          },
          true
        );
      },
      (err) => {
        setLocating(false);
        setNotice(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was denied. Search for a place or click the map to set it manually.'
            : 'We could not determine your location. Search for a place or click the map instead.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const controlButton =
    'flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-navy-900 shadow-card transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal disabled:opacity-50';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200',
        className
      )}
    >
      <div ref={containerRef} className="absolute inset-0 h-full w-full" aria-label="Location picker map" />

      {/* Search */}
      <div className="absolute left-3 top-3 z-[1000] w-[min(20rem,calc(100%-4.5rem))]">
        <form onSubmit={runSearch} className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a place or address…"
            aria-label="Search for a location"
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm shadow-card placeholder:text-slate-400 focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/40"
          />
        </form>

        {showResults && (
          <div className="mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card-hover">
            {searching ? (
              <p className="flex items-center gap-2 px-3.5 py-3 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" /> Searching…
              </p>
            ) : searchError ? (
              <p className="px-3.5 py-3 text-sm text-amber-700">{searchError}</p>
            ) : (
              <ul className="max-h-64 overflow-y-auto">
                {results.map((result, index) => (
                  <li key={`${result.lat}-${result.lng}-${index}`}>
                    <button
                      type="button"
                      onClick={() => chooseResult(result)}
                      className="block w-full px-3.5 py-2.5 text-left text-sm text-navy-900 transition-colors hover:bg-slate-50"
                    >
                      {result.displayName}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="border-t border-slate-100 px-3.5 py-1.5 text-[10px] text-slate-400">
              Search by OpenStreetMap Nominatim
            </p>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="absolute right-3 top-3 z-[1000] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={locate}
          className={controlButton}
          disabled={locating}
          aria-label="Use my current location"
          title="Use my current location"
        >
          {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />}
        </button>
        <button type="button" onClick={() => mapRef.current?.zoomIn()} className={controlButton} aria-label="Zoom in">
          <Plus className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => mapRef.current?.zoomOut()} className={controlButton} aria-label="Zoom out">
          <Minus className="h-4 w-4" />
        </button>
      </div>

      {/* Guidance / permission notice */}
      {notice ? (
        <p className="absolute inset-x-3 bottom-3 z-[1000] rounded-xl bg-amber-50/95 px-3.5 py-2.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200 backdrop-blur">
          {notice}
        </p>
      ) : !value ? (
        <p className="absolute inset-x-0 bottom-4 z-[1000] mx-auto w-max max-w-[90%] rounded-full bg-navy-900/85 px-3.5 py-1.5 text-center text-xs font-medium text-white backdrop-blur">
          Click the map to drop a pin, or search for a place
        </p>
      ) : null}
    </div>
  );
}
