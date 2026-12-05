import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import DemoBanner from './components/common/DemoBanner'
import { AuthProvider, useAuth } from './contexts/AuthContext'

// Public Pages
import LandingPage from './pages/public/LandingPage'
import LoginPage from './pages/public/LoginPage'
import RegisterPage from './pages/public/RegisterPage'
import ResetPasswordPage from './pages/public/ResetPasswordPage'
import AccountStatusPage from './pages/public/AccountStatusPage'

// Dashboard Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AuthorityDashboard from './pages/authority/AuthorityDashboard'
import ConsumerDashboard from './pages/consumer/ConsumerDashboard'

// Layouts
import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/common/ProtectedRoute'

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/account-status" element={<AccountStatusPage />} />
      </Route>

      {/* Real Protected Routes */}
      <Route element={<ProtectedRoute requiredRole="admin"><DashboardLayout role="admin" /></ProtectedRoute>}>
        <Route path="/admin/*" element={<AdminDashboard />} />
      </Route>

      <Route element={<ProtectedRoute requiredRole="authority"><DashboardLayout role="authority" /></ProtectedRoute>}>
        <Route path="/authority/*" element={<AuthorityDashboard />} />
      </Route>

      <Route element={<ProtectedRoute requiredRole="consumer"><DashboardLayout role="consumer" /></ProtectedRoute>}>
        <Route path="/consumer/*" element={<ConsumerDashboard />} />
      </Route>

      {/* Isolated Demo Routes */}
      <Route element={<DashboardLayout role="admin" />}>
        <Route path="/demo/admin/*" element={<AdminDashboard />} />
      </Route>

      <Route element={<DashboardLayout role="authority" />}>
        <Route path="/demo/authority/*" element={<AuthorityDashboard />} />
      </Route>

      <Route element={<DashboardLayout role="consumer" />}>
        <Route path="/demo/consumer/*" element={<ConsumerDashboard />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <DemoBanner />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App


