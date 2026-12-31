import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SmallDial from "../../components/Syllabus/SmallDial";
import "../../components/Syllabus/dial.css";
import { timeLeft } from "../../utils/day";
import { dateTime, plural } from "../../utils/format";

/** The next contest under its lamp. The needle shows how much of the paper is there. */
export default function NextContest({ contest }) {
  if (!contest) {
    return (
      <section className="adm-card flex flex-col items-start justify-center">
        <img src="/contest-lamp.webp" alt="" className="mb-4 h-[92px] w-auto opacity-60" />
        <h2>No contest is planned</h2>
        <p className="mt-1.5 mb-5 text-sm text-muted">Students see the next contest on the contest page as soon as it is there.</p>
        <Link to="/admin/contests/create" className="btn btn-secondary">New contest</Link>
      </section>
    );
  }
  const { _id, title, startTime, questionCount, missing, registered } = contest;
  const whole = questionCount + missing;
  return (
    <section className="adm-card relative flex flex-col">
      <img src="/contest-lamp.webp" alt="" className="absolute top-5 right-5 h-[88px] w-auto" />
      <p className="pr-20 text-sm text-muted">Next contest, in {timeLeft(new Date(startTime) - Date.now())}</p>
      <h2 className="mt-1 pr-20 !text-[20px] leading-snug text-balance">{title}</h2>
      <p className="mt-1 pr-20 text-sm text-muted">{dateTime(startTime)}</p>
      <div className="my-auto py-6 flex items-center gap-5">
        <SmallDial value={whole ? questionCount / whole : 0} color={missing ? "var(--color-medium)" : "var(--color-success)"} className="w-[152px]" />
        <div className="min-w-0">
          <p className="text-[30px] font-bold leading-none tracking-[-0.03em]">{questionCount} <span className="text-[15px] font-normal tracking-normal text-muted">of {whole}</span></p>
          <p className={`mt-1.5 text-[14.5px] font-medium ${missing ? "text-medium" : "text-success"}`}>{missing ? `${plural(missing, "question")} missing` : "The paper is complete"}</p>
          <p className="mt-0.5 text-sm text-muted">{plural(registered, "student")} registered</p>
        </div>
      </div>
      <Link to={`/admin/contests/${_id}/problems`} className={`btn ${missing ? "btn-primary" : "btn-secondary"} self-start`}>{missing ? "Fill the paper" : "Open the paper"} <ArrowRight size={16} /></Link>
    </section>
  );
}
