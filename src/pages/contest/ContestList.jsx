import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import api from "../../api";
import ContestCard from "./ContestCard";
import FeaturedContest from "./FeaturedContest";
import GlobalRankingWidget from "./GlobalRankingWidget";
import DayTile from "../../components/Contest/DayTile";
import LampHero from "../../components/Contest/LampHero";
import MyRating from "../../components/Contest/MyRating";
import RankMark from "../../components/Contest/RankMark";
import EmptyState from "../../components/EmptyState";
import Page from "../../components/ui/Page";
import Pager from "../../components/ui/Pager";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import Tabs from "../../components/ui/Tabs";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import useNow from "../../hooks/useNow";
import { FORMATS, contestColor, contestFacts, contestPhase, minus, signed, withLocalClock } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";

const VIEWS = [["past", "Past contests"], ["mine", "My contests"]];

const RHYTHM = "JEE Main every Sunday at 9 AM IST. JEE Advanced every second Saturday at 8 PM IST.";

function PastContest({ contest }) {
  const { me } = contest;
  const done = me?.rank && me.score !== undefined;
  const empty = !contest.questionCount;
  return (
    <li className="flex max-sm:flex-wrap items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 border-b border-line-soft last:border-0">
      <DayTile date={contest.startTime} />
      <div className={`flex-1 min-w-0 ${done ? "max-sm:basis-[calc(100%-56px)]" : ""}`}>
        <Link to={`/contest/${contest._id}`} className="block font-semibold truncate hover:text-brand-text transition-colors">{contest.title}</Link>
        <p className="mt-0.5 text-[13px] text-faint truncate">
          <span aria-hidden="true" className="inline-block w-1.5 h-1.5 mr-1.5 mb-0.5 rounded-full" style={{ backgroundColor: contestColor(contest) }} />
          {[FORMATS[contest.format]?.label, ...contestFacts(contest)].filter(Boolean).join(", ")}
        </p>
      </div>
      {done && (
        <Link to={`/contest/${contest._id}/result`} title="See my result" className="max-sm:flex-1 max-sm:pl-14 flex items-center gap-2.5 text-sm group">
          <RankMark rank={me.rank} />
          <span>
            <span className="block font-semibold group-hover:text-brand-text transition-colors">Rank {me.rank}</span>
            <span className="block text-[13px] text-muted">
              {minus(me.score)} marks{Number.isFinite(me.ratingChange) && <>, <span className={me.ratingChange > 0 ? "text-success" : me.ratingChange < 0 ? "text-danger" : ""}>{signed(me.ratingChange)}</span></>}
            </span>
          </span>
        </Link>
      )}
      {empty ? <span className="px-3 text-[13px] text-faint">No paper</span> : (
        <Link to={contest.resultsAt ? `/contest/${contest._id}/arena?mode=virtual` : `/contest/${contest._id}`} className="btn btn-sm btn-secondary shrink-0">
          {contest.resultsAt ? "Take it now" : "Results soon"}
        </Link>
      )}
    </li>
  );
}

const STEPS = [
  ["Register", "Free, and possible until the contest ends."],
  ["Sit the paper", "The JEE pattern and marking, with one clock for everyone."],
  ["See your rank", "With every solution. You can also take earlier contests whenever you like."],
];

