import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CalendarClock, Check, ChevronRight, RotateCcw, Shuffle, WalletCards, X, XCircle } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import DayStrip from "../components/Revision/DayStrip";
import RoundPath from "../components/Revision/RoundPath";
import Level from "../components/ui/Level";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import Tabs from "../components/ui/Tabs";
import useLoaded from "../hooks/useLoaded";
import { daysUntil, istDay } from "../utils/day";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";
import { subjectName, subjectStyle } from "../utils/subjects";

const TABS = [["due", "Due now", RotateCcw], ["upcoming", "Coming up", CalendarClock], ["mistakes", "Unsolved", XCircle]];
const EMPTY = {
  due: ["Nothing to revise right now", "Problems you get wrong come back here the next day."],
  upcoming: ["No revision is planned yet", "Get one wrong and it is planned for you."],
  mistakes: ["No unsolved mistakes", "Every problem you tried is solved. Well done!"],
};
const ROUND_DAYS = [1, 3, 7, 15, 30];
const PAGE = 15;

const subjectOf = ({ problem }) => problem.subject || "Unknown";
/** A problem that is due comes with other numbers if it can, so its old answer does not help. */
const pathOf = ({ problem, variant }) => `/problems/${problem._id}${variant ? `?numbers=${variant}` : ""}`;

/** Filled bubbles are the rounds already passed. */
function Rounds({ stage, stages }) {
  return (
    <span role="img" className="flex items-center gap-1" title={`${stage} of ${stages} rounds done`} aria-label={`${stage} of ${stages} rounds done`}>
      {Array.from({ length: stages }, (_, i) => <i key={i} className={`w-2.5 h-2.5 rounded-full border-[1.5px] ${i < stage ? "bg-success border-success" : "border-faint"}`} />)}
    </span>
  );
}

function Row({ row, tab }) {
  const { problem } = row;
  return (
    <li>
      <Link to={pathOf(row)} className="group flex flex-wrap sm:flex-nowrap items-center gap-x-5 gap-y-2 px-4 sm:px-5 py-3.5 hover:bg-fill/60 transition-colors">
        <span className="w-full sm:w-auto sm:flex-1 min-w-0">
          <span className="block font-medium truncate group-hover:text-brand-text transition-colors">{problem.title}</span>
          <span className="mt-0.5 flex items-center gap-2 text-[13px] text-faint">
            <span aria-hidden="true" className="w-1.5 h-1.5 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(problem.subject).color }} />
            <span className="truncate">{[subjectName(subjectOf(row)), problem.topics?.[0], row.variant && "new numbers"].filter(Boolean).join(", ")}</span>
          </span>
        </span>
        <Level problem={problem} className="sm:w-20" />
        {tab === "mistakes" ? (
          <span className="ml-auto text-right text-[13px] text-faint tabular-nums">{plural(row.attempts, "try", "tries")}</span>
        ) : (
          <>
            <Rounds stage={row.stage} stages={row.stages} />
            {tab === "upcoming" && <span className="ml-auto sm:w-20 text-right text-[13px] text-muted">{daysUntil(row.dueAt)}</span>}
          </>
        )}
      </Link>
    </li>
  );
}

/** Nothing is due: when the next problems come back, with a look at them. */
function NextUp({ rows, onAll }) {
  const day = istDay(rows[0].dueAt);
  const first = rows.filter((row) => istDay(row.dueAt) === day);
  const shown = first.slice(0, 5);
  const when = daysUntil(rows[0].dueAt);
  return (
    <section aria-label="Next revision" className="card animate-fade overflow-hidden">
      <header className="flex items-center gap-4 px-4 sm:px-5 py-4 border-b border-line-soft">
        <span className="shrink-0 w-10 h-10 grid place-items-center rounded-full border-[1.5px] border-success text-success"><Check size={19} strokeWidth={2.5} aria-hidden="true" /></span>
        <span className="flex-1 min-w-0">
          <h2 className="text-base">Nothing to revise right now</h2>
          <p className="mt-0.5 text-sm text-muted">{plural(first.length, "problem")} {first.length === 1 ? "comes" : "come"} back {when === "Today" ? "later today" : when.toLowerCase()}.</p>
        </span>
        {rows.length > shown.length && <button type="button" onClick={onAll} className="btn btn-sm btn-ghost -mr-2">See all {rows.length}</button>}
      </header>
      <ul className="stagger divide-y divide-line-soft">
        {shown.map((row) => <Row key={row.problem._id} row={row} tab="upcoming" />)}
      </ul>
    </section>
  );
}

