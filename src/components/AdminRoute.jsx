import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import EmptyState from './EmptyState';
import Spinner from './Spinner';

export default function AdminRoute() {
  const { user, loading, unreachable } = useContext(AuthContext);

  if (loading) return <Spinner />;
  if (!user && unreachable) return <EmptyState title="Orbit is not answering" text="You are still signed in. This page tries again every few seconds." />;

  if (!user || !user.roles?.includes('admin')) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
