import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, FileText, Home, LogOut, MapPinPlus, Menu, User, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { useReports } from '@/hooks/useReports';
import { notificationStore } from '@/services/notificationService';
import { cn } from '@/utils/cn';

const nav = [
  { to: '/dashboard', label: 'Overview', icon: Home, end: true },
  { to: '/dashboard/report', label: 'Report an Issue', icon: MapPinPlus },
  { to: '/dashboard/reports', label: 'My Reports', icon: FileText },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
];

export function CitizenLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const reports = useReports();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const update = () => {
      if (user) setUnread(notificationStore.getForUser(user.id).filter((n) => !n.isRead).length);
    };
    update();
    return notificationStore.subscribe(update);
  }, [user]);

  useEffect(() => setOpen(false), [location.pathname]);

  const myReports = user ? reports.filter((r) => r.userId === user.id).length : 0;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/" aria-label="CivicLens home">
          <Logo dark />
        </Link>
        <button className="rounded-lg p-2 text-slate-300 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Dashboard">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-royal text-white shadow-sm shadow-royal/40'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )
            }
          >
            <Icon className="h-5 w-5" />
            {label}
            {label === 'Notifications' && unread > 0 && (
              <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">
                {unread}
              </span>
            )}
            {label === 'My Reports' && myReports > 0 && (
              <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                {myReports}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        {user && (
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <Avatar text={user.avatar} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={async () => {
            await logout();
            navigate('/');
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-5 w-5" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-off-white">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-navy-900 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-900/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy-900 shadow-card-hover animate-fade-in">{sidebar}</aside>
        </div>
      )}
      <div className="flex min-h-screen w-full flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <button className="rounded-lg p-2 text-navy-900" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-6 w-6" />
          </button>
          <Link to="/"><Logo /></Link>
          <Link to="/dashboard/notifications" className="relative rounded-lg p-2 text-navy-900" aria-label="Notifications">
            <Bell className="h-6 w-6" />
            {unread > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-rose-500" />}
          </Link>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
