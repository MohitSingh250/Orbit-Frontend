import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import EmptyState from './EmptyState';

export default function AdminRoute() {
  const { user, loading, unreachable } = useContext(AuthContext);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#1A1A1A] text-white">Loading...</div>;
  }

  if (!user && unreachable) return <EmptyState title="Orbit is not answering" text="You are still signed in. This page tries again every few seconds." />;

  if (!user || !user.roles?.includes('admin')) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
