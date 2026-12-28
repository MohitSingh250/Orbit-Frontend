import { lazy, Suspense } from "react";
import useMediaQuery from "../hooks/useMediaQuery";
import OrbitArt from "./ui/OrbitArt";

const TryQuestion = lazy(() => import("./TryQuestion")); // With its formulas it is larger than the form

/** The frame of the sign-in pages: the form, and on wide screens a small question to answer beside it. */
export default function AuthCard({ title, description, error, notice, children }) {
  const wide = useMediaQuery("(min-width: 1024px)");
  return (
    <main className="animate-page flex-1 grid lg:grid-cols-2">
      <div className="flex items-start sm:items-center justify-center px-5 py-10 sm:py-14">
        <div className="w-full max-w-[400px]">
          <h1 className="text-[28px] leading-tight">{title}</h1>
          {description && <p className="mt-2 text-muted">{description}</p>}
          <div className="mt-7">
            {error && <div role="alert" className="notice notice-error animate-pop mb-5">{error}</div>}
            {notice && <div role="status" className="notice notice-success animate-pop mb-5">{notice}</div>}
            {children}
          </div>
        </div>
      </div>
      {wide && (
        <aside className="relative flex items-center justify-center p-12 bg-surface border-l border-line overflow-hidden">
          <OrbitArt className="scale-[2.4] origin-top-right" />
          <div className="relative w-full flex justify-center"><Suspense fallback={null}><TryQuestion /></Suspense></div>
        </aside>
      )}
    </main>
  );
}
