/**
 * Free geocoding via OpenStreetMap Nominatim. No API key is required, which
 * keeps the citizen location step fully functional without any secret.
 *
 * Usage policy: Nominatim asks for a maximum of ~1 request per second and clear
 * attribution — the UI debounces reverse lookups and only searches on explicit
 * user action, and credits OpenStreetMap in the map attribution.
 */

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const DEFAULT_SEARCH_LIMIT = 5;
const REQUEST_TIMEOUT_MS = 12000;

export interface GeocodeResult {
  displayName: string;
  lat: number;
  lng: number;
}

interface NominatimSearchItem {
  display_name: string;
  lat: string;
  lon: string;
}

interface NominatimReverseItem {
  display_name?: string;
  error?: string;
}

/** Fetch JSON with a timeout and human-readable failures. */
async function requestJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('The location service is unavailable right now.');
    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('The location lookup timed out. Please try again.');
    }
    throw err instanceof Error ? err : new Error('Location lookup failed.');
  } finally {
    clearTimeout(timer);
  }
}

export const geocodingService = {
  /** Resolve a place name or address to a list of candidate coordinates. */
  async search(query: string, limit = DEFAULT_SEARCH_LIMIT): Promise<GeocodeResult[]> {
    const q = query.trim();
    if (!q) return [];
    const url = `${NOMINATIM_BASE}/search?format=jsonv2&addressdetails=0&limit=${limit}&q=${encodeURIComponent(q)}`;
    const data = await requestJson<NominatimSearchItem[]>(url);
    return (data ?? [])
      .map((item) => ({
        displayName: item.display_name,
        lat: Number(item.lat),
        lng: Number(item.lon),
      }))
      .filter((result) => Number.isFinite(result.lat) && Number.isFinite(result.lng));
  },

  /** Resolve coordinates to a readable address, or null when none is found. */
  async reverse(lat: number, lng: number): Promise<string | null> {
    const url = `${NOMINATIM_BASE}/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    const data = await requestJson<NominatimReverseItem>(url);
    if (data.error) return null;
    const name = data.display_name?.trim();
    return name ? name : null;
  },
};
