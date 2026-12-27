import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Clock, Eye, MonitorSmartphone, Save, Send, Trophy } from "lucide-react";
import api from "../../api";
import CountdownTimer from "../../components/CountdownTimer";
import EmptyState from "../../components/EmptyState";
import ExamRoom from "../../components/Contest/ExamRoom";
import MyAdmitCard from "../../components/Contest/MyAdmitCard";
import PaperSheet from "../../components/Contest/PaperSheet";
import Spinner from "../../components/Spinner";
import Page from "../../components/ui/Page";
import useNow from "../../hooks/useNow";
import { contestPhase, withLocalClock } from "../../utils/contest";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";

const POINTS = [
  [Clock, "The clock does not stop", "It runs on our server, also when you close this page."],
  [Save, "Every answer is saved", "After a crash or a lost connection, open the contest again and continue."],
  [MonitorSmartphone, "One device at a time", "Opening the paper somewhere else closes it here."],
  [Send, "It is handed in for you", "When the time is up, your paper goes in by itself."],
];
const LIVE_POINTS = [
  [Eye, "Stay on the page", "We count how often you leave it. Admins look at that, and at papers with the same unusual answers."],
  [Trophy, "Results for all at once", "Scores, ranks and solutions come out after the contest ends."],
];
const VIRTUAL_POINTS = [[Trophy, "Your rating stays as it is", "This is practice. You see your result right after it."]];

/** Why the paper cannot be opened now, if so: [title, text] */
function whyNot({ contest, virtual, phase }) {
  const { me } = contest;
  if (virtual && contest.resultsAt && !contest.questionCount) return ["This contest has no paper", "It ended without questions. Please pick another one."];
  if (virtual) return contest.resultsAt ? null : ["Virtual mode is not open yet", "It opens when the results of the contest are out."];
  if (me?.disqualified) return ["You were disqualified from this contest", "Open the contest page to see more."];
  if (phase === "ended") return ["This contest has ended", "You can still take it in virtual mode when the results are out."];
  if (!me) return ["You are not registered", "Register on the contest page first."];
  if (phase === "live" && !contest.questionCount) return ["This contest has no questions yet", "Please try again in a few minutes."];
  return null;
}

