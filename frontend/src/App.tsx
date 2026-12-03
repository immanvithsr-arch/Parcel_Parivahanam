import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth, UserRole } from './context/AuthContext';
import { PublicLayout } from './components/PublicLayout';
import { AdminLayout } from './components/AdminLayout';

import { HomePage } from './pages/public/HomePage';
import { PublicTrackPage } from './pages/public/PublicTrackPage';
import { PublicBulkTrackPage } from './pages/public/PublicBulkTrackPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { PinCodeSearchPage } from './pages/public/PinCodeSearchPage';
import { HelpCentrePage } from './pages/public/HelpCentrePage';
import { ContactComplaintsPage } from './pages/public/ContactComplaintsPage';
import { LoginPage } from './pages/public/LoginPage';

import { DashboardPage } from './pages/admin/DashboardPage';
import { BookParcelPage } from './pages/admin/BookParcelPage';
import { ManageParcelsPage } from './pages/admin/ManageParcelsPage';
import { InternalTrackPage } from './pages/admin/InternalTrackPage';
import { InternalBulkTrackPage } from './pages/admin/InternalBulkTrackPage';
import { StatusUpdatesPage } from './pages/admin/StatusUpdatesPage';
import { CustomersPage } from './pages/admin/CustomersPage';
import { AgentsPage } from './pages/admin/AgentsPage';
import { AttemptsPage } from './pages/admin/AttemptsPage';
import { PodPage } from './pages/admin/PodPage';
import { ComplaintsPage } from './pages/admin/ComplaintsPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { SettingsUsersPage } from './pages/admin/SettingsUsersPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: UserRole[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-sm text-stone-500">Verifying session...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/admin" replace />;
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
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
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