/** For students without a contest rating yet. */
function FirstContest() {
  return (
    <section className="card p-5">
      <h2 className="mb-4 text-lg">Your first contest</h2>
      <ol className="space-y-4">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-3.5">
            <span aria-hidden="true" className="bubble">{i + 1}</span>
            <span><span className="block font-semibold">{title}</span><span className="block text-sm text-muted">{text}</span></span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function ContestList() {
  const { user } = useContext(AuthContext);
  const requireLogin = useLoginGuard();
  const now = useNow();
  const [current, setCurrent] = useState(null);
  const [past, setPast] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);
  const [view, setView] = useState("past");
  const [format, setFormat] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    api.get("/contests", { params: { page, format: format || undefined, view: view === "mine" ? "mine" : undefined } })
      .then(({ data }) => {
        if (!active) return;
        setCurrent(data.current.map((c) => withLocalClock(c, data.serverNow)));
        setPast(data.past);
        setHasMore(data.hasMore);
        setError(null);
      })
      .catch((err) => active && setError(errorMessage(err, "Could not load contests")));
    return () => {
      active = false;
    };
  }, [view, format, page, user?._id]);

  const open = (current || []).filter((c) => contestPhase(c, now) !== "ended");
  // The live contest is on top, else the next one to start.
  const featured = open.find((c) => contestPhase(c, now) === "live") || open[0];
  const others = open.filter((c) => c !== featured);
  const show = (setter, value) => {
    setter(value);
    setPage(1);
  };
  const openView = (next) => {
    if (next === "mine" && !requireLogin("Sign in to see your contests")) return;
    show(setView, next);
  };

  const list = () => {
    if (error) return <p role="alert" className="py-16 px-5 text-center text-sm text-danger">{error}</p>;
    if (past === null) return <RowsSkeleton rows={5} />;
    if (past.length === 0) {
      return view === "mine"
        ? <EmptyState compact title="You have not finished a contest yet" text="Register for one above, or take a past contest in virtual mode." />
        : <EmptyState compact title="No finished contests yet" text="Contests appear here after they end." />;
    }
    const rows = (contests) => <ul>{contests.map((contest) => <PastContest key={contest._id} contest={contest} />)}</ul>;
    const withPaper = past.filter((contest) => contest.questionCount);
    const without = past.filter((contest) => !contest.questionCount);
    if (withPaper.length === 0 || without.length === 0) return rows(past);
    return (
      <>
        {rows(withPaper)}
        <details className="group border-t border-line-soft">
          <summary className="flex items-center gap-2 min-h-[52px] px-4 sm:px-5 text-sm text-muted hover:text-ink cursor-pointer list-none [&::-webkit-details-marker]:hidden transition-colors">
            {plural(without.length, "contest")} without questions <ChevronDown size={16} className="ml-auto text-faint transition-transform group-open:rotate-180" />
          </summary>
          <div className="animate-fade border-t border-line-soft">{rows(without)}</div>
        </details>
      </>
    );
  };

  const hero = (
    <LampHero
      contest={featured}
      now={now}
      heading={
        <>
          <h1 className="text-[28px] sm:text-[38px] md:text-[44px] leading-[1.08] tracking-[-0.03em] text-balance">One paper, one clock, one rank</h1>
          <p className="mt-3 max-w-[46ch] text-muted text-pretty md:text-base">{RHYTHM}</p>
        </>
      }
    >
      {current === null && !error && <div className="skeleton md:mt-9 h-[196px] max-w-[560px] rounded-card" role="status" aria-label="Loading" />}
      {featured && <FeaturedContest contest={featured} now={now} />}
      {current !== null && !featured && <p className="md:mt-9 text-lg font-semibold">No contest is planned right now. The next one will be on this page in a minute.</p>}
    </LampHero>
  );

  return (
    <Page hero={hero}>
      {others.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-xl">{others.some((c) => contestPhase(c, now) === "live") ? "Also open" : "Coming up"}</h2>
          <div className={`stagger grid gap-4 ${others.length > 1 ? "md:grid-cols-2" : ""}`}>{others.map((contest) => <ContestCard key={contest._id} contest={contest} now={now} wide={others.length === 1} />)}</div>
        </section>
      )}
      <div className="mb-12 grid md:grid-cols-2 gap-4">
        {user?.contestHistory?.length > 0 ? <MyRating userId={user._id} /> : <FirstContest />}
        <GlobalRankingWidget />
      </div>
      <section aria-label="Finished contests">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <Tabs tabs={VIEWS} active={view} onChange={openView} label="Finished contests" className="tab-pills" />
          <select value={format} onChange={(e) => show(setFormat, e.target.value)} aria-label="Exam" className="input !w-auto">
            <option value="">All exams</option>
            {Object.entries(FORMATS).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="card">
          {list()}
          <Pager page={page} hasMore={hasMore} onChange={setPage} className="p-4 border-t border-line" />
        </div>
      </section>
    </Page>
  );
}
