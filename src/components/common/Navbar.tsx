import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { cn } from '@/utils/cn';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/explore', label: 'Explore Issues' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isScrolled = false; // navbar keeps a solid surface for contrast at all times

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="CivicLens home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                  isActive || (l.to === '/' && location.pathname === '/')
                    ? 'text-royal'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="rounded-lg px-3.5 py-2 text-sm font-semibold text-navy-900 transition-colors hover:text-royal"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="rounded-xl bg-royal px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-royal/30 transition-all hover:bg-royal-dark hover:shadow-md hover:shadow-royal/30"
          >
            Get Started
          </Link>
        </div>

        <button
          className="rounded-lg p-2 text-navy-900 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden animate-fade-in">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium',
                    isActive ? 'bg-royal/10 text-royal' : 'text-slate-700 hover:bg-slate-100'
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 flex gap-3 border-t border-slate-200 pt-4">
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl px-4 py-2.5 text-center text-sm font-semibold text-navy-900 ring-1 ring-slate-300"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl bg-royal px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Get Started
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
