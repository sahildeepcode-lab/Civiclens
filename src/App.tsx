import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ToastProvider } from '@/components/ui/ToastProvider';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CitizenLayout } from '@/layouts/CitizenLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { LandingPage } from '@/pages/public/LandingPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ExplorePage } from '@/pages/public/ExplorePage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { CitizenDashboard } from '@/pages/citizen/CitizenDashboard';
import { ReportIssuePage } from '@/pages/citizen/ReportIssuePage';
import { MyReportsPage } from '@/pages/citizen/MyReportsPage';
import { CitizenReportDetail } from '@/pages/citizen/CitizenReportDetail';
import { NotificationsPage } from '@/pages/citizen/NotificationsPage';
import { ProfilePage } from '@/pages/citizen/ProfilePage';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminReportsPage } from '@/pages/admin/AdminReportsPage';
import { AdminReportDetail } from '@/pages/admin/AdminReportDetail';
import { AdminMapPage } from '@/pages/admin/AdminMapPage';
import { AnalyticsPage } from '@/pages/admin/AnalyticsPage';
import { UsersPage } from '@/pages/admin/UsersPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

/** Landing route for a given app role (derived from the DB profile, see authService). */
function homeFor(role: 'citizen' | 'authority'): string {
  return role === 'authority' ? '/admin' : '/dashboard';
}

/** Full-page loader shown while the session and profile are being resolved. */
function AuthLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-off-white">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-royal" />
        <p className="text-sm font-medium text-slate-500">Loading…</p>
      </div>
    </div>
  );
}

/**
 * Guards a route by role. The role always comes from the authenticated user's
 * database profile (see authService) — never from client input or user metadata.
 */
function RequireRole({ role, children }: { role: 'citizen' | 'authority'; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <AuthLoading />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />;

  return <>{children}</>;
}

/** Keeps already-authenticated users away from the public auth pages. */
function RedirectIfAuthed({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return <AuthLoading />;
  if (user) return <Navigate to={homeFor(user.role)} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ScrollToTop />
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/explore" element={<ExplorePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route
            path="/login"
            element={
              <RedirectIfAuthed>
                <LoginPage />
              </RedirectIfAuthed>
            }
          />
          <Route
            path="/signup"
            element={
              <RedirectIfAuthed>
                <SignupPage />
              </RedirectIfAuthed>
            }
          />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          <Route
            path="/dashboard"
            element={
              <RequireRole role="citizen">
                <CitizenLayout />
              </RequireRole>
            }
          >
            <Route index element={<CitizenDashboard />} />
            <Route path="report" element={<ReportIssuePage />} />
            <Route path="reports" element={<MyReportsPage />} />
            <Route path="reports/:id" element={<CitizenReportDetail />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route
            path="/admin"
            element={
              <RequireRole role="authority">
                <AdminLayout />
              </RequireRole>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="reports/:id" element={<AdminReportDetail />} />
            <Route path="map" element={<AdminMapPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
