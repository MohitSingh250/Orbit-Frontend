import React from "react";

export default function EmptyState({ title, text, children }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6 text-center text-[var(--text-primary)]">
      <h2 className="text-xl font-bold">{title}</h2>
      {text && <p className="text-sm text-[var(--text-secondary)] max-w-md">{text}</p>}
      {children}
    </div>
  );
}
