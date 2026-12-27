import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CountdownTimer from "../../components/CountdownTimer";
import AdmitCard from "../../components/Contest/AdmitCard";
import { contestFacts, contestPhase, nextStep } from "../../utils/contest";

/** Another live or upcoming contest, as an admit card that opens it. */
export default function ContestCard({ contest, now }) {
  const live = contestPhase(contest, now) === "live";
  const { me } = contest;
  return (
    <Link to={`/contest/${contest._id}`} className="group block h-full rounded-[18px]">
      <AdmitCard contest={contest} stamp={me && (me.submittedAt ? "Submitted" : "Registered")} className="h-full">
        <span className="mt-1.5 block text-[19px] text-balance font-semibold leading-snug tracking-[-0.01em]">{contest.title}</span>
        <span className="mt-1 block text-[13px] text-faint">{contestFacts(contest).join(", ")}</span>
        <span className="mt-auto pt-5 flex flex-wrap items-end justify-between gap-x-3">
          <span>
            <span className="flex items-center gap-1.5 text-[13px] text-muted">{live && <span className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />}{live ? "Live, ends in" : "Starts in"}</span>
            <CountdownTimer target={live ? contest.closesAt : contest.startsAt} className="block text-lg font-semibold tracking-[-0.01em]" />
          </span>
          <span className="flex items-center gap-1.5 h-9 text-sm font-semibold whitespace-nowrap group-hover:text-brand-text transition-colors">{nextStep(contest, live)} <ArrowRight size={16} className="hidden sm:block transition-transform group-hover:translate-x-0.5" /></span>
        </span>
      </AdmitCard>
    </Link>
  );
}
