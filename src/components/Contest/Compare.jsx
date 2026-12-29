import { minus } from "../../utils/contest";
import { subjectStyle } from "../../utils/subjects";

/** Two papers of the same contest side by side: this student on the left, the other one on the right. The bars start in the middle. */
export default function Compare({ me, other, subjects, clock }) {
  const most = Math.max(1, ...subjects.flatMap((s) => [me.subjects[s] || 0, other.subjects[s] || 0]));
  const side = (row, subject, end) => {
    const marks = row.subjects[subject] || 0;
    const ahead = marks > ((row === me ? other : me).subjects[subject] || 0);
    const bar = <span className={`h-2 flex-1 flex rounded-full bg-fill-hover overflow-hidden ${end ? "justify-end" : ""}`}><i className="h-full rounded-full" style={{ width: `${(Math.max(0, marks) / most) * 100}%`, backgroundColor: subjectStyle(subject).color, opacity: ahead ? 1 : 0.45 }} /></span>;
    const number = <span className={`w-9 text-[15px] ${end ? "text-left" : "text-right"} ${ahead ? "font-semibold" : "text-muted"}`}>{minus(marks)}</span>;
    return <span className="flex items-center gap-2.5">{end ? <>{number}{bar}</> : <>{bar}{number}</>}</span>;
  };
  const facts = [
    ["Marks", minus(me.score), minus(other.score), me.score - other.score],
    ["Right answers", me.correct, other.correct, me.correct - other.correct],
    ["Accuracy", me.accuracy === null ? "–" : `${me.accuracy}%`, other.accuracy === null ? "–" : `${other.accuracy}%`, me.accuracy - other.accuracy],
    ["Finish time", clock(me.timeTakenMs), clock(other.timeTakenMs), 0],
  ];
  return (
    <div className="animate-fade mx-auto max-w-[640px] py-2">
      <div className="compare-row pb-2 text-sm font-semibold"><span>You</span><span /><span className="justify-self-end max-w-full truncate">{other.user.username}</span></div>
      {subjects.map((s) => {
        const { Icon, color } = subjectStyle(s);
        // The bars grow outwards from the name of the subject
        return <div key={s} className="compare-row min-h-9">{side(me, s, true)}<span className="flex items-center justify-center gap-1.5 text-[13px] text-muted"><Icon size={14} style={{ color }} aria-hidden="true" /> {s}</span>{side(other, s, false)}</div>;
      })}
      <div className="mt-2 pt-2 border-t border-line">
        {facts.map(([name, mine, theirs, lead]) => (
          <div key={name} className="compare-row min-h-8 text-sm"><span className={lead > 0 ? "font-semibold" : "text-muted"}>{mine}</span><span className="text-center text-[13px] text-muted">{name}</span><span className={`justify-self-end ${lead < 0 ? "font-semibold" : "text-muted"}`}>{theirs}</span></div>
        ))}
      </div>
    </div>
  );
}
