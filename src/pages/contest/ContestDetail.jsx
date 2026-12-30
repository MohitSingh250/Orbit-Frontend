import { useCallback, useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { BellRing, CalendarPlus, ChevronDown, Flag, ListOrdered } from "lucide-react";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import BigCountdown from "../../components/Contest/BigCountdown";
import ContestQuestions from "../../components/Contest/ContestQuestions";
import LampHero from "../../components/Contest/LampHero";
import MyAdmitCard from "../../components/Contest/MyAdmitCard";
import PaperSheet from "../../components/Contest/PaperSheet";
import Prepare from "../../components/Contest/Prepare";
import PhaseLabel from "../../components/Contest/PhaseLabel";
import RankMark from "../../components/Contest/RankMark";
import RegularSwitch from "../../components/Contest/RegularSwitch";
import Change from "../../components/Rating/Change";
import Timeline from "../../components/Contest/Timeline";
import BackLink from "../../components/ui/BackLink";
import Coins from "../../components/ui/Coins";
import OrbitRing from "../../components/ui/OrbitRing";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import useNow from "../../hooks/useNow";
import usePush from "../../hooks/usePush";
import useTitle from "../../hooks/useTitle";
import { FORMATS, calendarUrl, contestPhase, contestTime, minus, percentileOf, withLocalClock } from "../../utils/contest";
import confirmAction from "../../utils/confirm";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";

const REWARDS = [[1, "1st place", 5000], [2, "2nd place", 2500], [3, "3rd place", 1000], [null, "4th to 50th place", 300], [null, "Taking part", 5]];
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

function Section({ title, className = "", children }) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`}>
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
  const { me, participantCount, field, paper } = contest;
  const students = field?.participants || participantCount;
  const share = percentileOf(me.percentile, students);
  const settled = Number.isFinite(me.ratingChange);
  const facts = [
    ["Rank", <>{me.rank} <span className="text-base font-normal text-muted">of {students}</span></>],
    ["Correct", <>{me.correct} <span className="text-base font-normal text-muted">of {me.attempted} tried</span></>],
    share && ["Percentile", share],
    (settled || Number.isFinite(me.forecast)) && [settled ? "Rating" : "Rating forecast", <Change key="rating" value={settled ? me.ratingChange : me.forecast} />],
  ].filter(Boolean);
  return (
    <section aria-label="Your result" className="card p-5 sm:px-6 flex items-center gap-5 sm:gap-8">
      <OrbitRing value={me.score / (paper.maxScore || 1)} size={96} stroke={5} label={`${me.score} of ${paper.maxScore} marks`}>
        <span className="block text-[26px] leading-none font-bold tracking-[-0.02em]">{minus(me.score)}</span>
        <span className="mt-0.5 block text-[12px] text-muted">of {paper.maxScore}</span>
      </OrbitRing>
      <div className="flex-1 min-w-0 md:flex md:items-center md:gap-10">
        <h2 className="mb-3 md:mb-0 md:w-24 text-lg leading-tight">Your result</h2>
        <dl className="flex-1 grid grid-cols-2 gap-x-6 gap-y-3 sm:flex sm:flex-wrap sm:justify-between sm:gap-y-4">
          {facts.map(([label, value]) => <div key={label}><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 text-lg sm:text-[22px] leading-tight font-semibold whitespace-nowrap">{value}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}

export default function ContestDetail() {
  const { contestId } = useParams();
  const { user } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const now = useNow();
  const push = usePush();
  const [contest, setContest] = useState(null);
  useTitle(contest?.title);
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
        <button onClick={cancel} disabled={busy} className="btn btn-lg btn-ghost max-sm:w-full">Cancel registration</button>
      </>
    );
  };

  const facts = [
    ["Length", formatDuration(contest.closesAt - contest.startsAt)],
    contest.questionCount > 0 && ["Questions", contest.questionCount],
    paper.maxScore > 0 && ["Marks", paper.maxScore],
    ...(contest.field?.participants > 0
      ? [["Took part", contest.field.participants.toLocaleString("en-IN")], ["Average", minus(Math.round(contest.field.average))], ["Best", minus(contest.field.best)]]
      : [["Registered", contest.participantCount]]),
  ].filter(Boolean);
  const finished = attempts.filter((a) => a.submittedAt);
  const card = me && !me.disqualified && phase !== "ended";
  const canRemind = Boolean(me) && !me.disqualified && push.state === "off";

  const hero = (
    <LampHero
      contest={contest}
      now={now}
      heading={
        <>
          <BackLink to="/contests" className="mb-4">All contests</BackLink>
          <PhaseLabel contest={contest} now={now} />
          <h1 className="mt-2 text-[28px] sm:text-[36px] md:text-[42px] leading-[1.08] tracking-[-0.03em] break-words">{contest.title}</h1>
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
          ? (
            <div className={canRemind ? "basis-full sm:-ml-6 flex flex-wrap" : "max-sm:w-full"}>
              {canRemind && <button onClick={push.turnOn} disabled={push.busy} className="btn btn-lg btn-ghost max-sm:w-full"><BellRing size={17} /> Remind me</button>}
              <a href={calendarUrl(contest)} target="_blank" rel="noreferrer" className="btn btn-lg btn-ghost max-sm:w-full"><CalendarPlus size={17} /> Add to calendar</a>
            </div>
          )
          : <Link to={`/contest/${contestId}/leaderboard`} className="btn btn-lg btn-ghost max-sm:w-full"><ListOrdered size={17} /> Ranking</Link>}
      </div>
    </LampHero>
  );

  return (
    <Page hero={hero}>
      <div className="space-y-5 empty:hidden mb-5">
        {contest.resultsAt && me?.rank && <MyResult contest={contest} />}
        {!contest.finalizedAt && <section className="card p-5 sm:px-6"><Timeline contest={contest} now={now} /></section>}
      </div>
      <div className="grid grid-cols-1 desk:grid-cols-[minmax(0,1fr)_320px] desk:grid-rows-[auto_1fr] gap-5 items-start">
        {(card || finished.length > 0) && (
          <div className="space-y-5 desk:col-start-2">
            {card && (
              <div>
                <MyAdmitCard contest={contest} />
                {contest.autoGenerated && <RegularSwitch format={contest.format} on={contest.regular} onChange={(regular) => setContest((old) => ({ ...old, regular: regular.includes(contest.format) }))} className="mt-4 px-1" />}
              </div>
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
          </div>
        )}
        <div className="space-y-5 min-w-0 desk:col-start-1 desk:row-start-1 desk:row-span-2">
          {phase === "upcoming" && <Prepare contest={contest} signedIn={Boolean(user)} />}
          {problems.length > 0 && <ContestQuestions problems={problems} />}
          <Section title="Paper">
            {paper.sections.length > 0 ? <PaperSheet paper={paper} length={contest.closesAt - contest.startsAt} /> : <p className="text-muted">The questions are still being prepared.</p>}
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
        <Section title="Rewards" className="desk:col-start-2">
          <ul>
            {REWARDS.map(([place, label, coins]) => (
              <li key={label} className="flex items-center gap-3 min-h-[44px] text-sm border-b border-line-soft last:border-0">
                {place ? <RankMark rank={place} /> : <span aria-hidden="true" className="w-7 grid place-items-center"><span className="w-1.5 h-1.5 rounded-full bg-line" /></span>}
                <span className={place ? "font-semibold" : ""}>{label}</span> <Coins amount={coins} className="ml-auto" />
              </li>
            ))}
          </ul>
          <p className="mt-3 hint">The top three also get a badge. Your score has to be above zero for a place reward.</p>
        </Section>
      </div>
    </Page>
  );
}
