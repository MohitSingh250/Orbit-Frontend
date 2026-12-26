/** What a page says when there is nothing to show. `compact` is for panels and lists inside a page. */
export default function EmptyState({ title, text, children, compact = false }) {
  const Frame = compact ? "div" : "main";
  const Heading = compact ? "h2" : "h1";
  return (
    <Frame className={`w-full flex flex-col items-center justify-center p-6 text-center ${compact ? "py-14" : "flex-1 min-h-[60vh]"}`}>
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true" className="mb-5">
        <circle cx="36" cy="36" r="30" stroke="var(--border-primary)" strokeWidth="1.5" strokeDasharray="3 6" strokeLinecap="round" />
        <circle cx="36" cy="36" r="17" stroke="var(--border-primary)" strokeWidth="1.5" />
        <circle cx="36" cy="36" r="4" fill="var(--border-primary)" />
        <circle cx="57" cy="15" r="4.5" fill="var(--brand-orange)" />
      </svg>
      <Heading className={compact ? "text-base" : "text-xl"}>{title}</Heading>
      {text && <p className="mt-1.5 text-sm text-muted max-w-[46ch]">{text}</p>}
      {children && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </Frame>
  );
}
