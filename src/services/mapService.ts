/**
 * Map integration layer. All map views funnel through here so Mapbox GL JS can
 * be swapped in without touching pages. The token is read from the
 * VITE_MAPBOX_ACCESS_TOKEN environment variable; when it is absent every map
 * renders a clearly labelled demo placeholder instead of a blank area.
 */
export const MAPBOX_TOKEN: string | undefined =
  (import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string | undefined) || undefined;

export const hasMapboxToken = (): boolean => Boolean(MAPBOX_TOKEN && MAPBOX_TOKEN.length > 0);

export const DEFAULT_MAP_CENTER = { lat: 40.7412, lng: -73.9872 }; // demo city center
export const DEFAULT_MAP_ZOOM = 12.5;

export const MAPBOX_STYLE = 'mapbox://styles/mapbox/light-v11';

export interface MapMarkerSpec {
  id: string;
  lat: number;
  lng: number;
  color: string;
  label: string;
  priority: string;
}

export const buildMarkerSpecs = <T extends { id: string; latitude: number; longitude: number }>(
  items: T[],
  colorOf: (item: T) => string,
  priorityOf: (item: T) => string
): MapMarkerSpec[] =>
  items
    .filter((i) => Number.isFinite(i.latitude) && Number.isFinite(i.longitude))
    .map((i) => ({
      id: i.id,
      lat: i.latitude,
      lng: i.longitude,
      color: colorOf(i),
      label: i.id,
      priority: priorityOf(i),
    }));

export const mapboxScriptUrl = (): string =>
  `https://api.mapbox.com/mapbox-gl-js/v3.6.0/mapbox-gl.js`;

export const mapboxCssUrl = (): string =>
  `https://api.mapbox.com/mapbox-gl-js/v3.6.0/mapbox-gl.css`;
