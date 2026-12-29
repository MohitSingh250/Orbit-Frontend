import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { plural } from "../../utils/format";
import { subjectName, subjectStyle } from "../../utils/subjects";
import Bar from "../ui/Bar";
import CardHead from "./CardHead";

/** Before the first answer: where to begin. */
const Begin = () => (
  <ul className="flex-1 flex flex-col justify-center divide-y divide-line-soft">
    {["Physics", "Chemistry", "Maths"].map((name) => {
      const { color, Icon } = subjectStyle(name);
      return (
        <li key={name} className="flex-1 flex">
          <Link to={`/problems?subject=${name}`} className="group flex-1 min-h-14 flex items-center gap-3 text-sm font-medium">
            <Icon size={18} style={{ color }} aria-hidden="true" /><span className="flex-1">{name}</span>
            <span className="flex items-center gap-1.5 text-[13px] text-muted transition-colors group-hover:text-ink">Start <ArrowRight size={14} aria-hidden="true" /></span>
          </Link>
        </li>
      );
    })}
  </ul>
);

/** How a student does in each subject: the right answers in practice, and how they stand in contests. */
export default function SubjectCard({ stats, accuracy, contestSubjects = [], mine }) {
  const subjects = Object.entries(stats || {}).sort(([, a], [, b]) => b.correct - a.correct);
  const strength = Object.fromEntries(contestSubjects.map((s) => [s.subject, s.percentile]));
  const compared = subjects.some(([subject]) => subject in strength);
  const contests = Math.max(0, ...contestSubjects.map((s) => s.contests));
  return (
    <div className="h-full flex flex-col">
      <CardHead title="Subjects">{subjects.length > 0 && <span className="text-[13px] text-muted"><b className="font-semibold text-ink">{Math.round(accuracy)}%</b> right</span>}</CardHead>
      {subjects.length === 0 ? (mine ? <Begin /> : <p className="my-auto py-10 text-center text-sm text-muted">Nothing attempted yet</p>) : (
        <table className="w-full flex-1 text-sm">
          <thead className="text-[12.5px] text-faint">
            <tr><th className="pb-1 text-left font-medium">Right answers</th>{compared && <th className="w-[84px] pb-1 text-right font-medium" title={`Compared with everybody in the last ${plural(contests, "contest")}`}>Percentile</th>}</tr>
          </thead>
          <tbody>
            {subjects.map(([subject, { correct, attempts }]) => {
              const { color, Icon } = subjectStyle(subject);
              return (
                <tr key={subject}>
                  <td className="py-2.5">
                    <p className="mb-2 flex items-center gap-2.5"><Icon size={15} style={{ color }} aria-hidden="true" /><span className="flex-1 font-medium">{subjectName(subject)}</span><span className="whitespace-nowrap text-faint"><b className="font-semibold text-ink">{correct}</b> of {attempts}</span></p>
                    <Bar value={correct / (attempts || 1)} color={color} label={`${correct} of ${attempts} right`} className="!h-1" />
                  </td>
                  {compared && <td className="text-right text-[17px] font-semibold tracking-[-0.01em]">{strength[subject] ?? <span className="font-normal text-faint">–</span>}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
