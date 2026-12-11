import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl max-w-md border border-red-200">
          <h2 className="text-xl font-bold mb-2">Access Restricted</h2>
          <p className="text-sm mb-4">
            You are logged in as a <strong>{user?.role}</strong>, which does not have permission to access this portal.
          </p>
          <a
            href="/"
            className="inline-block bg-primary text-white text-xs font-bold px-4 py-2 rounded-xl"
          >
            Return to Marketplace
          </a>
        </div>
      </div>
    );
  }

  return children;
}
