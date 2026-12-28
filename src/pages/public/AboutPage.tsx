import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  Eye,
  MapPinned,
  Sparkles,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const problems = [
  'Issues reported by phone or paper get lost between departments.',
  'Citizens have no way to see what happened to their report.',
  'Councils lack a single, prioritised view of city-wide infrastructure needs.',
];

const approach = [
  {
    icon: Sparkles,
    title: 'AI does the paperwork',
    text: 'Photo classification, drafted descriptions and priority scoring happen automatically, so reports arrive triaged.',
  },
  {
    icon: MapPinned,
    title: 'Location is the index',
    text: 'Every report carries precise coordinates, enabling maps, hotspot analysis and sensible crew routing.',
  },
  {
    icon: Eye,
    title: 'Transparency by default',
    text: 'Status history and resolution evidence are visible to the reporting citizen at every step.',
  },
];

const benefits = [
  {
    icon: Users,
    title: 'For citizens',
    points: ['Report in under a minute', 'Track progress in real time', 'See photo evidence of fixes'],
  },
  {
    icon: Building2,
    title: 'For authorities',
    points: ['Auto-triaged, prioritised queue', 'City-wide map and analytics', 'Full audit trail on every case'],
  },
];

const platformFeatures = [
  { icon: Sparkles, label: 'AI image analysis' },
  { icon: MapPinned, label: 'GPS reporting' },
  { icon: MapPinned, label: 'Interactive maps' },
  { icon: Eye, label: 'Transparent tracking' },
  { icon: BarChart3, label: 'Intelligent analytics' },
  { icon: Bell, label: 'Automated notifications' },
];

export function AboutPage() {
  return (
    <div>
      <section className="bg-white">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-royal/10 px-3.5 py-1.5 text-xs font-semibold text-royal ring-1 ring-royal/20">
            About CivicLens
          </span>
          <h1 className="mt-6 text-balance text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl">
            Cities work better when everyone can see the problems
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            CivicLens exists to close the gap between the people who know a streetlight is broken
            and the people who can fix it. We make reporting effortless, triage intelligent and
            progress visible.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-8">
            <h2 className="text-xl font-bold text-navy-900">The problem</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Most cities do not have a shortage of goodwill — they have a shortage of signal.
              When issues arrive by phone, email and hallway conversation, they are easy to lose
              and impossible to prioritise.
            </p>
            <ul className="mt-5 space-y-3">
              {problems.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                  {p}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-8">
            <h2 className="text-xl font-bold text-navy-900">Our mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Give every resident a direct, accountable channel to the teams that maintain their
              city — and give those teams the tools to respond intelligently.
            </p>
            <ul className="mt-5 space-y-3">
              {approach.map((a) => (
                <li key={a.title} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-royal/10 text-royal">
                    <a.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{a.title}</p>
                    <p className="text-sm text-slate-600">{a.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-navy-900">How AI improves civic reporting</h2>
        <div className="mx-auto mt-8 max-w-3xl space-y-4 text-center text-sm leading-relaxed text-slate-600">
          <p>
            When a citizen uploads a photo, the AI analysis step classifies the issue into one of
            eight categories, drafts a clear description, estimates a priority and recommends the
            department best placed to act — all before a human reads a word.
          </p>
          <p>
            That turns an unstructured complaint into a structured, routable work item. Authorities
            triage from a prioritised list instead of an inbox, and nothing sits unseen because it
            was described vaguely.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2">
            {benefits.map((b) => (
              <Card key={b.title} hover className="p-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal/10 text-royal">
                  <b.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-navy-900">{b.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {b.points.map((p) => (
                    <li key={p} className="flex items-center gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      {p}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-navy-900">Platform features</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {platformFeatures.map((f) => (
            <span
              key={f.label}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-navy-900 shadow-sm"
            >
              <f.icon className="h-4 w-4 text-royal" />
              {f.label}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-navy-900 px-6 py-14 text-center sm:px-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Ready to try it?</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-slate-400">
            Explore the demonstration environment with a citizen or authority account — no setup
            required.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/signup">
              <Button size="lg" className="bg-royal text-white hover:bg-royal-dark">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/explore">
              <Button size="lg" variant="secondary">
                Explore Issues
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
