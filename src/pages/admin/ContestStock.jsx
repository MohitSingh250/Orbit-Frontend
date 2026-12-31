import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import SmallDial from "../../components/Syllabus/SmallDial";
import "../../components/Syllabus/dial.css";
import useLoaded from "../../hooks/useLoaded";
import { plural } from "../../utils/format";

const TYPES = { mcq_single: "one right option", mcq_multi: "several right options", numeric: "a number" };

/** Questions that no student has seen: how many the next contests have, and what the one after that still needs. */
export default function ContestStock() {
  const { data } = useLoaded("/admin/contests/stock");
  if (!data) return null;
  return (
    <section aria-label="Questions kept for contests" className="adm-card md:mb-6 max-md:order-last max-md:mt-6">
      <header className="!items-center">
        <div><h2>New questions for contests</h2><p className="mt-0.5 text-sm text-muted">Nobody sees them before the contest. After it they join the practice questions.</p></div>
        <Link to="/admin/problems/import?for=contest" className="btn btn-secondary"><Plus size={16} /> Add questions</Link>
      </header>
      <div className="mt-1 grid gap-x-10 gap-y-7 xl:grid-cols-2">
        {data.stock.map(({ format, label, next, papers, places }) => {
          const missing = places.map((p) => ({ ...p, count: p.need * (papers + 1) - p.have })).filter((p) => p.count > 0);
          return (
            <div key={format} className="flex items-start gap-5">
              <SmallDial value={next?.questions ? next.hidden / next.questions : 0} color={next?.questions && next.hidden === next.questions ? "var(--color-success)" : "var(--color-medium)"} className="w-[104px] mt-1" />
              <div className="min-w-0 text-[14.5px] text-muted">
                <h3 className="text-[17px] text-ink">{label}</h3>
                {next
                  ? <p className="mt-0.5"><b className="font-semibold text-ink">{next.hidden} of {next.questions}</b> questions are new in <Link to={`/admin/contests/${next._id}/problems`} className="link">{next.title}</Link>.</p>
                  : <p className="mt-0.5">No contest is planned.</p>}
                <p className="mt-0.5">{papers ? `The rest is enough for ${plural(papers, "more contest")}.` : "The contest after that will use practice questions."}</p>
                {missing.length > 0 && (
                  <details className="mt-1.5">
                    <summary className="w-fit font-medium text-brand-text cursor-pointer">What {papers ? "another one" : "it"} needs</summary>
                    <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">{missing.map((p) => <li key={p.subject + p.inputType}>{p.subject}: {p.count} with {TYPES[p.inputType]}</li>)}</ul>
                  </details>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
