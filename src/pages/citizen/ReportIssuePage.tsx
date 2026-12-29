import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  MapPin,
  MapPinPlus,
  Sparkles,
} from 'lucide-react';
import type { AIAnalysisResult, ReportCategory, ReportPriority } from '@/types';
import { REPORT_CATEGORIES, REPORT_PRIORITIES } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/ToastProvider';
import { aiService } from '@/services/aiService';
import { citizenReportService } from '@/services/citizenReportService';
import { ImageUploader } from '@/components/reports/ImageUploader';
import { LocationPicker } from '@/components/reports/LocationPicker';
import type { PickedLocation } from '@/components/reports/LocationPicker';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input, Select, Textarea } from '@/components/ui/Input';
import { PriorityBadge } from '@/components/ui/PriorityBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { PRIORITY_LABELS } from '@/utils/format';
import { cn } from '@/utils/cn';

const STEP_LABELS = ['Photo', 'Location', 'AI Analysis', 'Review'];

const aiStepLabels = [
  'Preparing image for analysis',
  'Detecting issue category',
  'Estimating priority',
  'Composing summary',
];

export function ReportIssuePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState('');
  const [location, setLocation] = useState<PickedLocation | null>(null);
  const [locationError, setLocationError] = useState('');
  const [analysing, setAnalysing] = useState(false);
  const [aiStep, setAiStep] = useState(0);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [aiError, setAiError] = useState('');
  const [aiUsed, setAiUsed] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ReportCategory | ''>('');
  const [subcategory, setSubcategory] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<ReportPriority | ''>('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState('');

  // Local object URLs must be revoked to avoid leaks.
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  // Simulated AI progress ticker.
  useEffect(() => {
    if (!analysing) return;
    const t = setInterval(() => setAiStep((s) => Math.min(s + 1, aiStepLabels.length - 1)), 600);
    return () => clearInterval(t);
  }, [analysing]);

  if (!user) return null;

  const runAnalysis = async () => {
    if (!file) {
      setAiError('Add a photo before running the AI analysis.');
      return;
    }
    setAnalysing(true);
    setAiError('');
    setAiStep(0);
    try {
      const result = await aiService.analyseImage(file);
      setAiResult(result);
      setAiUsed(true);
      // Pre-fill the editable fields with the AI suggestions; the citizen can change anything.
      setTitle((prev) => prev || result.title);
      setCategory(result.category);
      setSubcategory((prev) => prev || result.subcategory);
      setDescription((prev) => prev || result.description);
      setPriority(result.priority);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI analysis failed. Please try again.');
    } finally {
      setAnalysing(false);
    }
  };

  const next = () => {
    if (step === 0 && !file && !previewUrl) {
      setImageError('Add a photo of the issue so crews know what to expect.');
      return;
    }
    if (step === 1) {
      if (!location) {
        setLocationError('Set your location on the map, search for a place, or enter coordinates.');
        return;
      }
      if (!location.name.trim()) {
        setLocationError('Give the location a short name so crews can find it.');
        return;
      }
      setLocationError('');
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!user || !title.trim() || !category || !description.trim() || !priority || !location) return;
    setSubmitting(true);
    try {
      const imagePath = file ? await citizenReportService.uploadImage(user.id, file) : null;
      const report = await citizenReportService.createReport({
        userId: user.id,
        title: title.trim(),
        category,
        subcategory: subcategory.trim() || aiResult?.subcategory || 'General',
        description: description.trim(),
        latitude: location.lat,
        longitude: location.lng,
        locationName: location.name.trim(),
        imagePath,
        priority,
        aiSummary: aiResult?.description ?? 'No AI analysis was run for this report.',
        aiConfidence: aiResult?.confidence ?? 0,
      });
      setSubmittedId(report.id);
      showToast({ type: 'success', title: 'Report submitted', message: `Your report ${report.id} is now in the queue.` });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Could not submit report',
        message: err instanceof Error ? err.message : 'Please try again in a moment.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = Boolean(title.trim() && category && description.trim() && priority && location);

  if (submittedId) {
    return (
      <div className="mx-auto max-w-2xl animate-fade-in">
        <Card className="p-10 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="mt-6 text-2xl font-bold text-navy-900">Report submitted</h1>
          <p className="mt-2 text-slate-600">
            Your report <span className="font-semibold text-royal">{submittedId}</span> has entered
            the triage queue. You will be notified as its status changes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={`/dashboard/reports/${submittedId}`}>
              <Button size="lg">View my report</Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="secondary">Back to dashboard</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl animate-fade-in">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal/10 text-royal">
          <MapPinPlus className="h-6 w-6" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">Report an Issue</h1>
          <p className="text-sm text-slate-600">Four quick steps. Save your progress as you go.</p>
        </div>
      </div>

      {/* Stepper */}
      <ol className="mt-8 flex items-center gap-2" aria-label="Progress">
        {STEP_LABELS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <button
              onClick={() => i < step && setStep(i)}
              disabled={i > step}
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all',
                i < step
                  ? 'bg-emerald-500 text-white'
                  : i === step
                    ? 'bg-royal text-white shadow-sm shadow-royal/40'
                    : 'bg-slate-200 text-slate-500'
              )}
              aria-current={i === step ? 'step' : undefined}
              aria-label={`Step ${i + 1}: ${label}`}
            >
              {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </button>
            <span className={cn('hidden text-xs font-semibold sm:block', i === step ? 'text-navy-900' : 'text-slate-400')}>
              {label}
            </span>
            {i < STEP_LABELS.length - 1 && <span className="h-px flex-1 bg-slate-200" />}
          </li>
        ))}
      </ol>

      <Card className="mt-6 p-6 sm:p-8">
        {step === 0 && (
          <div className="animate-fade-in">
            <h2 className="text-lg font-semibold text-navy-900">Add a photo of the problem</h2>
            <p className="mt-1 text-sm text-slate-500">
              A clear, close photo helps the AI classify the issue and helps crews prepare.
            </p>
            <div className="mt-6">
              <ImageUploader file={file} previewUrl={previewUrl} onChange={setFile} error={imageError} />
            </div>
            <p className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-xs leading-relaxed text-sky-800 ring-1 ring-inset ring-sky-200">
              Your photo is uploaded securely and attached to your report. It is stored privately
              and only you can access it.
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-lg font-semibold text-navy-900">Where is the issue?</h2>
            <p className="mt-1 text-sm text-slate-500">
              Click the map to drop a pin, search for a place, or use your current position.
            </p>
            <div className="mt-6">
              <LocationPicker value={location} onChange={setLocation} error={locationError} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-navy-900">AI analysis</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Powered by AI. Your photo is analysed to suggest a category, title, description
                  and priority — edit anything you disagree with.
                </p>
              </div>
              {!aiUsed && (
                <Button onClick={runAnalysis} loading={analysing}>
                  <Sparkles className="h-4 w-4" /> {aiError ? 'Try again' : 'Analyse with AI'}
                </Button>
              )}
            </div>

            {analysing && (
              <div className="mt-6 rounded-2xl border border-royal/20 bg-royal/5 p-8 text-center animate-fade-in">
                <span className="relative mx-auto flex h-16 w-16 items-center justify-center">
                  <span className="absolute inset-0 animate-ping-slow rounded-full bg-royal/30" />
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-royal text-white shadow-lg shadow-royal/40">
                    <Sparkles className="h-7 w-7" />
                  </span>
                </span>
                <p className="mt-5 text-sm font-semibold text-navy-900">{aiStepLabels[aiStep]}…</p>
                <div className="mx-auto mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-royal/15">
                  <div
                    className="h-full rounded-full bg-royal transition-all duration-500"
                    style={{ width: `${((aiStep + 1) / aiStepLabels.length) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {aiResult && !analysing && (
              <div className="mt-6 space-y-4 animate-fade-in">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Detected category">
                    <Select value={category} onChange={(e) => setCategory(e.target.value as ReportCategory)}>
                      <option value="" disabled>Choose a category</option>
                      {REPORT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Subcategory">
                    <Input
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      placeholder="e.g. Pothole, Missed collection"
                    />
                  </Field>
                </div>
                <Field label="Issue title" hint="A short headline for your report.">
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Deep pothole near the bus stop"
                  />
                </Field>
                <Field label="Description">
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the problem — size, how long it has been there, anything crews should know."
                  />
                </Field>
                <Field label="Suggested priority">
                  <Select value={priority} onChange={(e) => setPriority(e.target.value as ReportPriority)}>
                    <option value="" disabled>Choose a priority</option>
                    {REPORT_PRIORITIES.map((p) => (
                      <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                    ))}
                  </Select>
                </Field>

                <div className="rounded-2xl border border-slate-200 bg-off-white p-5">
                  <p className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <Sparkles className="h-4 w-4 text-royal" /> AI suggestion
                    <span className="ml-auto rounded-full bg-white px-2.5 py-1 text-xs font-bold text-royal ring-1 ring-royal/20">
                      {aiResult.confidence}% confidence
                    </span>
                  </p>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex gap-2">
                      <dt className="w-32 shrink-0 text-slate-500">Detected issue</dt>
                      <dd className="font-medium text-navy-900">{aiResult.category} — {aiResult.subcategory}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-32 shrink-0 text-slate-500">Suggested title</dt>
                      <dd className="font-medium text-navy-900">{aiResult.title}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-32 shrink-0 text-slate-500">AI description</dt>
                      <dd className="text-slate-700">{aiResult.description}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="w-32 shrink-0 text-slate-500">Suggested action</dt>
                      <dd className="text-slate-700">{aiResult.recommendedAction}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt className="w-32 shrink-0 text-slate-500">Suggested priority</dt>
                      <dd><PriorityBadge priority={aiResult.priority} /></dd>
                    </div>
                  </dl>
                  <p className="mt-4 text-xs text-slate-400">
                    AI-generated from your photo. Fields above are pre-filled and fully editable.
                  </p>
                </div>
              </div>
            )}

            {aiError && !analysing && (
              <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 animate-fade-in">
                <p className="flex items-center gap-2 text-sm font-semibold text-rose-700">
                  <AlertTriangle className="h-4 w-4" /> Analysis could not be completed
                </p>
                <p className="mt-1.5 text-sm text-rose-700">{aiError}</p>
                <p className="mt-1.5 text-xs text-rose-600">
                  You can try again with a clearer photo, or continue and fill in the details yourself.
                </p>
              </div>
            )}

            {!aiResult && !analysing && !aiError && (
              <div className="mt-6">
                <EmptyState
                  icon={<Sparkles className="h-7 w-7" />}
                  title="No analysis yet"
                  message="Run the AI analysis to pre-fill the category, title, description and priority from your photo — then edit anything you disagree with."
                />
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <h2 className="text-lg font-semibold text-navy-900">Review and submit</h2>
            <p className="mt-1 text-sm text-slate-500">Check everything looks right before it goes to the city team.</p>
            <form onSubmit={submit} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-sm font-medium text-navy-900">Photo</p>
                  {previewUrl ? (
                    <img src={previewUrl} alt="Selected issue" className="h-40 w-full rounded-xl object-cover" />
                  ) : (
                    <div className="flex h-40 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Camera className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="space-y-3 text-sm">
                  <p className="flex items-center gap-2 text-slate-700">
                    <MapPin className="h-4 w-4 text-royal" />
                    <span className="font-medium text-navy-900">{location?.name}</span>
                  </p>
                  <p className="text-slate-600">
                    {location?.lat.toFixed(5)}, {location?.lng.toFixed(5)}
                  </p>
                  <p className="rounded-xl bg-off-white px-3.5 py-2.5 text-slate-700 ring-1 ring-slate-200">
                    <span className="font-medium text-navy-900">{category || 'No category'}</span>
                    {subcategory && <> — {subcategory}</>}
                  </p>
                  {priority && <PriorityBadge priority={priority} />}
                </div>
              </div>
              <Field label="Issue title">
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="A short headline for your report" />
              </Field>
              <Field label="Description">
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
              </Field>
              <Field label="Priority">
                <Select value={priority} onChange={(e) => setPriority(e.target.value as ReportPriority)}>
                  <option value="" disabled>Choose a priority</option>
                  {REPORT_PRIORITIES.map((p) => (
                    <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                  ))}
                </Select>
              </Field>

              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
                <Button type="button" variant="secondary" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button type="submit" size="lg" loading={submitting} disabled={!canSubmit}>
                  Submit report <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* step nav */}
        {step < 3 && (
          <div className="mt-8 flex justify-between border-t border-slate-200 pt-6">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <Button onClick={next}>
              {step === 2 ? 'Review' : 'Continue'} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </Card>

      {step === 2 && aiUsed && !analysing && (
        <div className="mt-4 flex justify-end">
          <Button variant="ghost" onClick={() => setStep(3)}>
            Skip to review <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
