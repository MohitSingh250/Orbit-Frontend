import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import CountdownTimer from "../../components/CountdownTimer";
import DayTile from "../../components/Contest/DayTile";
import PhaseLabel from "../../components/Contest/PhaseLabel";
import { contestFacts, contestPhase, nextStep } from "../../utils/contest";

/** Another live or upcoming contest, as one wide card under the featured one. */
export default function ContestCard({ contest, now }) {
  const live = contestPhase(contest, now) === "live";
  const { me } = contest;
  return (
    <Link to={`/contest/${contest._id}`} className="card card-link group flex flex-wrap items-center gap-x-5 gap-y-4 p-4 sm:p-5">
      <DayTile date={contest.startTime} large />
      <span className="flex-1 min-w-[200px]">
        <PhaseLabel contest={contest} now={now} dayShown />
        <span className="mt-1 block text-lg text-balance font-semibold leading-snug tracking-[-0.01em]">{contest.title}</span>
        <span className="mt-0.5 block text-[13px] text-faint">{contestFacts(contest).join(", ")}</span>
      </span>
      <span className="max-sm:flex-1 sm:w-[112px]">
        <span className="block text-[13px] text-muted">{live ? "Ends in" : "Starts in"}</span>
        <CountdownTimer target={live ? contest.closesAt : contest.startsAt} className="block text-lg font-semibold tracking-[-0.01em]" />
      </span>
      <span className="btn btn-secondary">
        {me && !me.submittedAt && <Check size={15} strokeWidth={3} className="text-success" />}
        {nextStep(contest, live)} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
