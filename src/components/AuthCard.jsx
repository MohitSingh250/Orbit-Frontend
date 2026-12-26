import usePageTitle from "../hooks/usePageTitle";
import OrbitScene from "./ui/OrbitScene";

/** The frame of the sign-in pages: the form, and on wide screens a quiet picture beside it. */
export default function AuthCard({ title, description, error, notice, children }) {
  usePageTitle(title);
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
      <aside className="hidden lg:flex flex-col items-center justify-center gap-12 p-12 bg-surface border-l border-line overflow-hidden">
        <OrbitScene className="w-[min(380px,34vw)]" />
        <p className="max-w-[26ch] text-center text-2xl font-semibold leading-snug tracking-tight text-balance">A few problems a day, until the paper feels familiar.</p>
      </aside>
    </main>
  );
}
