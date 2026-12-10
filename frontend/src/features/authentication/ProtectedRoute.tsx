import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, type UserRole } from './auth.store';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { accessToken, user } = useAuthStore();

  if (!accessToken || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasAllowedRole = user.roles.some((role) => allowedRoles.includes(role));
    if (!hasAllowedRole) {
      if (user.roles.includes('PARENT')) return <Navigate to="/parent" replace />;
      if (user.roles.includes('STUDENT')) return <Navigate to="/student" replace />;
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <Outlet />;
};
