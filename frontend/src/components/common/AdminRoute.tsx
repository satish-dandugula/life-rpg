import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#07090e]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-500/20 border border-red-500/40 flex items-center justify-center animate-pulse shadow-[0_0_25px_rgba(239,68,68,0.4)]">
            <ShieldCheck className="w-6 h-6 text-red-400" />
          </div>
          <p className="font-rpg tracking-wider text-amber-400 text-sm animate-pulse">
            Verifying Administrator Clearance...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (user?.role !== 'admin') {
    // Redirect normal users away to their player dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