export default function Revision() {
  const navigate = useNavigate();
  const { data: cards } = useLoaded("/cards");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("due");
  const [subject, setSubject] = useState("");
  const [day, setDay] = useState(null);
  const [round, setRound] = useState(null);
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    api.get("/users/me/reviews").then((res) => setData(res.data)).catch((err) => setError(errorMessage(err, "Could not load your revision list")));
  }, []);

  if (error) return <EmptyState title="Revision unavailable" text={error} />;
  if (!data) return <PageSkeleton />;

  const show = (change) => {
    setSubject("");
    setDay(null);
    setRound(null);
    setLimit(PAGE);
    change();
  };
  const all = data[tab];
  const subjects = [...new Set(all.map(subjectOf))].sort();
  const rows = all.filter((row) => (!subject || subjectOf(row) === subject) && (!day || istDay(row.dueAt) === day) && (round === null || row.stage === round));
  const pickRound = (stage) => show(() => {
    if (stage === round) return;
    setRound(stage);
    setTab(data.due.some((row) => row.stage === stage) ? "due" : "upcoming");
  });
  const inRound = round === null ? [] : [...data.due, ...data.upcoming].filter((row) => row.stage === round);
  const openAny = () => navigate(`/problems/${rows[Math.floor(Math.random() * rows.length)].problem._id}`);

  return (
    <Page
      title="Revision" width="medium"
      description="A problem you get wrong comes back after 1, 3, 7, 15 and 30 days, often with new numbers. Answer it correctly each time and it leaves the list."
      actions={data.due.length > 0 && <Link to={pathOf(data.due[0])} className="btn btn-primary">Start revision <ArrowRight size={16} /></Link>}
    >
      <RoundPath days={ROUND_DAYS} rows={[...data.due, ...data.upcoming]} round={round} onPick={pickRound} />
      {cards?.due > 0 && (
        <Link to="/cards/today" className="card card-link animate-fade mb-6 flex items-center gap-4 px-4 sm:px-5 py-3.5">
          <WalletCards size={19} className="shrink-0 text-brand-text" />
          <span className="flex-1 font-medium">{plural(cards.due, "formula card")} {cards.due === 1 ? "is" : "are"} due too</span>
          <ChevronRight size={18} className="text-faint shrink-0" />
        </Link>
      )}

      <Tabs tabs={TABS.map(([id, label, Icon]) => [id, label, Icon, data[id].length])} active={tab} onChange={(id) => show(() => setTab(id))} label="Revision" className="-mx-3 mb-4" />

      {round !== null && (
        <p className="animate-fade mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span><b className="font-semibold text-ink">Round {round + 1}</b>, after {plural(ROUND_DAYS[round], "day")}: {tab === "due" ? `${rows.length} due now` : `${rows.length} coming up`}{rows.length < inRound.length && tab === "due" && `, ${inRound.length - rows.length} coming up`}</span>
          <button type="button" onClick={() => show(() => {})} className="btn btn-sm btn-ghost -my-1"><X size={14} /> Show all rounds</button>
        </p>
      )}
      {tab === "upcoming" && all.length > 0 && round === null && <DayStrip rows={all} day={day} onChange={(key) => show(() => setDay(key))} />}
      {tab === "mistakes" && all.length > 1 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {subjects.length > 1 && ["", ...subjects].map((name) => (
            <button key={name} type="button" aria-pressed={subject === name} onClick={() => show(() => setSubject(name))} className="chip">
              {name && <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: subjectStyle(name).color }} />}
              {name ? subjectName(name) : "All"} <span className="opacity-80 tabular-nums">{name ? all.filter((row) => subjectOf(row) === name).length : all.length}</span>
            </button>
          ))}
          <Link to="/mistakes" className="btn btn-sm btn-ghost sm:ml-auto">Why they went wrong</Link>
          <button type="button" onClick={openAny} className="btn btn-sm btn-secondary"><Shuffle size={14} /> Pick one for me</button>
        </div>
      )}

      {tab === "due" && all.length === 0 && data.upcoming.length > 0 ? (
        <NextUp rows={data.upcoming} onAll={() => show(() => setTab("upcoming"))} />
      ) : (
        <div className="card overflow-hidden">
          {rows.length === 0 && <EmptyState compact title={EMPTY[tab][0]} text={EMPTY[tab][1]} />}
          <ul key={`${tab} ${subject} ${day} ${round}`} className="stagger divide-y divide-line-soft">
            {rows.slice(0, limit).map((row) => <Row key={row.problem._id} row={row} tab={tab} />)}
          </ul>
          {rows.length > limit && (
            <button type="button" onClick={() => setLimit(limit + 2 * PAGE)} className="w-full py-3.5 border-t border-line-soft text-sm font-semibold text-muted hover:text-ink hover:bg-fill/60 transition-colors">
              Show more ({rows.length - limit} left)
            </button>
          )}
        </div>
      )}
    </Page>
  );
}
