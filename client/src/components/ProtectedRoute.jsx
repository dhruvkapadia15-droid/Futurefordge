import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();

  if (checking) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Checking session...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  return children;
}
