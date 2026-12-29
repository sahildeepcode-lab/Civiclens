import { useCallback, useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { LocationMapPicker } from '@/components/maps/LocationMapPicker';
import { geocodingService } from '@/services/geocodingService';
import { Field, Input } from '@/components/ui/Input';

export interface PickedLocation {
  lat: number;
  lng: number;
  name: string;
}

/** Keep the auto-filled name readable by trimming a long Nominatim address. */
const shortenAddress = (address: string): string => {
  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.slice(0, 3).join(', ') || address;
};

export function LocationPicker({
  value,
  onChange,
  error,
}: {
  value: PickedLocation | null;
  onChange: (loc: PickedLocation | null) => void;
  error?: string;
}) {
  const [name, setName] = useState(value?.name ?? '');
  const [latText, setLatText] = useState(value ? String(value.lat) : '');
  const [lngText, setLngText] = useState(value ? String(value.lng) : '');
  const [coordError, setCoordError] = useState('');
  const [address, setAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  const [resolving, setResolving] = useState(false);

  const valueRef = useRef(value);
  const nameRef = useRef(name);
  const nameTouchedRef = useRef(false);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);
  useEffect(() => {
    nameRef.current = name;
  }, [name]);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Keep the manual coordinate fields in step with the map marker.
  useEffect(() => {
    setLatText(value ? String(value.lat) : '');
    setLngText(value ? String(value.lng) : '');
  }, [value?.lat, value?.lng]);

  const handlePoint = useCallback((point: { lat: number; lng: number }) => {
    onChangeRef.current({ lat: point.lat, lng: point.lng, name: nameRef.current });
  }, []);

  // Reverse-geocode the selected coordinates into a readable address (debounced).
  useEffect(() => {
    if (!value) {
      setAddress('');
      setAddressError('');
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      setResolving(true);
      geocodingService
        .reverse(value.lat, value.lng)
        .then((found) => {
          if (cancelled) return;
          setAddressError('');
          setAddress(found ?? '');
          // Auto-fill the name from the address until the citizen edits it themselves.
          if (found && !nameTouchedRef.current) {
            const short = shortenAddress(found);
            setName(short);
            nameRef.current = short;
            const current = valueRef.current;
            if (current) onChangeRef.current({ ...current, name: short });
          }
        })
        .catch(() => {
          if (cancelled) return;
          setAddress('');
          setAddressError('Could not look up the address for these coordinates.');
        })
        .finally(() => {
          if (!cancelled) setResolving(false);
        });
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.lat, value?.lng]);

  const handleNameChange = (next: string) => {
    nameTouchedRef.current = true;
    setName(next);
    nameRef.current = next;
    const current = valueRef.current;
    if (current) onChangeRef.current({ ...current, name: next });
  };

  const applyManual = () => {
    const lat = Number(latText);
    const lng = Number(lngText);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      setCoordError('Enter valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    setCoordError('');
    onChangeRef.current({ lat, lng, name: nameRef.current });
  };

  return (
    <div className="space-y-4">
      <LocationMapPicker
        value={value ? { lat: value.lat, lng: value.lng } : null}
        onChange={handlePoint}
        className="h-72 w-full"
      />

      {address ? (
        <p className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 ring-1 ring-inset ring-emerald-200">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{address}</span>
        </p>
      ) : resolving ? (
        <p className="text-xs text-slate-500">Looking up the address…</p>
      ) : addressError ? (
        <p className="text-xs font-medium text-amber-700">{addressError}</p>
      ) : null}

      {value ? (
        <p className="text-sm text-slate-600">
          Selected coordinates:{' '}
          <span className="font-semibold text-navy-900">
            {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
          </span>
        </p>
      ) : (
        <p className="text-sm text-slate-500">
          No location selected yet — click the map, search for a place, or use your current position.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Latitude">
          <Input
            inputMode="decimal"
            placeholder="e.g. 19.07600"
            value={latText}
            onChange={(e) => setLatText(e.target.value)}
            onBlur={applyManual}
          />
        </Field>
        <Field label="Longitude">
          <Input
            inputMode="decimal"
            placeholder="e.g. 72.87770"
            value={lngText}
            onChange={(e) => setLngText(e.target.value)}
            onBlur={applyManual}
          />
        </Field>
        <Field label="Location name" hint="Shown to city crews on the report.">
          <Input
            placeholder="e.g. Northgate Avenue"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
          />
        </Field>
      </div>

      {coordError && (
        <p className="text-xs font-medium text-rose-600" role="alert">
          {coordError}
        </p>
      )}
      {error && (
        <p className="text-xs font-medium text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
