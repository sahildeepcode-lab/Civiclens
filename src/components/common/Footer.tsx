import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

const columns = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore Issues', to: '/explore' },
      { label: 'Report an Issue', to: '/dashboard/report' },
      { label: 'About CivicLens', to: '/about' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Login', to: '/login' },
      { label: 'Create Account', to: '/signup' },
      { label: 'Citizen Dashboard', to: '/dashboard' },
      { label: 'Authority Console', to: '/admin' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo dark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Building Smarter Cities, One Report at a Time. CivicLens connects communities with
              the tools to report, track and resolve public infrastructure issues.
            </p>
            <div className="mt-5 space-y-2 text-sm text-slate-400">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-royal-light" /> hello@civiclens.app</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-royal-light" /> (555) 012-3456</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-royal-light" /> 400 Civic Plaza, Suite 200</p>
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-white">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-slate-400 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CivicLens. Demonstration environment with sample data.</p>
          <div className="flex gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Accessibility</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
