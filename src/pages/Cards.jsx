import { useContext } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import EmptyState from "../components/EmptyState";
import Bar from "../components/ui/Bar";
import OrbitArt from "../components/ui/OrbitArt";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import Tabs from "../components/ui/Tabs";
import { AuthContext } from "../context/AuthContext";
import useLoaded from "../hooks/useLoaded";
import { CARD_STATES, cardCounts } from "../utils/cards";
import { daysUntil } from "../utils/day";
import { plural } from "../utils/format";
import { subjectStyle } from "../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const sum = (chapters, name) => chapters.reduce((total, c) => total + c[name], 0);

function Today({ data }) {
  const { due, fresh, nextAt, chapters } = data;
  const [total, learned] = [sum(chapters, "total"), sum(chapters, "learned")];
  const begun = total > sum(chapters, "fresh");
  const waiting = due + fresh;
  const text = waiting
    ? [due > 0 && `${due} due`, fresh > 0 && `${fresh} new`].filter(Boolean).join(", ")
    : nextAt ? `The next ones come back ${daysUntil(nextAt).toLowerCase()}. You can also begin another chapter.` : "Choose a chapter below. After that, its cards come back here on the right days.";
  return (
    <section aria-label="Today" className="card relative overflow-hidden p-5 sm:p-7 grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-end">
      <OrbitArt seed={1} />
      <div>
        <h2 className="text-[24px] sm:text-[28px] leading-tight">{waiting ? `${plural(waiting, "card")} for today` : begun ? "Nothing more for today" : "Begin with one chapter"}</h2>
        <p className="mt-1.5 max-w-[46ch] text-muted">{text}</p>
        {waiting > 0 && <Link to="/cards/today" className="btn btn-primary min-h-[44px] mt-5">Start <ArrowRight size={16} /></Link>}
      </div>
      {begun && (
        <div className="md:pr-20">
          <p className="mb-2 flex justify-between text-sm"><span className="font-medium">Learned</span><span className="text-muted tabular-nums">{learned} of {total}</span></p>
          <Bar value={learned / total} color="var(--color-success)" label={`${learned} of ${total} cards learned`} />
        </div>
      )}
    </section>
  );
}

function Visitor() {
  const from = { from: "/cards" };
  return (
    <section className="card relative overflow-hidden p-5 sm:p-7">
      <OrbitArt seed={1} />
      <h2 className="text-lg pr-14">Try any chapter now</h2>
      <p className="mt-1.5 max-w-[56ch] text-muted">With a free account, Orbit remembers which cards you knew and brings each one back on its day.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link to="/signup" state={from} className="btn btn-primary min-h-[44px]">Create free account</Link>
        <Link to="/login" state={from} className="btn btn-secondary min-h-[44px]">Sign in</Link>
      </div>
    </section>
  );
}

/** The cards of a chapter as small cards, coloured by where they stand. */
function Pips({ chapter }) {
  const counts = cardCounts(chapter);
  const text = CARD_STATES.filter(([id]) => counts[id]).map(([id, label]) => `${counts[id]} ${label.toLowerCase()}`).join(", ");
  return (
    <span role="img" aria-label={text} title={text} className="flex flex-wrap gap-1">
      {CARD_STATES.flatMap(([id, , look]) => Array.from({ length: counts[id] }, (_, i) => <i key={`${id}${i}`} className={`w-2.5 h-3.5 rounded-[3px] border-[1.5px] ${look}`} />))}
    </span>
  );
}

function Deck({ chapter }) {
  const { id, name, total, due } = chapter;
  return (
    <li>
      <Link to={`/cards/${id}`} className="card card-link h-full flex flex-col p-4 sm:p-5">
        <span className="flex items-start justify-between gap-3">
          <span className="font-semibold leading-snug text-balance">{name}</span>
          {due > 0 && <span className="shrink-0 h-6 px-2.5 rounded-full bg-brand text-brand-ink text-xs font-bold flex items-center">{due} due</span>}
        </span>
        <span className="mt-0.5 mb-4 text-[13px] text-muted">{plural(total, "card")}</span>
        <span className="mt-auto"><Pips chapter={chapter} /></span>
      </Link>
    </li>
  );
}

/** Formula cards: one deck for every chapter, and the cards that are due today. */
export default function Cards() {
  const { user, loading } = useContext(AuthContext);
  const [params, setParams] = useSearchParams();
  const { data, error } = useLoaded("/cards");
  if (error) return <EmptyState title="The cards did not load" text={error} />;
  if (!data || loading) return <PageSkeleton />;

  const subject = SUBJECTS.find((name) => name.toLowerCase() === params.get("subject")) || SUBJECTS[0];
  const of = (name) => data.chapters.filter((c) => c.subject === name);
  return (
    <Page
      title="Formula cards"
      description="Read the front, say the formula, and turn the card. A forgotten one comes back tomorrow. One you knew comes back after 3, 7, 15 and 30 days."
    >
      {user ? <Today data={data} /> : <Visitor />}
      <div className="mt-8 border-b border-line">
        <Tabs
          className="-ml-3" label="Subject" active={subject} onChange={(name) => setParams({ subject: name.toLowerCase() }, { replace: true })}
          tabs={SUBJECTS.map((name) => [name, name, subjectStyle(name).Icon, sum(of(name), "due")])}
        />
      </div>
      {user && (
        <ul aria-label="What the colours mean" className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted">
          {CARD_STATES.map(([id, label, look]) => <li key={id} className="flex items-center gap-2"><i aria-hidden="true" className={`w-2.5 h-3.5 rounded-[3px] border-[1.5px] ${look}`} /> {label}</li>)}
        </ul>
      )}
      <ul key={subject} className="stagger mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {of(subject).map((chapter) => <Deck key={chapter.id} chapter={chapter} />)}
      </ul>
    </Page>
  );
}
