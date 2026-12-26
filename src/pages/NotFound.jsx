import React from "react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";

export default function NotFound() {
  return (
    <EmptyState title="Page not found" text="The link may be old, or the page may have moved.">
      <Link to="/problems" className="px-6 py-2.5 rounded-lg bg-[var(--brand-orange)] text-white font-medium hover:opacity-90">
        Go to problems
      </Link>
    </EmptyState>
  );
}
