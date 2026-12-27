import React, { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { VISITOR_PAGES } from "../utils/visitorPages";
import EmptyState from "./EmptyState";
import Spinner from "./Spinner";
import VisitorPage from "./VisitorPage";

export default function PrivateRoute() {
  const { user, loading, unreachable } = useContext(AuthContext);
  const location = useLocation();

  if (loading) return <Spinner />;
  if (!user && unreachable) return <EmptyState title="Orbit is not answering" text="You are still signed in. This page tries again every few seconds." />;
  if (!user && VISITOR_PAGES[location.pathname]) return <VisitorPage path={location.pathname} />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}
