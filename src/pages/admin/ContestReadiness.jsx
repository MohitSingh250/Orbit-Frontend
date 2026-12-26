import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api";
import Bar from "../../components/ui/Bar";
import { FORMATS } from "../../utils/contest";
import { dateTime, plural } from "../../utils/format";

const bySubject = (missing) => {
  const need = {};
  for (const m of missing) need[m.subject] = (need[m.subject] || 0) + m.need;
  return Object.entries(need).map(([subject, n]) => `${subject} ${n}`).join(", ");
};

/** How many questions the next automatic contests still need. */
export default function ContestReadiness() {
  const [contests, setContests] = useState([]);

  useEffect(() => {
    api.get("/admin/contests/needs")
      .then((res) => setContests(res.data.contests))
      .catch((err) => console.error("Could not load the next contests:", err));
  }, []);

  if (contests.length === 0) return null;
  return (
    <section className="card mt-5 p-5 sm:p-6">
      <h2 className="text-lg">Next contests</h2>
      <ul className="mt-1 divide-y divide-line-soft">
        {contests.map(({ contestId, title, format, startTime, missing }) => {
          const { size } = FORMATS[format];
          const need = missing.reduce((sum, m) => sum + m.need, 0);
          return (
            <li key={contestId} className="py-4 last:pb-0 grid gap-x-8 gap-y-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center">
              <div className="min-w-0">
                <Link to={`/contest/${contestId}`} className="block truncate font-semibold hover:text-brand-text transition-colors">{title}</Link>
                <p className="text-[13px] text-faint">{dateTime(startTime)}</p>
              </div>
              <div>
                <p className="mb-1.5 text-sm">{need ? <><b className="font-semibold">{plural(need, "question")} missing</b> <span className="text-muted">({bySubject(missing)})</span></> : "All questions are in"}</p>
                <Bar value={(size - need) / size} color={need ? "var(--color-medium)" : "var(--color-success)"} />
              </div>
              <Link to={`/admin/contests/${contestId}/problems`} className="btn btn-sm btn-secondary justify-self-start">{need ? "Add questions" : "See questions"}</Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
