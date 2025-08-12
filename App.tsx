
import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Buses from './pages/Buses';
import RoutesPage from './pages/Routes';
import RouteForm from './pages/RouteForm';
import SettingsPage from './pages/Settings';
import LoginPage from './pages/Login';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import CampusesPage from './pages/Campuses';
import { ApiProvider } from './contexts/ApiContext';

// Admin Pages
import ApplicationsPage from './pages/Applications';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';

// A component to determine the correct landing page after login
const HomeRedirector: React.FC = () => {
  const { user } = useAuth();
  // Redirect to the appropriate dashboard based on the user's role
  const targetPath = user?.role === 'admin' ? '/dashboard' : '/student/dashboard';
  return <Navigate to={targetPath} replace />;
};


const AppLayout: React.FC = () => (
  <div className="flex h-screen bg-background">
    <Sidebar />
    <main className="flex-1 overflow-y-auto">
      <div className="p-8">
        <Outlet />
      </div>
    </main>
  </div>
);

const AppRoutes: React.FC = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            
            <Route 
                path="/" 
                element={<ProtectedRoute><AppLayout /></ProtectedRoute>}
            >
                <Route index element={<HomeRedirector />} />
                
                {/* Admin Routes */}
                <Route path="dashboard" element={<ProtectedRoute role="admin"><Dashboard /></ProtectedRoute>} />
                <Route path="buses" element={<ProtectedRoute role="admin"><Buses /></ProtectedRoute>} />
                <Route path="routes" element={<ProtectedRoute role="admin"><RoutesPage /></ProtectedRoute>} />
                <Route path="routes/new" element={<ProtectedRoute role="admin"><RouteForm /></ProtectedRoute>} />
                <Route path="routes/edit/:routeId" element={<ProtectedRoute role="admin"><RouteForm /></ProtectedRoute>} />
                <Route path="campuses" element={<ProtectedRoute role="admin"><CampusesPage /></ProtectedRoute>} />
                <Route path="applications" element={<ProtectedRoute role="admin"><ApplicationsPage /></ProtectedRoute>} />
                <Route path="settings" element={<ProtectedRoute role="admin"><SettingsPage /></ProtectedRoute>} />
                
                {/* Student Routes */}
                <Route path="student/dashboard" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <ApiProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ApiProvider>
    </HashRouter>
  );
};

export default App;