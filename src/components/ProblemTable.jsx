import { Link } from "react-router-dom";
import { Check, Lock } from "lucide-react";
import Level, { LevelLines } from "./ui/Level";
import Skeleton from "./ui/Skeleton";
import StatusRing from "./ui/StatusRing";
import { subjectName } from "../utils/subjects";
import "./ProblemList/list.css";

const HighlightText = ({ text, query }) => {
  const wanted = query?.trim();
  if (!wanted) return text;
  const escaped = wanted.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.split(new RegExp(`(${escaped})`, "gi")).map((part, i) =>
    part.toLowerCase() === wanted.toLowerCase() ? <mark key={i} className="rounded-sm bg-brand/25 text-inherit">{part}</mark> : part
  );
};

const chapterOf = (problem) => problem?.topics?.[0] || subjectName(problem?.subject);

export default function ProblemTable({ problems, loading, searchQuery }) {
  if (loading) {
    return (
      <div role="status" className="problems">
        <span className="sr-only">Loading</span>
        <ul aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <li key={i}><span className="problem-row"><i /><Skeleton className={`h-3.5 ${["w-2/5", "w-1/2", "w-1/3"][i % 3]}`} /></span></li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <ul className="problems">
      {problems.map((problem, i) => {
        const { _id, title, status, isPremium, exam, examYear, acceptance, level } = problem;
        const chapter = chapterOf(problem);
        return (
          <li key={_id}>
            <Link to={`/problems/${_id}`} className="problem-row">
              <span className="flex justify-center">
                {status === "solved" && <Check size={18} strokeWidth={2.4} role="img" aria-label="Solved" className="text-success" />}
                {status === "attempted" && <StatusRing status={status} size={16} />}
              </span>
              <span className="flex items-center gap-2 min-w-0 text-[15px] font-medium leading-snug">
                <span className="problem-title"><HighlightText text={title} query={searchQuery} /></span>
                {isPremium && <Lock size={13} className="text-brand-text shrink-0" aria-label="Premium problem" />}
                {exam && <span className="tag shrink-0 hidden md:inline-flex">{[exam, examYear].filter(Boolean).join(" ")}</span>}
                {chapter && <span className="problem-chapter" data-same={(i > 0 && chapterOf(problems[i - 1]) === chapter) || undefined}>{chapter}</span>}
              </span>
              <span className="problem-right text-right text-sm text-muted" title="How many answers were correct">{acceptance != null && `${acceptance}%`}</span>
              <Level problem={problem} className="!text-sm" />
              <LevelLines level={level} className="problem-lines" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
