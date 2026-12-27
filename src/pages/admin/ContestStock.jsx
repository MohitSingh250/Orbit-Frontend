import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import api from "../../api";
import { plural } from "../../utils/format";

const TYPES = { mcq_single: "one right option", mcq_multi: "several right options", numeric: "a number" };

/** Questions that no student has seen: how many the next contests have, and what the one after that still needs. */
export default function ContestStock() {
  const [stock, setStock] = useState(null);
  useEffect(() => {
    api.get("/admin/contests/stock").then((res) => setStock(res.data.stock)).catch(() => {});
  }, []);
  if (!stock) return null;
  return (
    <section aria-label="Questions kept for contests" className="card p-5 sm:p-6 mb-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg">Questions kept for contests</h2>
          <p className="mt-1 max-w-[62ch] text-sm text-muted">Students cannot see them before the contest. Afterwards they join the practice questions, so every contest needs new ones.</p>
        </div>
        <Link to="/admin/problems/import?for=contest" className="btn btn-secondary"><Plus size={16} /> Add questions</Link>
      </div>
      <div className="mt-5 grid gap-x-10 gap-y-6 md:grid-cols-2">
        {stock.map(({ format, label, next, papers, places }) => {
          const missing = places.map((p) => ({ ...p, count: p.need * (papers + 1) - p.have })).filter((p) => p.count > 0);
          return (
            <div key={format}>
              <h3 className="text-[15px]">{label}</h3>
              {next && (
                <p className="mt-1.5 text-sm text-muted">
                  <Link to={`/admin/contests/${next._id}/problems`} className="link">{next.title}</Link>:{" "}
                  <b className={`font-semibold ${next.hidden === next.questions && next.questions ? "text-success" : "text-medium"}`}>{next.hidden} of {next.questions}</b> questions are new to everyone.
                </p>
              )}
              <p className="mt-1.5 text-sm text-muted">{papers ? `Enough for ${plural(papers, "more contest")} after that.` : "Not enough for the contest after that. It will use practice questions."}</p>
              {missing.length > 0 && (
                <details className="mt-2 text-sm text-muted">
                  <summary className="w-fit text-brand-text">What is missing for {papers ? "another one" : "it"}</summary>
                  <ul className="mt-2 space-y-1">{missing.map((p) => <li key={p.subject + p.inputType}>{p.subject}: {p.count} with {TYPES[p.inputType]}</li>)}</ul>
                </details>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
