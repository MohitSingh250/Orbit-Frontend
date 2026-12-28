import Count from "../ui/Count";
import OrbitRing from "../ui/OrbitRing";

/** The reader's own place in a ranking: a ring that is full for the first one, and what is missing to the next. */
export default function PlaceCard({ rank, of, headline, text, children }) {
  return (
    <section aria-label="Your place" className="card p-5 grid grid-cols-[auto_minmax(0,1fr)] content-center items-center gap-x-5 gap-y-3">
      <OrbitRing value={(of - rank + 1) / of} size={116} stroke={5} label={`Rank ${rank} of ${of}`} className="min-[400px]:row-span-2">
        <span className="block text-[30px] leading-none font-bold tracking-[-0.02em]"><Count value={rank} from={of} /></span>
        <span className="mt-1 block text-[13px] text-muted">of {of.toLocaleString("en-IN")}</span>
      </OrbitRing>
      <div className={`min-w-0 ${children ? "min-[400px]:self-end" : "min-[400px]:row-span-2"}`}>
        <p className="text-[13px] text-muted">Your place</p>
        <p className="mt-0.5 text-[17px] font-semibold leading-snug">{headline}</p>
        <p className="mt-1 text-sm text-muted text-pretty break-words">{text}</p>
      </div>
      {children && <div className="max-[399px]:col-span-2 min-[400px]:self-start">{children}</div>}
    </section>
  );
}
