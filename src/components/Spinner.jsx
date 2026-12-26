import React from "react";

export default function Spinner({ className = "min-h-[60vh]" }) {
  return (
    <div className={`w-full flex items-center justify-center ${className}`} role="status" aria-label="Loading">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[var(--brand-orange)]"></div>
    </div>
  );
}
