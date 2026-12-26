import React from "react";

export const authInput =
  "w-full px-3 py-2.5 rounded bg-[var(--bg-tertiary)] border border-[var(--border-primary)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] text-sm focus:outline-none focus:border-[var(--text-secondary)] transition-colors";
export const authButton =
  "w-full py-2.5 rounded bg-[var(--brand-orange)] text-white font-medium text-sm hover:bg-[var(--brand-orange-hover)] transition-colors shadow-lg shadow-[var(--brand-orange)]/20 disabled:opacity-60";

export default function AuthCard({ title, error, notice, children }) {
  return (
    <div className="min-h-[calc(100vh-50px)] w-full flex items-center justify-center bg-[var(--bg-primary)]">
      <div className="w-full max-w-[400px] mx-4">
        <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <img src="/orbit.png" alt="Orbit" className="h-10 w-10" />
            </div>
            <h1 className="text-2xl font-semibold text-[var(--text-primary)] mb-2">{title}</h1>
          </div>
          {error && (
            <div role="alert" className="mb-6 p-3 rounded bg-red-500/10 border border-red-500/20 text-red-500 text-sm text-center">
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className="mb-6 p-3 rounded bg-green-500/10 border border-green-500/20 text-green-500 text-sm text-center">
              {notice}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
