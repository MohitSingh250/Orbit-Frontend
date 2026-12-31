import { Link, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowUpRight, Award } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import BackLink from "../../components/ui/BackLink";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import Tabs from "../../components/ui/Tabs";
import useLoaded from "../../hooks/useLoaded";
import useTitle from "../../hooks/useTitle";
import { contestPhase, FORMATS } from "../../utils/contest";
import { dateTime } from "../../utils/format";
import { canFinalize, finalizeContest } from "./contests";

const placeOf = (tab, id) => (tab === "edit" ? `/admin/contests/edit/${id}` : `/admin/contests/${id}/${tab}`);

function state(contest) {
  if (contest.finalizedAt) return ["Finished", "text-muted"];
  if (contest.resultsAt) return ["Results are out, ratings are still open", "text-medium"];
  return { upcoming: ["Planned", "text-muted"], live: ["Students are writing it now", "text-success"], ended: ["Over, the papers are being graded", "text-medium"] }[contestPhase(contest)];
}

/** One contest for admins. Its pages are tabs and get { contest, reload } from useOutletContext(). */
export default function ContestArea() {
  const { contestId, id = contestId } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data, error, reload } = useLoaded(`/admin/contests/${id}`, { keep: true });
  const contest = data?.contest;
  useTitle(contest?.title);
  if (error) return <EmptyState title="This contest did not open" text={error}><Link to="/admin/contests" className="btn btn-secondary">All contests</Link></EmptyState>;
  if (contest?._id !== id) return <PageSkeleton />;

  const [text, color] = state(contest);
  const tab = pathname.startsWith("/admin/contests/edit/") ? "edit" : pathname.split("/")[4];
  const tabs = [["problems", "Questions", null, contest.problems.length], ["entries", "Students"], new Date(contest.startTime) < Date.now() && ["integrity", "Fair play"], ["edit", "Settings"]].filter(Boolean);
  const finalize = async () => (await finalizeContest(contest)) && reload();
  return (
    <Page width="full">
      <BackLink to="/admin/contests">Contests</BackLink>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-[26px] md:text-[29px] leading-[1.15] break-words">{contest.title}</h1>
          <p className="mt-1.5 text-muted">{[FORMATS[contest.format]?.label, dateTime(contest.startTime)].filter(Boolean).join(", ")} <span aria-hidden="true" className="mx-1.5 text-faint">·</span> <span className={`font-medium ${color}`}>{text}</span></p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/contest/${id}`} className="btn btn-ghost max-sm:!px-0 max-sm:mr-2">Open on the site <ArrowUpRight size={16} /></Link>
          {canFinalize(contest) && <button type="button" onClick={finalize} className="btn btn-primary"><Award size={17} /> Give out ratings</button>}
        </div>
      </header>
      <Tabs tabs={tabs} active={tab} onChange={(next) => navigate(placeOf(next, id), { replace: true })} label="About this contest" className="mt-3 mb-4 -ml-3" />
      {/* New ratings load the open tab again, but never throw away what is typed in the settings. */}
      <Outlet key={tab !== "edit" && contest.finalizedAt ? "rated" : "open"} context={{ contest, reload }} />
    </Page>
  );
}
