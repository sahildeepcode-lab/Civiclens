import { useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { cn } from '@/utils/cn';

const MAX_MB = 8;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];

export function ImageUploader({
  file,
  previewUrl,
  onChange,
  error,
}: {
  file: File | null;
  previewUrl: string | null;
  onChange: (file: File | null) => void;
  error?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');

  const validateAndSet = (f: File | undefined | null) => {
    setLocalError('');
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setLocalError('That file type is not supported. Use JPG, PNG, WebP or HEIC.');
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setLocalError(`That image is larger than ${MAX_MB} MB. Please choose a smaller one.`);
      return;
    }
    onChange(f);
  };

  const displayUrl = previewUrl ?? (file ? URL.createObjectURL(file) : null);

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        className="hidden"
        onChange={(e) => validateAndSet(e.target.files?.[0])}
      />
      {displayUrl ? (
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card animate-fade-in">
          <img src={displayUrl} alt="Selected issue preview" className="h-64 w-full object-cover sm:h-80" />
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3">
            <p className="truncate text-sm text-slate-600">{file?.name ?? 'Selected image'}</p>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-royal transition-colors hover:bg-royal/10"
              >
                <ImagePlus className="h-3.5 w-3.5" /> Replace
              </button>
              <button
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            validateAndSet(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            'flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all',
            dragging
              ? 'border-royal bg-royal/5'
              : error || localError
                ? 'border-rose-300 bg-rose-50/40'
                : 'border-slate-300 bg-white hover:border-royal hover:bg-royal/5'
          )}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-royal/10 text-royal">
            <UploadCloud className="h-7 w-7" />
          </span>
          <p className="mt-4 text-sm font-semibold text-navy-900">Drag & drop a photo here</p>
          <p className="mt-1 text-sm text-slate-500">
            or <span className="font-semibold text-royal">browse files</span>
          </p>
          <p className="mt-3 text-xs text-slate-400">JPG, PNG, WebP or HEIC up to {MAX_MB} MB</p>
        </button>
      )}
      {(error || localError) && (
        <p className="mt-2 text-xs font-medium text-rose-600" role="alert">
          {localError || error}
        </p>
      )}
    </div>
  );
}
