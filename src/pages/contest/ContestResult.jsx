import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api from "../../api";
import CountdownTimer from "../../components/CountdownTimer";
import EmptyState from "../../components/EmptyState";
import ResultView from "../../components/Contest/ResultView";
import OrbitScene from "../../components/ui/OrbitScene";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import { errorMessage } from "../../utils/errors";

const CHECK_EVERY = 15000;

/** A student's own result. Until it is out, this page waits for it. */
export default function ContestResult() {
  const { contestId } = useParams();
  const [params] = useSearchParams();
  const attempt = params.get("attempt");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(
    () => api.get(`/contests/${contestId}/result`, { params: attempt ? { attempt } : {} }).then(({ data }) => {
      const ahead = Date.now() - new Date(data.serverNow).getTime();
      setResult({ ...data, readyAt: data.resultsFrom && new Date(data.resultsFrom).getTime() + ahead });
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

  const back = [pending ? "Contest page" : result.contest.title, `/contest/${contestId}`];
  if (!pending) return <Page back={back} width="medium" tabTitle={`Result: ${result.contest.title}`}><ResultView result={result} /></Page>;

  const counting = Date.now() < readyAt;
  return (
    <Page back={back} width="narrow" tabTitle="Your result">
      <div className="card px-6 py-12 text-center">
        <OrbitScene className="mx-auto w-[190px] mb-7" />
        <h1 className="text-[26px]">{result.submittedAt ? "Your paper is in" : "Your answers are saved"}</h1>
        <p className="mt-2 text-muted">You answered {result.answered} of {result.questionCount} questions.</p>
        <p className="mt-8 text-sm text-faint">{counting ? "Scores, ranks and solutions come out in" : "Working out the results. This page updates by itself."}</p>
        {counting && <CountdownTimer target={readyAt} className="block mt-1 text-[34px] font-semibold tracking-[-0.02em]" />}
      </div>
    </Page>
  );
}
