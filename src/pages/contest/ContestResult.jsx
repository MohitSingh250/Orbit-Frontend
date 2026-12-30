import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api from "../../api";
import EmptyState from "../../components/EmptyState";
import BigCountdown from "../../components/Contest/BigCountdown";
import LampHero from "../../components/Contest/LampHero";
import ResultView from "../../components/Contest/ResultView";
import Timeline from "../../components/Contest/Timeline";
import BackLink from "../../components/ui/BackLink";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useNow from "../../hooks/useNow";
import useTitle from "../../hooks/useTitle";
import { withLocalClock } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";

const CHECK_EVERY = 15000;

/** After the paper is in: the lamp burns until the results are out. */
function Waiting({ result }) {
  const now = useNow();
  const { contest, readyAt, answered, questionCount, submittedAt, virtual } = result;
  const counting = now < readyAt;
  return (
    <Page
      hero={(
        <LampHero
          contest={{ ...contest, closesAt: readyAt }} now={now}
          heading={(
            <>
              <BackLink to={`/contest/${contest._id}`} className="mb-4">Contest page</BackLink>
              <h1 className="text-[28px] sm:text-[36px] md:text-[42px] leading-[1.08] tracking-[-0.03em] text-balance">{submittedAt ? "Your paper is in" : "Your answers are saved"}</h1>
              <p className="mt-3 text-muted md:text-base">{contest.title}. You answered {answered} of {questionCount} questions.</p>
            </>
          )}
        >
          <p className="md:mt-7 mb-2.5 text-sm text-muted">{counting ? "Scores, ranks and solutions come out in" : "Working out the results. This page updates by itself."}</p>
          {counting && <BigCountdown target={readyAt} now={now} open />}
          <Link to="/problems" className="btn btn-lg btn-secondary mt-6 max-sm:w-full">Practise in the meantime</Link>
        </LampHero>
      )}
    >
      {!virtual && <section className="card p-5 sm:px-6"><Timeline contest={contest} now={now} /></section>}
    </Page>
  );
}

/** A student's own result. Until it is out, this page waits for it. */
export default function ContestResult() {
  const { contestId } = useParams();
  const [params] = useSearchParams();
  const attempt = params.get("attempt");
  const [result, setResult] = useState(null);
  useTitle(result && `Result, ${result.contest.title}`);
  const [error, setError] = useState(null);

  const load = useCallback(
    () => api.get(`/contests/${contestId}/result`, { params: attempt ? { attempt } : {} }).then(({ data }) => {
      const ahead = Date.now() - new Date(data.serverNow).getTime();
      setResult({ ...data, contest: withLocalClock(data.contest, data.serverNow), readyAt: data.resultsFrom && new Date(data.resultsFrom).getTime() + ahead });
      setError(null);
    }),
    [contestId, attempt]
  );

  useEffect(() => {
    setResult(null);
    load().catch((err) => setError(errorMessage(err, "Could not load your result")));
  }, [load]);

  const pending = Boolean(result?.pending);
  const readyAt = result?.readyAt;
  useEffect(() => {
    if (!pending) return undefined;
    const timer = setInterval(() => Date.now() > readyAt && load().catch(() => {}), CHECK_EVERY);
    return () => clearInterval(timer);
  }, [pending, readyAt, load]);

  if (error && !result) {
    return <EmptyState title="No result to show" text={error}><Link to={`/contest/${contestId}`} className="btn btn-primary">Contest page</Link></EmptyState>;
  }
  if (!result) return <PageSkeleton />;

  if (pending) return <Waiting result={result} />;
  return <Page back={[result.contest.title, `/contest/${contestId}`]} width="medium"><ResultView result={result} /></Page>;
}
