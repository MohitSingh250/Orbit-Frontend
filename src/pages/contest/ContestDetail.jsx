import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { CalendarPlus, ChevronDown, Flag, ListOrdered } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import AdmitCard from "../../components/Contest/AdmitCard";
import BigCountdown from "../../components/Contest/BigCountdown";
import LampHero from "../../components/Contest/LampHero";
import PaperSheet from "../../components/Contest/PaperSheet";
import PhaseLabel from "../../components/Contest/PhaseLabel";
import RankMark from "../../components/Contest/RankMark";
import Timeline from "../../components/Contest/Timeline";
import BackLink from "../../components/ui/BackLink";
import Coins from "../../components/ui/Coins";
import Level from "../../components/ui/Level";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import useNow from "../../hooks/useNow";
import { FORMATS, calendarUrl, contestPhase, contestTime, minus, percentile, signed, withLocalClock } from "../../utils/contest";
import confirmAction from "../../utils/confirm";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";

// In the order of a podium: second, first, third
const PODIUM = [[2, 2500, "h-10"], [1, 5000, "h-16"], [3, 1000, "h-7"]];
const REWARDS = [["4th to 50th place", 300], ["Taking part", 5]];
const RULES = [
  "Register any time before the end. Whoever starts late gets less time.",
  "Everyone gets the same questions, in a different order.",
  "Equal scores are decided by Maths, then Physics, then Chemistry, then fewer wrong answers, then the earlier finish.",
];
const FAIR_PLAY = [
  "Work alone. AI tools, other people, and searching for solutions are not allowed.",
  "Do not share questions or answers before the contest ends.",
  "One account per person.",
];

const MAIN = "btn btn-lg btn-primary max-sm:w-full";
const QUIET = "btn btn-lg btn-secondary max-sm:w-full";

function Section({ title, children }) {
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-3 text-lg">{title}</h2>
      {children}
    </section>
  );
}
const Fold = ({ title, open, children }) => (
  <details open={open} className="fold group last:border-0">
    <summary>{title} <ChevronDown size={17} className="ml-auto shrink-0 text-faint transition-transform group-open:rotate-180" /></summary>
    <div className="animate-fade pb-5">{children}</div>
  </details>
);
const Lines = ({ items }) => <ul className="list-disc pl-5 space-y-2 text-muted marker:text-faint">{items.map((line) => <li key={line}>{line}</li>)}</ul>;

