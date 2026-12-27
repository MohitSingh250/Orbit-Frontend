import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import api from "../../api";
import Level from "../ui/Level";
import { RowsSkeleton } from "../ui/Skeleton";
import { subjectStyle } from "../../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const ROWS = 5;

/** The first problems of one subject. They are real, so a visitor can open them right away. */
export default function ProblemPeek() {
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [lists, setLists] = useState({}); // subject -> problems, or "failed"
  const list = lists[subject];

  useEffect(() => {
    if (list) return;
    let active = true;
    const save = (value) => active && setLists((all) => ({ ...all, [subject]: value }));
    api.get("/problems", { params: { subject, limit: ROWS, sort: "easiest" } })
      .then(({ data }) => save(data.problems))
      .catch((err) => {
        console.error("Could not load problems:", err);
        save("failed");
      });
    return () => {
      active = false;
    };
  }, [subject, list]);

  const rows = () => {
    if (!list) return <RowsSkeleton rows={ROWS} />;
    if (list === "failed" || list.length === 0) return <p className="px-5 py-16 text-center text-muted">The problems did not load. <Link to="/problems" className="link">Open the full list</Link></p>;
    return (
      <ul className="animate-fade">
        {list.map(({ _id, title, topics, level, difficulty }) => (
          <li key={_id} className="border-b border-line-soft last:border-0">
            <Link to={`/problems/${_id}`} className="flex items-center gap-4 px-5 h-[62px] hover:bg-fill transition-colors group">
              <span className="flex-1 min-w-0">
                <span className="block truncate font-semibold">{title}</span>
                {topics?.[0] && <span className="block truncate text-[13px] text-faint">{topics[0]}</span>}
              </span>
              <Level problem={{ level, difficulty }} className="w-[104px]" />
              <ChevronRight size={17} className="text-faint transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="card overflow-hidden">
      <div role="group" aria-label="Subject" className="flex gap-2 px-4 py-3.5 border-b border-line">
        {SUBJECTS.map((name) => (
          <button key={name} type="button" aria-pressed={name === subject} onClick={() => setSubject(name)} className="chip">
            <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ backgroundColor: subjectStyle(name).color }} /> {name}
          </button>
        ))}
      </div>
      <div className="min-h-[315px]">{rows()}</div>
    </div>
  );
}
