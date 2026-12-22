import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, checking } = useAuth();

  if (checking) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Checking session...</p>
      </div>
    );
  }

  if (!user) return <Navigate to={adminOnly ? "/admin-login" : "/auth"} replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/" replace />;

  return children;
}
