import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';

// Resident Pages
import { ResidentDashboard } from './pages/resident/Dashboard';
import { RaiseComplaint } from './pages/resident/RaiseComplaint';
import { MyComplaints } from './pages/resident/MyComplaints';
import { ComplaintDetails } from './pages/resident/ComplaintDetails';
import { NoticeBoard } from './pages/resident/NoticeBoard';

// Admin Pages
import { AdminDashboard } from './pages/admin/Dashboard';
import { AdminComplaintManagement } from './pages/admin/ComplaintManagement';
import { AdminNoticeManagement } from './pages/admin/NoticeManagement';

// Private Route Guard
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRole?: 'resident' | 'admin' }> = ({
  children,
  allowedRole
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return <Layout>{children}</Layout>;
};

// Unified Dashboard Router
const UnifiedDashboard: React.FC = () => {
  const { user } = useAuth();
  
  if (user?.role === 'admin') {
    return <AdminDashboard />;
  }
  return <ResidentDashboard />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Login Route */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <UnifiedDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/notice-board"
              element={
                <ProtectedRoute>
                  <NoticeBoard />
                </ProtectedRoute>
              }
            />

            {/* Resident Only Routes */}
            <Route
              path="/raise-complaint"
              element={
                <ProtectedRoute allowedRole="resident">
                  <RaiseComplaint />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-complaints"
              element={
                <ProtectedRoute allowedRole="resident">
                  <MyComplaints />
                </ProtectedRoute>
              }
            />
            <Route
              path="/complaints/:id"
              element={
                <ProtectedRoute allowedRole="resident">
                  <ComplaintDetails />
                </ProtectedRoute>
              }
            />

            {/* Admin Only Routes */}
            <Route
              path="/admin/complaints"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminComplaintManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/notices"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminNoticeManagement />
                </ProtectedRoute>
              }
            />

            {/* Wildcard Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
