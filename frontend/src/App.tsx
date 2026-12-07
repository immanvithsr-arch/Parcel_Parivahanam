import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, UserRole } from './context/AuthContext';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/public/HomePage';

const AdminLayout = lazy(() => import('./components/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const PublicTrackPage = lazy(() => import('./pages/public/PublicTrackPage').then((m) => ({ default: m.PublicTrackPage })));
const PublicBulkTrackPage = lazy(() => import('./pages/public/PublicBulkTrackPage').then((m) => ({ default: m.PublicBulkTrackPage })));
const ServicesPage = lazy(() => import('./pages/public/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const PinCodeSearchPage = lazy(() => import('./pages/public/PinCodeSearchPage').then((m) => ({ default: m.PinCodeSearchPage })));
const HelpCentrePage = lazy(() => import('./pages/public/HelpCentrePage').then((m) => ({ default: m.HelpCentrePage })));
const ContactComplaintsPage = lazy(() => import('./pages/public/ContactComplaintsPage').then((m) => ({ default: m.ContactComplaintsPage })));
const LoginPage = lazy(() => import('./pages/public/LoginPage').then((m) => ({ default: m.LoginPage })));

const DashboardPage = lazy(() => import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const BookParcelPage = lazy(() => import('./pages/admin/BookParcelPage').then((m) => ({ default: m.BookParcelPage })));
const ManageParcelsPage = lazy(() => import('./pages/admin/ManageParcelsPage').then((m) => ({ default: m.ManageParcelsPage })));
const InternalTrackPage = lazy(() => import('./pages/admin/InternalTrackPage').then((m) => ({ default: m.InternalTrackPage })));
const InternalBulkTrackPage = lazy(() => import('./pages/admin/InternalBulkTrackPage').then((m) => ({ default: m.InternalBulkTrackPage })));
const StatusUpdatesPage = lazy(() => import('./pages/admin/StatusUpdatesPage').then((m) => ({ default: m.StatusUpdatesPage })));
const CustomersPage = lazy(() => import('./pages/admin/CustomersPage').then((m) => ({ default: m.CustomersPage })));
const AgentsPage = lazy(() => import('./pages/admin/AgentsPage').then((m) => ({ default: m.AgentsPage })));
const AttemptsPage = lazy(() => import('./pages/admin/AttemptsPage').then((m) => ({ default: m.AttemptsPage })));
const PodPage = lazy(() => import('./pages/admin/PodPage').then((m) => ({ default: m.PodPage })));
const ComplaintsPage = lazy(() => import('./pages/admin/ComplaintsPage').then((m) => ({ default: m.ComplaintsPage })));
const ReportsPage = lazy(() => import('./pages/admin/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const SettingsUsersPage = lazy(() => import('./pages/admin/SettingsUsersPage').then((m) => ({ default: m.SettingsUsersPage })));

const PageLoader = () => (
  <div className="p-10 text-center text-sm text-stone-600">Loading...</div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: UserRole[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/admin" replace />;
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Customer Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/track" element={<PublicTrackPage />} />
              <Route path="/track/:trackingNumber" element={<PublicTrackPage />} />
              <Route path="/bulk-tracking" element={<PublicBulkTrackPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/pincode-search" element={<PinCodeSearchPage />} />
              <Route path="/help" element={<HelpCentrePage />} />
              <Route path="/contact" element={<ContactComplaintsPage />} />
              <Route path="/login" element={<LoginPage />} />
            </Route>

            {/* Internal Administration & Courier Operations Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="book" element={<ProtectedRoute roles={['ADMIN', 'STAFF']}><BookParcelPage /></ProtectedRoute>} />
              <Route path="parcels" element={<ManageParcelsPage />} />
              <Route path="track" element={<InternalTrackPage />} />
              <Route path="bulk-track" element={<ProtectedRoute roles={['ADMIN', 'STAFF']}><InternalBulkTrackPage /></ProtectedRoute>} />
              <Route path="status-updates" element={<StatusUpdatesPage />} />
              <Route path="customers" element={<ProtectedRoute roles={['ADMIN', 'STAFF']}><CustomersPage /></ProtectedRoute>} />
              <Route path="agents" element={<ProtectedRoute roles={['ADMIN', 'STAFF']}><AgentsPage /></ProtectedRoute>} />
              <Route path="attempts" element={<AttemptsPage />} />
              <Route path="pod" element={<PodPage />} />
              <Route path="pincodes" element={<PinCodeSearchPage />} />
              <Route path="complaints" element={<ProtectedRoute roles={['ADMIN', 'STAFF']}><ComplaintsPage /></ProtectedRoute>} />
              <Route path="reports" element={<ProtectedRoute roles={['ADMIN', 'STAFF']}><ReportsPage /></ProtectedRoute>} />
              <Route path="settings" element={<ProtectedRoute roles={['ADMIN']}><SettingsUsersPage /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
