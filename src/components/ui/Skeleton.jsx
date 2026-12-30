/** Grey shapes where content is about to appear. */
export default function Skeleton({ className = "h-4 w-full" }) {
  return <span aria-hidden="true" className={`skeleton block ${className}`} />;
}

const Wrap = ({ className, children }) => (
  <div role="status" className={className}>
    <span className="sr-only">Loading</span>
    {children}
  </div>
);

export function RowsSkeleton({ rows = 8, className = "" }) {
  return (
    <Wrap className={`divide-y divide-line-soft ${className}`}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 py-3.5 px-3.5">
          <Skeleton className="w-[18px] h-[18px] !rounded-full shrink-0" />
          <Skeleton className={`h-3.5 ${["w-2/5", "w-1/2", "w-1/3"][i % 3]}`} />
          <Skeleton className="h-3.5 w-14 ml-auto" />
        </div>
      ))}
    </Wrap>
  );
}

export function CardsSkeleton({ cards = 6, className = "grid gap-4 sm:grid-cols-2 desk:grid-cols-3", height = "h-40" }) {
  return (
    <Wrap className={className}>
      {Array.from({ length: cards }, (_, i) => <Skeleton key={i} className={`${height} !rounded-card`} />)}
    </Wrap>
  );
}

export function PageSkeleton() {
  return (
    <Wrap className="animate-fade mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-8 md:pt-12 pb-16 min-h-[70vh]">
      <Skeleton className="h-8 w-56 mb-3" />
      <Skeleton className="h-4 w-80 max-w-full mb-10" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-56 !rounded-card md:col-span-2" />
        <Skeleton className="h-56 !rounded-card" />
      </div>
    </Wrap>
  );
}
