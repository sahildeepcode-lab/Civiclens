import { useState } from 'react';
import { Crosshair, Loader2, MapPin } from 'lucide-react';
import { CivicMap } from '@/components/maps/CivicMap';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Input';
import { DEFAULT_MAP_CENTER } from '@/services/mapService';
import type { Report } from '@/types';

export interface PickedLocation {
  lat: number;
  lng: number;
  name: string;
}

export function LocationPicker({
  value,
  onChange,
  error,
}: {
  value: PickedLocation | null;
  onChange: (loc: PickedLocation | null) => void;
  error?: string;
}) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [latText, setLatText] = useState(value ? String(value.lat) : '');
  const [lngText, setLngText] = useState(value ? String(value.lng) : '');

  const useGps = () => {
    setGpsError('');
    if (!('geolocation' in navigator)) {
      setGpsError('Location is not available in this browser. Enter coordinates manually.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const loc: PickedLocation = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
          name: 'My current location',
        };
        setLatText(String(loc.lat));
        setLngText(String(loc.lng));
        onChange(loc);
      },
      () => {
        setGpsLoading(false);
        setGpsError('We could not access your location. Drop a pin or enter coordinates manually.');
      },
      { timeout: 8000 }
    );
  };

  const applyManual = () => {
    const lat = Number(latText);
    const lng = Number(lngText);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setGpsError('Enter valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    setGpsError('');
    onChange({ lat, lng, name: value?.name && value.name !== 'My current location' ? value.name : 'Pinned location' });
  };

  const mockReport: Report | null = value
    ? ({
        id: 'preview',
        latitude: value.lat,
        longitude: value.lng,
        category: 'Other',
        title: 'Selected location',
        locationName: value.name,
      } as unknown as Report)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="secondary" onClick={useGps} loading={gpsLoading}>
          {!gpsLoading && <Crosshair className="h-4 w-4" />}
          Use my current location
        </Button>
        {value && (
          <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
            <MapPin className="h-4 w-4" /> {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
          </span>
        )}
      </div>

      {gpsError && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700" role="alert">
          {gpsError}
        </p>
      )}

      <div className="relative">
        {mockReport ? (
          <CivicMap reports={[mockReport]} className="h-64 w-full" compact />
        ) : (
          <CivicMap reports={[]} className="h-64 w-full" compact />
        )}
        {!value && (
          <p className="absolute inset-x-0 bottom-4 mx-auto w-max rounded-full bg-navy-900/85 px-3.5 py-1.5 text-xs font-medium text-white">
            {gpsLoading ? <Loader2 className="mr-1 inline h-3 w-3 animate-spin" /> : null}
            Demo map — pick via GPS or enter coordinates below
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Latitude">
          <Input
            inputMode="decimal"
            placeholder="e.g. 40.7412"
            value={latText}
            onChange={(e) => setLatText(e.target.value)}
            onBlur={applyManual}
          />
        </Field>
        <Field label="Longitude">
          <Input
            inputMode="decimal"
            placeholder="e.g. -73.9872"
            value={lngText}
            onChange={(e) => setLngText(e.target.value)}
            onBlur={applyManual}
          />
        </Field>
        <Field label="Location name" hint="Shown on the report.">
          <Input
            placeholder="e.g. Northgate Avenue"
            value={value?.name ?? ''}
            onChange={(e) => {
              const name = e.target.value;
              onChange(value ? { ...value, name } : { lat: DEFAULT_MAP_CENTER.lat, lng: DEFAULT_MAP_CENTER.lng, name });
            }}
          />
        </Field>
      </div>
      {error && (
        <p className="text-xs font-medium text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
