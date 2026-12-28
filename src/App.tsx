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
import { EmptyState } from '@/components/ui/EmptyState';
import { ShieldOff } from 'lucide-react';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function RequireRole({ role, children }: { role: 'citizen' | 'authority'; children: React.ReactNode }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (user.role !== role) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <EmptyState
          icon={<ShieldOff className="h-7 w-7" />}
          title={role === 'citizen' ? 'This area is for citizens' : 'This area is for city authorities'}
          message={`You are signed in as ${user.role === 'citizen' ? 'a citizen' : 'an authority account'}. Switch accounts to continue.`}
          action={
            <a href="/" className="rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-dark">
              Back to home
            </a>
          }
        />
      </div>
    );
  }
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
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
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
