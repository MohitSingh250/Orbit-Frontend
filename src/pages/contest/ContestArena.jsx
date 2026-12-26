import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api";
import CountdownTimer from "../../components/CountdownTimer";
import EmptyState from "../../components/EmptyState";
import ExamRoom from "../../components/Contest/ExamRoom";
import PaperTable from "../../components/Contest/PaperTable";
import Spinner from "../../components/Spinner";
import Page from "../../components/ui/Page";
import useNow from "../../hooks/useNow";
import usePageTitle from "../../hooks/usePageTitle";
import { contestPhase, withLocalClock } from "../../utils/contest";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";

const INSTRUCTIONS = [
  "The clock runs on our server. Closing the page does not stop it.",
  "Your answers are saved while you work. After a crash or a lost connection, open the contest again and continue.",
  "You can write on one device at a time. Opening the paper somewhere else closes it here.",
  "When the time is up, the paper is handed in for you.",
];
const LIVE_INSTRUCTIONS = [
  "Scores, ranks and solutions come out after the contest ends, for everyone at once.",
  "We count how often you leave this page. Admins look at that, and at papers with the same unusual answers.",
];

/** Why the paper cannot be opened now, if so: [title, text] */
function whyNot({ contest, virtual, phase }) {
  const { me } = contest;
  if (virtual && !contest.resultsAt) return ["Virtual mode is not open yet", "It opens when the results of the contest are out."];
  if (virtual) return contest.questionCount ? null : ["This contest has no questions", "Pick another past contest for virtual mode."];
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
  usePageTitle(contest?.title || (paper && "Contest"));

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
        key={paper.sessionId} contestId={contestId} paper={paper} onFinished={finish}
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
  const facts = [virtual && "Virtual contest", formatDuration(contest.closesAt - contest.startsAt), contest.questionCount > 0 && `${contest.questionCount} questions`, contest.paper.maxScore > 0 && `${contest.paper.maxScore} marks`];
  return (
    <Page width="narrow" back={["Contest page", `/contest/${contestId}`]} title={contest.title} description={facts.filter(Boolean).join(" · ")} className="pt-10 sm:pt-14">
      <div className="space-y-4">
        {contest.paper.sections.length > 0 && <section className="card p-5 sm:p-6"><h2 className="mb-2 text-lg">The paper</h2><PaperTable paper={contest.paper} /></section>}

        <section className="card p-5 sm:p-6">
          <h2 className="mb-3 text-lg">Before you start</h2>
          <ol className="list-decimal pl-5 space-y-2 text-muted marker:text-faint">
            {[...INSTRUCTIONS, ...(virtual ? ["A virtual attempt does not change your rating. You see your result right after it."] : LIVE_INSTRUCTIONS)].map((line) => <li key={line}>{line}</li>)}
          </ol>
        </section>

        {needsPromise && (
          <label className="option items-start p-5" data-state={fair ? "chosen" : undefined}>
            <input type="checkbox" checked={fair} onChange={(e) => setFair(e.target.checked)} className="mt-1 w-[18px] h-[18px] shrink-0 accent-brand" />
            <span>I will work alone, without AI tools, other people or solutions from the internet. I know that I can be disqualified if I do not.</span>
          </label>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button onClick={open} disabled={waiting || opening || (needsPromise && !fair)} className="btn btn-lg btn-primary max-sm:w-full">
          {opening ? "Opening…" : contest.running ? "Continue" : virtual ? "Start virtual contest" : "Start"}
        </button>
        {(waiting || (!virtual && phase === "live")) && (
          <span className="text-muted">
            {waiting ? "Opens in" : "Ends in"} <CountdownTimer target={waiting ? contest.startsAt : contest.closesAt} className="font-semibold text-ink" />
          </span>
        )}
      </div>
    </Page>
  );
}