export default function ContestArena() {
  const { contestId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const now = useNow();
  const virtual = params.get("mode") === "virtual";
  // Kept per tab, so a refresh continues at once, but a second tab has to take over knowingly.
  const sessionKey = `contest-session:${contestId}:${virtual ? "virtual" : "live"}`;

  const [contest, setContest] = useState(null);
  const [paper, setPaper] = useState(null);
  const [error, setError] = useState(null);
  const [fair, setFair] = useState(false);
  const [opening, setOpening] = useState(false);

  const finish = useCallback((entryId) => {
    sessionStorage.removeItem(sessionKey);
    navigate(`/contest/${contestId}/result${virtual ? `?attempt=${entryId}` : ""}`, { replace: true });
  }, [contestId, navigate, sessionKey, virtual]);

  const open = useCallback(async () => {
    setOpening(true);
    try {
      const { data } = await api.post(`/contests/${contestId}/enter`, { virtual, sessionId: sessionStorage.getItem(sessionKey) || undefined });
      sessionStorage.setItem(sessionKey, data.sessionId);
      setPaper(data);
    } catch (err) {
      setPaper(null);
      setError(errorMessage(err, "Could not open the paper"));
    } finally {
      setOpening(false);
    }
  }, [contestId, sessionKey, virtual]);

  useEffect(() => {
    let current = true;
    setContest(null);
    setPaper(null);
    setError(null);
    api
      .get(`/contests/${contestId}`)
      .then(async ({ data }) => {
        const loaded = withLocalClock(data.contest, data.contest.serverNow);
        if (!current) return;
        if (!virtual && loaded.me?.submittedAt) return navigate(`/contest/${contestId}/result`, { replace: true });
        const running = virtual ? loaded.attempts.some((a) => !a.submittedAt) : loaded.me?.startedAt && contestPhase(loaded) === "live";
        if (running && sessionStorage.getItem(sessionKey)) await open();
        if (current) setContest({ ...loaded, running: Boolean(running) });
      })
      .catch((err) => current && setError(errorMessage(err, "Could not open this contest")));
    return () => {
      current = false;
    };
  }, [contestId, navigate, open, sessionKey, virtual]);

  const backLink = <Link to={`/contest/${contestId}`} className="btn btn-primary">Go to the contest page</Link>;
  if (error) return <EmptyState title="The paper did not open" text={error}>{backLink}</EmptyState>;
  if (paper) {
    return (
      <ExamRoom
        key={paper.sessionId} contestId={contestId} paper={paper} length={contest && contest.closesAt - contest.startsAt} onFinished={finish}
        onReopen={() => {
          sessionStorage.removeItem(sessionKey);
          toast("Opening the paper here");
          open();
        }}
      />
    );
  }
  if (!contest) return <Spinner className="min-h-screen" />;

  const phase = contestPhase(contest, now);
  const blocked = whyNot({ contest, virtual, phase });
  if (blocked) return <EmptyState title={blocked[0]} text={blocked[1]}>{backLink}</EmptyState>;

  const waiting = !virtual && phase === "upcoming";
  const needsPromise = !virtual && !contest.running;
  const length = contest.closesAt - contest.startsAt;
  const facts = [virtual && "Virtual contest", formatDuration(length), contest.questionCount > 0 && plural(contest.questionCount, "question"), contest.paper.maxScore > 0 && `${contest.paper.maxScore} marks`];
  return (
    <Page back={["Contest page", `/contest/${contestId}`]} title={contest.title} description={facts.filter(Boolean).join(", ")}>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="min-w-0 space-y-5">
          {contest.paper.sections.length > 0 && <section className="card p-5 sm:p-6"><h2 className="mb-3 text-lg">Your paper</h2><PaperSheet paper={contest.paper} /></section>}
          <section className="card p-5 sm:p-6">
            <h2 className="mb-5 text-lg">Before you start</h2>
            <ul className="stagger grid sm:grid-cols-2 gap-x-8 gap-y-6">
              {[...POINTS, ...(virtual ? VIRTUAL_POINTS : LIVE_POINTS)].map(([Icon, title, text]) => (
                <li key={title} className="flex gap-3.5">
                  <Icon size={19} strokeWidth={1.8} className="mt-0.5 shrink-0 text-brand-text" />
                  <span><span className="block font-semibold leading-snug">{title}</span><span className="mt-0.5 block text-sm text-muted text-pretty">{text}</span></span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-5 lg:sticky lg:top-[calc(var(--header-h)+20px)]">
          {!virtual && <MyAdmitCard contest={contest} />}
          <section aria-label="Start" className="card p-5">
            <p className="text-sm text-muted">{virtual ? "Your time" : waiting ? "Opens in" : "Ends in"}</p>
            {virtual
              ? <p className="mt-1 text-[34px] leading-tight font-semibold tracking-[-0.02em]">{formatDuration(length)}</p>
              : <CountdownTimer target={waiting ? contest.startsAt : contest.closesAt} className="block mt-1 text-[34px] leading-tight font-semibold tracking-[-0.02em]" />}
            {needsPromise && (
              <label className="flex items-start gap-3 mt-4 pt-4 border-t border-line-soft text-sm cursor-pointer">
                <input type="checkbox" checked={fair} onChange={(e) => setFair(e.target.checked)} className="mt-0.5 w-[18px] h-[18px] shrink-0 accent-brand" />
                <span>I will work alone, without AI tools, other people or solutions from the internet. I know that I can be disqualified if I do not.</span>
              </label>
            )}
            <button onClick={open} disabled={waiting || opening || (needsPromise && !fair)} className="btn btn-lg btn-primary w-full mt-5">
              {opening ? "Opening…" : contest.running ? "Continue" : virtual ? "Start virtual contest" : "Start"}
            </button>
          </section>
        </div>
      </div>
    </Page>
  );
}
