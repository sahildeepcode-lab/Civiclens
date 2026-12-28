import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Map,
  MapPin,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IssueCardGrid } from '@/components/reports/IssueCard';
import { DEMO_STATISTICS } from '@/data/mockData';
import { useReports } from '@/hooks/useReports';
import { cn } from '@/utils/cn';

const steps = [
  {
    icon: Camera,
    title: 'Capture the Problem',
    text: 'Snap a photo of the issue and drop a pin. Thirty seconds is all it takes to document a pothole, broken light or blocked drain.',
  },
  {
    icon: Sparkles,
    title: 'AI Analyses the Issue',
    text: 'CivicLens classifies the problem, drafts a description and suggests a priority automatically — no forms to wrestle with.',
  },
  {
    icon: ClipboardCheck,
    title: 'Authorities Review the Report',
    text: 'The right department receives the report instantly, with location, evidence and AI context attached.',
  },
  {
    icon: CheckCircle2,
    title: 'Track the Resolution',
    text: 'Follow every status change in real time and see photo evidence when the work is done.',
  },
];

const features = [
  {
    icon: Sparkles,
    title: 'AI-Powered Image Analysis',
    text: 'Every report is automatically classified, described and prioritised the moment it is submitted.',
  },
  {
    icon: MapPin,
    title: 'GPS-Based Issue Reporting',
    text: 'One tap captures precise coordinates so crews find the problem the first time.',
  },
  {
    icon: Map,
    title: 'Interactive Civic Maps',
    text: 'Explore issues across the city on a live map with category and status filtering.',
  },
  {
    icon: CheckCircle2,
    title: 'Transparent Issue Tracking',
    text: 'Citizens see the full status history of their report, from submission to resolution evidence.',
  },
  {
    icon: BarChart3,
    title: 'Intelligent Analytics',
    text: 'Authorities spot trends, hotspots and resolution bottlenecks across the whole city.',
  },
  {
    icon: Bell,
    title: 'Automated Notifications',
    text: 'Everyone stays informed — citizens get progress updates, departments get new cases.',
  },
];

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="relative overflow-hidden rounded-3xl border border-navy-100 bg-white p-6 shadow-card-hover">
        {/* stylised map */}
        <div className="relative h-80 overflow-hidden rounded-2xl bg-[#E8EEF5] sm:h-96">
          <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden>
            <defs>
              <pattern id="heroGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0v40" fill="none" stroke="#D3DCE8" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#heroGrid)" />
            <path d="M-20 120 C 150 80, 260 180, 480 130" fill="none" stroke="#CBD8EA" strokeWidth="22" strokeLinecap="round" />
            <path d="M90 -20 C 110 130, 70 260, 130 420" fill="none" stroke="#CBD8EA" strokeWidth="14" strokeLinecap="round" />
            <path d="M240 -20 C 260 120, 220 260, 300 420" fill="none" stroke="#D8E2EE" strokeWidth="10" />
            <ellipse cx="80%" cy="78%" rx="110" ry="70" fill="#DCE9DC" />
            <ellipse cx="15%" cy="20%" rx="80" ry="55" fill="#DCE9DC" />
          </svg>

          {/* issue pins */}
          {[
            { left: '22%', top: '30%', color: 'bg-royal', delay: '0s' },
            { left: '58%', top: '22%', color: 'bg-amber-500', delay: '0.7s' },
            { left: '70%', top: '55%', color: 'bg-emerald-500', delay: '1.3s' },
            { left: '38%', top: '62%', color: 'bg-pink-500', delay: '1.8s' },
          ].map((pin, i) => (
            <span key={i} style={{ left: pin.left, top: pin.top, animationDelay: pin.delay }} className="absolute animate-float">
              <span className="relative block">
                <span className={cn('block h-4 w-4 rounded-full ring-2 ring-white shadow-md', pin.color)} />
                <span className={cn('absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 animate-ping-slow rounded-full', pin.color)} />
              </span>
            </span>
          ))}

          {/* floating report card */}
          <div className="absolute left-4 top-4 w-56 rounded-2xl bg-white/95 p-3.5 shadow-card-hover backdrop-blur animate-float sm:w-64" style={{ animationDuration: '6s' }}>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-royal/10 text-royal">
                <Camera className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-navy-900">New report received</p>
                <p className="text-[11px] text-slate-400">Northgate Ave · CL-1041</p>
              </div>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-3/4 rounded-full bg-royal" />
            </div>
            <p className="mt-1.5 text-[11px] font-medium text-royal">AI confidence 94%</p>
          </div>

          {/* floating AI chip */}
          <div className="absolute bottom-4 right-4 rounded-2xl bg-navy-900/95 px-4 py-3 shadow-card-hover backdrop-blur animate-float" style={{ animationDuration: '7s', animationDelay: '0.9s' }}>
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sparkles className="h-4 w-4 text-royal-light" />
              AI Analysis
            </p>
            <p className="mt-1 text-[11px] text-slate-300">Pothole detected · High priority</p>
          </div>

          {/* resolved badge */}
          <div className="absolute bottom-6 left-4 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 shadow-card backdrop-blur animate-float" style={{ animationDuration: '5.5s', animationDelay: '1.6s' }}>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span className="text-xs font-semibold text-navy-900">1,248 resolved this month</span>
          </div>
        </div>

        {/* stat strip */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          {[
            { label: 'Avg. response', value: '2.4 days' },
            { label: 'Resolution rate', value: '87%' },
            { label: 'Active areas', value: '46' },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-navy-50 px-3 py-2.5 text-center">
              <p className="text-sm font-bold text-navy-900">{s.value}</p>
              <p className="text-[11px] text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const reports = useReports();
  const recent = useMemo(() => reports.filter((r) => r.status !== 'rejected').slice(0, 6), [reports]);
  const stats = [
    { label: 'Issues Reported', value: DEMO_STATISTICS.totalIssuesReported.toLocaleString(), icon: TrendingUp },
    { label: 'Issues Resolved', value: DEMO_STATISTICS.issuesResolved.toLocaleString(), icon: CheckCircle2 },
    { label: 'Issues In Progress', value: DEMO_STATISTICS.issuesInProgress.toLocaleString(), icon: Loader2 },
    { label: 'Active Reporting Areas', value: DEMO_STATISTICS.activeReportingAreas, icon: Map },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-royal/5 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -left-40 top-64 h-[28rem] w-[28rem] rounded-full bg-royal-light/10 blur-3xl" aria-hidden />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:pt-24">
          <div className="animate-slide-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-royal/10 px-3.5 py-1.5 text-xs font-semibold text-royal ring-1 ring-royal/20">
              <Sparkles className="h-3.5 w-3.5" />
              AI-powered civic technology
            </span>
            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.1] tracking-tight text-navy-900 sm:text-5xl lg:text-[3.4rem]">
              Building Smarter Cities, <span className="text-royal">One Report at a Time.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
              Empowering communities with AI-powered civic reporting, intelligent issue detection
              and transparent infrastructure monitoring.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/dashboard/report">
                <Button size="lg" className="group">
                  Report an Issue
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link to="/explore">
                <Button size="lg" variant="secondary">
                  Explore Civic Issues
                </Button>
              </Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              Free for citizens · No account needed to explore the map
            </p>
          </div>
          <div className="animate-fade-in lg:pl-6">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-slate-400">
            Demonstration data — sample figures for preview purposes
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <Card key={s.label} hover className="p-6 text-center">
                <s.icon className="mx-auto h-6 w-6 text-royal" />
                <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy-900">{s.value}</p>
                <p className="mt-1 text-sm font-medium text-slate-500">{s.label}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">How CivicLens Works</h2>
          <p className="mt-4 text-lg text-slate-600">
            From street-level problem to verified fix, in four connected steps.
          </p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Card key={step.title} hover className="relative p-6">
              <span className="absolute right-5 top-5 text-5xl font-extrabold text-navy-50" aria-hidden>
                {i + 1}
              </span>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal/10 text-royal">
                <step.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-navy-900 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Everything a modern city needs
            </h2>
            <p className="mt-4 text-lg text-slate-400">
              One platform connecting citizens, AI analysis and department workflows.
            </p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 transition-all duration-300 hover:border-royal/50 hover:bg-white/10"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal/20 text-royal-light transition-colors group-hover:bg-royal group-hover:text-white">
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent issues */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">Recent Issues</h2>
            <p className="mt-3 text-lg text-slate-600">Live sample reports from the demonstration dataset.</p>
          </div>
          <Link to="/explore" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-royal">
            View all issues
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-10">
          <IssueCardGrid reports={recent} />
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-royal px-6 py-16 text-center shadow-card-hover sm:px-16">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" aria-hidden />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-navy-900/20 blur-2xl" aria-hidden />
          <h2 className="relative text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Spotted something broken on your street?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-blue-100">
            Report it in under a minute. CivicLens routes it to the right team and keeps you
            updated until it is fixed.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/dashboard/report">
              <Button size="lg" variant="navy" className="bg-navy-900 hover:bg-navy-700">
                Report an Issue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/signup">
              <Button size="lg" variant="secondary">
                Create an Account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
