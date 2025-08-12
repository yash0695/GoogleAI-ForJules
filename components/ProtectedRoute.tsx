import React, { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';

interface ProtectedRouteProps {
  children: ReactNode;
  role?: User['role'];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, role }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If a role is required and the user's role doesn't match, redirect.
  if (role && user?.role !== role) {
    // Redirect to the appropriate dashboard based on the user's actual role.
    const redirectTo = user?.role === 'admin' ? '/dashboard' : '/student/dashboard';
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
