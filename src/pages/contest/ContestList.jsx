import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../../api";
import FeaturedContest from "./FeaturedContest";
import GlobalRankingWidget from "./GlobalRankingWidget";
import ContestTickets from "../../components/Contest/ContestTickets";
import LampHero from "../../components/Contest/LampHero";
import MyRating from "../../components/Contest/MyRating";
import PastContests from "../../components/Contest/PastContests";
import EmptyState from "../../components/EmptyState";
import Page from "../../components/ui/Page";
import Pager from "../../components/ui/Pager";
import SearchBox from "../../components/ui/SearchBox";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import StatRow from "../../components/ui/StatRow";
import Tabs from "../../components/ui/Tabs";
import { AuthContext } from "../../context/AuthContext";
import useLoginGuard from "../../hooks/useLoginGuard";
import useNow from "../../hooks/useNow";
import { FORMATS, contestPhase, percentileOf, withLocalClock } from "../../utils/contest";
import { errorMessage } from "../../utils/errors";

const VIEWS = [["past", "All"], ["mine", "My contests"], ["new", "Not taken yet"]];
const NOTHING = {
  past: ["No finished contests yet", "Contests appear here after they end."],
  mine: ["You have not finished a contest yet", "Register for one above, or take a past contest in virtual mode."],
  new: ["You have taken every paper", "The next one comes on Sunday."],
};

const RHYTHM = "JEE Main every Sunday at 9 AM IST. JEE Advanced every second Saturday at 8 PM IST.";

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
      <ol className="stagger">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="relative flex gap-3.5 pb-5 last:pb-0">
            {i < STEPS.length - 1 && <span aria-hidden="true" className="absolute left-[14px] top-[34px] bottom-1 border-l-2 border-dotted border-line" />}
            <span aria-hidden="true" className={`bubble ${i === 0 ? "!border-brand !bg-brand !text-brand-ink" : ""}`}>{i + 1}</span>
            <span><span className="block font-semibold leading-[30px]">{title}</span><span className="block text-sm text-muted text-pretty">{text}</span></span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The record of the student over all contests, above their own list. */
function MyRecord({ summary: { contests, virtual, average, best, bestRank } }) {
  return (
    <StatRow
      className="!border-t-0 px-4 sm:px-5 pb-4 border-b border-line-soft"
      stats={[
        ["Contests", contests], ["Virtual papers", virtual],
        average !== null && ["Average percentile", percentileOf(average)], best !== null && ["Best percentile", percentileOf(best)], bestRank !== null && ["Best place", bestRank],
      ]}
    />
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
  const [params] = useSearchParams();
  const [view, setView] = useState(NOTHING[params.get("view")] ? params.get("view") : "past");
  const [summary, setSummary] = useState(null);
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [regular, setRegular] = useState([]); // the exams that this student sits every time
  const [format, setFormat] = useState("");
  const [page, setPage] = useState(1);
  const [chosen, setChosen] = useState(null); // the ticket that was clicked

  useEffect(() => {
    let active = true;
    api.get("/contests", { params: { page, format: format || undefined, view: view === "past" ? undefined : view, q: query || undefined } })
      .then(({ data }) => {
        if (!active) return;
        setCurrent(data.current.map((c) => withLocalClock(c, data.serverNow)));
        setPast(data.past);
        setHasMore(data.hasMore);
        setSummary(data.summary || null);
        setRegular(data.regular || []);
        setError(null);
      })
      .catch((err) => active && setError(errorMessage(err, "Could not load contests")));
    return () => {
      active = false;
    };
  }, [view, format, page, query, user?._id]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(text.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);

  const open = (current || []).filter((c) => contestPhase(c, now) !== "ended");
  // Without a choice the live contest is under the lamp, else the next one to start.
  const featured = open.find((c) => c._id === chosen) || open.find((c) => contestPhase(c, now) === "live") || open[0];
  const show = (setter, value) => {
    setter(value);
    setPage(1);
  };
  const markRegistered = (test) => setCurrent((list) => list.map((c) => (!c.me && test(c) ? { ...c, me: { startedAt: null, submittedAt: null }, participantCount: c.participantCount + 1 } : c)));
  const changeRegular = (next) => {
    setRegular(next);
    // Turning it on also registers for the ones that are on the calendar.
    markRegistered((c) => c.autoGenerated && next.includes(c.format) && !regular.includes(c.format) && c.startsAt > Date.now());
  };
  const openView = (next) => {
    if (next !== "past" && !requireLogin("Sign in to see your contests")) return;
    show(setView, next);
  };

  const list = () => {
    if (error) return <p role="alert" className="py-16 px-5 text-center text-sm text-danger">{error}</p>;
    if (past === null) return <RowsSkeleton rows={5} />;
    if (past.length === 0) {
      const [title, about] = query ? ["No contest found", "Try another name or number."] : NOTHING[view];
      return <EmptyState compact title={title} text={about} />;
    }
    return <PastContests contests={past} />;
  };

  const hero = (
    <LampHero
      contest={featured}
      now={now}
      foot={open.length > 1 && <ContestTickets contests={open} chosen={featured._id} now={now} onChoose={setChosen} />}
      heading={
        <>
          <h1 className="text-[28px] sm:text-[36px] md:text-[42px] leading-[1.08] tracking-[-0.03em] text-balance">One paper, one clock, one rank</h1>
          <p className="mt-3 max-w-[46ch] text-muted text-pretty md:text-base">{RHYTHM}</p>
        </>
      }
    >
      {current === null && !error && <div className="skeleton md:mt-7 h-[230px] max-w-[560px] rounded-card" role="status" aria-label="Loading" />}
      {featured && <FeaturedContest key={featured._id} contest={featured} now={now} regular={regular} onRegular={changeRegular} onRegistered={(id) => markRegistered((c) => c._id === id)} />}
      {current !== null && !featured && <p className="md:mt-7 text-lg font-semibold">No contest is planned right now. The next one will be on this page in a minute.</p>}
    </LampHero>
  );

  return (
    <Page hero={hero}>
      <div className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        {user?.contestHistory?.length > 0 ? <MyRating key={user._id} /> : <FirstContest />}
        <GlobalRankingWidget />
      </div>
      <section aria-label="Finished contests">
        <div className="mb-3 flex flex-wrap items-center gap-2.5">
          <h2 className="text-lg max-md:basis-full md:mr-auto">Finished contests</h2>
          <Tabs tabs={VIEWS} active={view} onChange={openView} label="Finished contests" className="tab-pills max-md:order-1 max-md:basis-full" />
          <SearchBox value={text} onChange={setText} label="Find a contest" className="max-md:order-2 flex-1 md:flex-none md:w-52" />
          <select value={format} onChange={(e) => show(setFormat, e.target.value)} aria-label="Exam" className="input !w-auto max-md:order-3">
            <option value="">All exams</option>
            {Object.entries(FORMATS).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="card overflow-hidden">
          {view === "mine" && summary?.contests + summary?.virtual > 0 && !query && !format && <MyRecord summary={summary} />}
          {list()}
          <Pager page={page} hasMore={hasMore} onChange={setPage} className="p-4 border-t border-line" />
        </div>
      </section>
    </Page>
  );
}
