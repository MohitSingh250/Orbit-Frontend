import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Check } from "lucide-react";
import api from "../../api";
import useStartPractice from "../../hooks/useStartPractice";
import { contestColor, contestTime, minus } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";
import { lostChapters } from "../../utils/marks";
import { subjectName, subjectStyle } from "../../utils/subjects";
import DayTile from "./DayTile";

function NextContest({ contest }) {
  const [registered, setRegistered] = useState(contest.registered);
  const [busy, setBusy] = useState(false);
  const register = async () => {
    setBusy(true);
    try {
      await api.post(`/contests/${contest._id}/register`);
      setRegistered(true);
    } catch (err) {
      toast.error(errorMessage(err, "Could not register"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="rounded-xl bg-fill/60 p-4">
      <p className="mb-3 text-[13px] text-muted">The next contest</p>
      <div className="flex items-center gap-3.5">
        <DayTile date={contest.startTime} color={contestColor(contest)} />
        <div className="min-w-0"><Link to={`/contest/${contest._id}`} className="block font-semibold leading-snug hover:text-brand-text transition-colors">{contest.title}</Link><p className="mt-0.5 text-[13px] text-muted">{contestTime(contest.startTime)}</p></div>
      </div>
      {registered
        ? <p className="mt-4 min-h-10 flex items-center gap-1.5 text-sm font-semibold text-success"><Check size={16} strokeWidth={3} /> You are registered</p>
        : <button type="button" onClick={register} disabled={busy} className="btn btn-primary w-full mt-4">{busy ? "Registering…" : "Register now"}</button>}
    </div>
  );
}

/** What to do after a contest: the chapters that cost the most marks, and the next contest. */
export default function NextSteps({ questions, next }) {
  const { start, starting } = useStartPractice();
  const chapters = lostChapters(questions);
  if (chapters.length === 0 && !next) return null;
  return (
    <section aria-labelledby="next-title" className="card p-5 sm:p-6">
      <h2 id="next-title" className="text-lg">What to do now</h2>
      <div className="mt-3 grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_280px] items-start">
        {chapters.length > 0 && (
          <div>
            <p className="text-sm text-muted text-pretty">These chapters cost you the most marks. Your wrong answers are on the revision list already.</p>
            <ul className="mt-2">
              {chapters.map((c) => {
                const { Icon, color } = subjectStyle(c.subject);
                return (
                  <li key={c.id} className="flex items-center gap-3 py-2.5 border-b border-line-soft last:border-0">
                    <Icon size={16} style={{ color }} aria-label={subjectName(c.subject)} className="shrink-0" />
                    <span className="flex-1 min-w-0">
                      <Link to={`/syllabus/${c.id}`} className="block truncate font-medium hover:text-brand-text transition-colors">{c.name}</Link>
                      <span className="block text-[13px] text-faint">{[c.wrong > 0 && `${c.wrong} wrong`, c.empty > 0 && `${c.empty} without an answer`].filter(Boolean).join(", ")}, {minus(-c.lost)} {c.lost === 1 ? "mark" : "marks"}</span>
                    </span>
                    <button type="button" disabled={starting} onClick={() => start({ chapters: [c.id], source: "new", size: 10 })} aria-label={`Practise ${c.name}`} className="btn btn-secondary btn-sm">Practise</button>
                  </li>
                );
              })}
            </ul>
            {chapters.length > 1 && <button type="button" disabled={starting} onClick={() => start({ chapters: chapters.map((c) => c.id), source: "new", size: 5 * chapters.length })} className="btn btn-secondary mt-3 max-sm:w-full">{starting ? "Making your set…" : `Practise all ${chapters.length}, ${plural(5 * chapters.length, "question")}`}</button>}
          </div>
        )}
        {next && <NextContest contest={next} />}
      </div>
    </section>
  );
}