/** The reader's result, once it is out. */
function MyResult({ contest }) {
  const { me, participantCount, paper } = contest;
  const share = percentile(me.rank, participantCount);
  const facts = [
    ["Rank", <>{me.rank} <span className="text-base font-normal text-muted">of {participantCount}</span></>],
    ["Score", <>{minus(me.score)} <span className="text-base font-normal text-muted">of {paper.maxScore}</span></>],
    ["Correct", <>{me.correct} <span className="text-base font-normal text-muted">of {me.attempted} tried</span></>],
    share && ["Percentile", share],
    Number.isFinite(me.ratingChange) && ["Rating", <span key="rating" className={me.ratingChange > 0 ? "text-success" : me.ratingChange < 0 ? "text-danger" : ""}>{signed(me.ratingChange)}</span>],
  ].filter(Boolean);
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="mb-4 text-lg">Your result</h2>
      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:justify-between gap-x-6 gap-y-5">
        {facts.map(([label, value]) => <div key={label}><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 text-[22px] leading-tight font-semibold whitespace-nowrap">{value}</dd></div>)}
      </dl>
    </section>
  );
}

export default function ContestDetail() {
  const { contestId } = useParams();
  const { user } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const now = useNow();
  const [contest, setContest] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    (isCurrent = () => true) => api.get(`/contests/${contestId}`)
      .then(({ data }) => isCurrent() && setContest(withLocalClock(data.contest, data.contest.serverNow)))
      .catch((err) => isCurrent() && setError(errorMessage(err, "Could not load this contest"))),
    [contestId]
  );
  useEffect(() => {
    let current = true;
    setContest(null);
    setError(null);
    load(() => current);
    return () => {
      current = false;
    };
  }, [load, user?._id]);

  const phase = contest && contestPhase(contest, now);
  // Results come out a minute or two after the end; look for them while the page is open.
  const waiting = phase === "ended" && !contest.resultsAt;
  useEffect(() => {
    if (!waiting) return undefined;
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, [waiting, load]);

  if (error && !contest) return <EmptyState title="Contest unavailable" text={error}><Link to="/contests" className="btn btn-primary">All contests</Link></EmptyState>;
  if (!contest) return <PageSkeleton />;

  const { me, paper, problems, attempts } = contest;
  const running = attempts.find((a) => !a.submittedAt);
  const arena = `/contest/${contestId}/arena`;
  const act = async (request, done, failed) => {
    setBusy(true);
    try {
      await request();
      toast.success(done);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, failed));
    } finally {
      setBusy(false);
    }
  };
  const register = () => requireLogin("Sign in to register for this contest") && act(() => api.post(`/contests/${contestId}/register`), "You are registered", "Could not register");
  const cancel = async () => {
    const sure = await confirmAction({ title: "Cancel your registration?", text: "You can register again until the contest ends.", action: "Cancel registration", danger: true });
    if (sure) act(() => api.delete(`/contests/${contestId}/register`), "Registration cancelled", "Could not cancel");
  };

  const renderActions = () => {
    if (me?.disqualified) return <Link to={contest.resultsAt ? `/contest/${contestId}/result` : "/contribute?type=issue"} className={QUIET}>You were disqualified</Link>;
    if (phase === "ended") {
      return (
        <>
          {me?.startedAt && <Link to={`/contest/${contestId}/result`} className={MAIN}>{contest.resultsAt ? "See my result" : "My paper"}</Link>}
          {contest.resultsAt
            ? contest.questionCount > 0 && <Link to={`${arena}?mode=virtual`} className={me?.startedAt ? QUIET : MAIN}>{running ? "Continue virtual contest" : "Start virtual contest"}</Link>
            : <p className="notice">The results are being worked out.</p>}
        </>
      );
    }
    if (!me) return <button onClick={register} disabled={busy} className={MAIN}>{busy ? "Registering…" : "Register"}</button>;
    if (me.submittedAt) return <Link to={`/contest/${contestId}/result`} className={QUIET}>Submitted. See when results come out</Link>;
    if (phase === "live") return <Link to={arena} className={MAIN}>{me.startedAt ? "Continue the contest" : "Enter the contest"}</Link>;
    return (
      <>
        <Link to={arena} className={MAIN}>Read the instructions</Link>
        <button onClick={cancel} disabled={busy} className="btn btn-lg btn-ghost">Cancel</button>
      </>
    );
  };

  const facts = [
    ["Length", formatDuration(contest.closesAt - contest.startsAt)],
    contest.questionCount > 0 && ["Questions", contest.questionCount],
    paper.maxScore > 0 && ["Marks", paper.maxScore],
    ["Registered", contest.participantCount],
  ].filter(Boolean);
  const finished = attempts.filter((a) => a.submittedAt);

  const hero = (
    <LampHero
      contest={contest}
      now={now}
      heading={
        <>
          <BackLink to="/contests" className="mb-5">All contests</BackLink>
          <PhaseLabel contest={contest} now={now} />
          <h1 className="mt-2.5 text-[28px] sm:text-[36px] md:text-[44px] leading-[1.08] tracking-[-0.03em] break-words">{contest.title}</h1>
        </>
      }
    >
      <dl className="md:mt-6 flex flex-wrap gap-x-9 gap-y-4">
        {facts.map(([label, value]) => <div key={label}><dt className="text-[13px] text-muted">{label}</dt><dd className="text-lg font-semibold">{value}</dd></div>)}
      </dl>
      {phase !== "ended" && (
        <div className="mt-6">
          <p className="mb-2.5 text-sm text-muted">{phase === "live" ? "Ends in" : "Starts in"}</p>
          <BigCountdown target={phase === "live" ? contest.closesAt : contest.startsAt} now={now} open />
        </div>
      )}
      <div className="mt-7 flex flex-wrap items-center gap-3">
        {renderActions()}
        {phase === "upcoming"
          ? <a href={calendarUrl(contest)} target="_blank" rel="noreferrer" className="btn btn-lg btn-ghost max-sm:w-full"><CalendarPlus size={17} /> Add to calendar</a>
          : <Link to={`/contest/${contestId}/leaderboard`} className="btn btn-lg btn-ghost max-sm:w-full"><ListOrdered size={17} /> Ranking</Link>}
      </div>
    </LampHero>
  );

  return (
    <Page hero={hero}>
      <div className="mb-5 space-y-5">
        {contest.resultsAt && me?.rank && <MyResult contest={contest} />}
        {!contest.finalizedAt && <section className="pt-1 pb-6"><Timeline contest={contest} now={now} /></section>}
      </div>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          {problems.length > 0 && (
            <Section title="Questions">
              <ul className="max-h-[480px] overflow-y-auto -mx-2 px-2">
                {problems.map((q, i) => (
                  <li key={q._id} className="flex items-center gap-3 py-3 border-b border-line-soft last:border-0 text-sm">
                    <span className="w-6 text-faint">{i + 1}</span>
                    {q.practiceId ? <Link to={`/problems/${q.practiceId}`} className="flex-1 min-w-0 truncate font-medium hover:text-brand-text transition-colors">{q.title}</Link> : <span className="flex-1 min-w-0 truncate font-medium">{q.title}</span>}
                    <span className="hidden sm:block w-20 text-muted">{q.subject}</span>
                    <Level problem={q} className="w-[112px]" />
                    <span title="Got it right" className="flex items-center justify-end gap-2.5 w-10 sm:w-[104px] text-muted tabular-nums">
                      <span aria-hidden="true" className="max-sm:hidden flex-1 h-1 rounded-full bg-fill overflow-hidden"><span className="block h-full rounded-full bg-success" style={{ width: `${q.accuracy || 0}%` }} /></span>
                      {q.accuracy === null ? "–" : `${q.accuracy}%`}
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title="Paper">
            {paper.sections.length > 0 ? <PaperSheet paper={paper} /> : <p className="text-muted">The questions are still being prepared.</p>}
          </Section>
          <section aria-label="Rules" className="card px-5 sm:px-6">
            <Fold title="How it works" open={phase !== "ended"}>
              <Lines items={contest.autoGenerated && FORMATS[contest.format] ? [...RULES, `The next one: ${FORMATS[contest.format].label}, ${FORMATS[contest.format].rhythm.replace(/^E/, "e")}.`] : RULES} />
            </Fold>
            <Fold title="Fair play">
              <Lines items={FAIR_PLAY} />
              <p className="mt-4 text-muted">Admins review unusual papers. Whoever cheats is disqualified and loses the rating and coins of the contest.</p>
              <Link to={`/contribute?type=violation&link=${encodeURIComponent(window.location.href)}`} className="btn btn-sm btn-secondary mt-4"><Flag size={14} /> Report cheating</Link>
            </Fold>
          </section>
        </div>

        <div className="space-y-5">
          {me && !me.disqualified && phase !== "ended" && (
            <AdmitCard contest={contest} stamp={me.submittedAt ? "Submitted" : "Registered"}>
              <span className="mt-3 block text-[13px] text-faint">Admit card of</span>
              <span className="block pr-2 text-lg font-semibold leading-snug break-words">{user?.username}</span>
              <span className="mt-auto pt-4 block text-[13px] text-muted">{[formatDuration(contest.closesAt - contest.startsAt), contest.questionCount > 0 && `${contest.questionCount} questions`].filter(Boolean).join(", ")}</span>
            </AdmitCard>
          )}
          {finished.length > 0 && (
            <Section title="My virtual attempts">
              <ul className="-my-1">
                {finished.map((a) => (
                  <li key={a._id} className="border-b border-line-soft last:border-0">
                    <Link to={`/contest/${contestId}/result?attempt=${a._id}`} className="flex justify-between gap-3 py-2.5 text-sm hover:text-brand-text transition-colors">
                      <span>{contestTime(a.startedAt)}</span><b className="font-semibold">{minus(a.score)} / {paper.maxScore}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          <Section title="Rewards">
            <ol className="mb-2 grid grid-cols-3 items-end gap-2 border-b border-line">
              {PODIUM.map(([place, coins, step]) => (
                <li key={place} className="flex flex-col items-center">
                  <RankMark rank={place} />
                  <Coins amount={coins} size={16} className="mt-2 text-sm" />
                  <span aria-hidden="true" className={`mt-2.5 w-full rounded-t-lg bg-fill ${step}`} />
                </li>
              ))}
            </ol>
            <ul>
              {REWARDS.map(([rank, coins]) => <li key={rank} className="flex items-center justify-between py-2.5 text-sm border-b border-line-soft last:border-0">{rank} <Coins amount={coins} /></li>)}
            </ul>
            <p className="mt-4 hint">The top three also get a badge. Your score has to be above zero for a place reward.</p>
          </Section>
        </div>
      </div>
    </Page>
  );
}
