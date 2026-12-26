import { Link } from "react-router-dom";
import { ArrowRight, Check, Users } from "lucide-react";
import BigCountdown from "../../components/Contest/BigCountdown";
import PhaseLabel from "../../components/Contest/PhaseLabel";
import { contestPhase, nextStep } from "../../utils/contest";

/** The contest everybody waits for, under the lamp: its clock and one button. */
export default function FeaturedContest({ contest, now }) {
  const live = contestPhase(contest, now) === "live";
  const { me } = contest;
  return (
    <div className="md:mt-9 pt-6 border-t border-line max-w-[560px]">
      <PhaseLabel contest={contest} now={now} />
      <h2 className="mt-2 text-[22px] sm:text-[26px] leading-tight">
        <Link to={`/contest/${contest._id}`} className="hover:text-brand-text transition-colors">{contest.title}</Link>
      </h2>
      <p className="mt-5 mb-2 text-sm text-muted">{live ? "Ends in" : "Starts in"}</p>
      <BigCountdown target={live ? contest.closesAt : contest.startsAt} now={now} />
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <Link to={`/contest/${contest._id}`} className="btn btn-lg btn-primary max-sm:w-full">{nextStep(contest, live)} <ArrowRight size={17} /></Link>
        {me && !me.submittedAt && <span className="flex items-center gap-1.5 text-sm font-semibold text-success"><Check size={16} strokeWidth={3} /> You are registered</span>}
        {contest.participantCount > 0 && <span className="flex items-center gap-1.5 text-sm text-muted"><Users size={15} /> {contest.participantCount} registered</span>}
      </div>
    </div>
  );
}
