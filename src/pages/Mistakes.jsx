import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { RotateCcw } from "lucide-react";
import EmptyState from "../components/EmptyState";
import { costs, idOf, LINES, rank, reasonOf, stonesOf } from "../components/Mistakes/log";
import ReasonLines, { Columns } from "../components/Mistakes/ReasonLines";
import ReasonPanel from "../components/Mistakes/ReasonPanel";
import Ring from "../components/Mistakes/Ring";
import Sorter from "../components/Mistakes/Sorter";
import useMistakeLog from "../components/Mistakes/useMistakeLog";
import Count from "../components/ui/Count";
import Page from "../components/ui/Page";
import Skeleton from "../components/ui/Skeleton";
import { plural } from "../utils/format";
import { REASON_LIST } from "../utils/mistakes";
import "../components/Mistakes/mistakes.css";

const MOST_ITEMS = 300; // The server sends the last ones only
const DOUBLE_CLICK = 350; // Milliseconds
const EMPTY_RING = REASON_LIST.map(({ id }) => ({ id, stones: 0, slots: 8, on: false }));

/** The two halves of the page: the ring with its heading, and the list beside it. */
function Frame({ text, legend, ring, children, label }) {
  return (
    <Page width="wide">
      <div className="mk-log">
        <div className="mk-page">
          <section className="mk-stage" aria-label="Mistake log">
            <header>
              <h1>Mistake log</h1>
              {text}
              {legend}
            </header>
            {ring}
          </section>
          <section className="mk-side" aria-label={label}>{children}</section>
        </div>
      </div>
    </Page>
  );
}

/** What the stones are, in the words and in the pictures of the ring. */
function Legend({ unit, about, inMarks, chosen }) {
  return (
    <ul className="mk-legend">
      <li><img src="/space/mistakes-stone.webp" alt="" width="28" height="24" />1 stone = {about && "about "}{plural(unit, inMarks ? "mark" : "question")}</li>
      {chosen && <li><img src="/space/mistakes-stone-lit.webp" alt="" width="28" height="24" />{LINES[chosen].label}</li>}
    </ul>
  );
}

function Loading() {
  return (
    <Frame
      label="Loading" text={<Skeleton className="mt-3 h-4 w-80 max-w-full" />} legend={<Skeleton className="mt-4 h-4 w-28" />}
      ring={<div className="mk-ring" role="status"><span className="sr-only">Loading</span><span className="mk-ghost skeleton" /></div>}
    >
      <Skeleton className="mt-1 mb-4 h-6 w-48" />
      {REASON_LIST.map(({ id }, i) => <div key={id} className="mk-line"><Skeleton className="h-5 w-5 !rounded-full" /><Skeleton className={`h-4 ${["w-2/5", "w-1/2", "w-1/3"][i % 3]}`} /><Skeleton className="ml-auto h-4 w-16" /></div>)}
    </Frame>
  );
}

/** Nothing went wrong yet: the ring is empty, and the list says what will be in it. */
function Nothing() {
  return (
    <Frame
      label="Reasons" text={<p>A question you get wrong is kept here. You say why, and see what to change.</p>}
      ring={(
        <Ring parts={EMPTY_RING} notes={{}} chosen={null} onNear={() => {}} onPick={() => {}}>
          <div className="mk-sentence">
            <p className="mk-first">No mistakes yet</p>
            <p>The first one is the first stone.</p>
            <Link to="/practice" className="btn btn-primary">Start practising</Link>
          </div>
        </Ring>
      )}
    >
      <header className="mk-head"><h2>What can go wrong, and what helps</h2></header>
      <ul className="mk-helps">
        {REASON_LIST.map(({ id, Icon, label, tip }) => <li key={id}><Icon size={19} aria-hidden="true" /><h3>{label}</h3><p>{tip}</p></li>)}
      </ul>
    </Frame>
  );
}

function Log({ data, setReason }) {
  const { items, contests } = data;
  const [params, setParams] = useSearchParams();
  const [{ order, start }, setRank] = useState(() => rank(costs(data))); // Keeps its order while questions change their reason
  const [sorting, setSorting] = useState(false);
  const [later, setLater] = useState([]); // Problem ids that were put off
  const [last, setLast] = useState(null); // The question that was sorted last, and its reason
  const [near, setNear] = useState(null);
  const [mend, setMend] = useState(false);

  // The open line (`chosen` below) and its filters are in the address, so the way back from a question leads to the same place.
  const chapter = params.get("chapter") || "";
  const left = params.has("unsolved");
  const show = (reason, { chapter: inChapter, left: open } = {}) => {
    setMend(false);
    setParams({ reason: reason || "", ...(inChapter && { chapter: inChapter }), ...(open && { unsolved: "" }) }, { replace: true });
  };

  const cost = useMemo(() => costs({ items, contests }), [items, contests]);
  const { inMarks, total, of } = cost;
  const open = items.filter((i) => !i.reason).sort((a, b) => later.indexOf(idOf(a)) - later.indexOf(idOf(b)));
  const unsorted = open.length > 0 || of.none.marks > 0;
  const lines = order.includes("none") || !unsorted ? order : [...order, "none"];
  const filled = (id) => of[id]?.questions > 0;
  const asked = params.get("reason");
  const chosen = asked === "" ? null : [asked, start, ...lines].find(filled);
  const round = lines.join();
  const { unit, about, parts } = useMemo(() => stonesOf(round.split(","), of), [round, of]);

  const word = inMarks ? "mark" : "question";
  const ofLine = (id) => (id === "all" ? items : items.filter((i) => reasonOf(i) === id));
  const change = async (item, reason) => {
    if (await setReason(item, reason)) toast.success(`Now under ${LINES[reason || "none"].label}`);
  };

  // After sorting the keyboard goes on at the list.
  const heading = useRef(null);
  const sorted = useRef(false);
  useEffect(() => {
    if (sorted.current && !sorting) heading.current.focus({ preventScroll: true });
    sorted.current = sorting;
  }, [sorting]);

  const openSorter = () => {
    setNear(null);
    setLast(null);
    setSorting(true);
  };
  const closeSorter = () => {
    setNear(null);
    setSorting(false);
    const fresh = rank(cost);
    setRank(fresh);
    show(fresh.start);
  };
  const answered = useRef(0);
  const answer = async (reason) => {
    const [item] = open;
    if (!item || Date.now() - answered.current < DOUBLE_CLICK) return; // The second click would answer a question that nobody has read
    answered.current = Date.now();
    const now = { item, reason };
    setLast(now);
    if (!(await setReason(item, reason))) setLast((old) => (old === now ? null : old));
  };
  const undo = () => {
    setReason({ ...last.item, reason: last.reason }, null);
    setLater(later.filter((id) => id !== idOf(last.item)));
    setLast(null);
  };
  const putOff = () => {
    const id = idOf(open[0]);
    setLater([...later.filter((other) => other !== id), id]);
  };
  const pick = (id) => {
    if (sorting) answer(id);
    else show(id);
  };

  const solved = items.filter((i) => i.solved).length;
  const words = sorting || !chosen || chosen === "all" ? null : LINES[chosen];
  const startWords = start === "none" ? "Start here, most have no reason yet" : of[start]?.value < 2 ? "Start here" : inMarks ? "Start here, it costs the most" : "Start here, it happens most";
  return (
    <Frame
      label={sorting ? "Sort your mistakes" : "Reasons"}
      text={(
        <p>
          {inMarks ? `Wrong answers cost you ${plural(total, "mark")} in your last ${contests.contests === 1 ? "contest" : `${contests.contests} contests`}.`
            : `${items.length < MOST_ITEMS ? `${plural(items.length, "question")} went wrong` : `These are the last ${MOST_ITEMS} questions that went wrong`}${solved ? `, and ${solved} of them ${solved === 1 ? "is" : "are"} solved since` : ""}.`}
        </p>
      )}
      legend={<Legend unit={unit} about={about} inMarks={inMarks} chosen={words && chosen} />}
      ring={(
        <Ring
          parts={parts.map((p) => ({ ...p, dull: p.id === "none", on: sorting ? p.id !== "none" : of[p.id].questions > 0 })).reverse()}
          notes={Object.fromEntries(lines.map((id) => [id, of[id].value > 0 && plural(of[id].value, word)]))}
          chosen={words && chosen} sorting={sorting} near={near} mend={mend} toss={last} onNear={setNear} onPick={pick}
        >
          {sorting ? (
            <div className="mk-sentence">
              <p><b><Count value={open.length} /></b></p>
              <p>{open.length === 1 ? "question" : "questions"} without a reason</p>
            </div>
          ) : (
            <div className="mk-sentence">
              <p><b><Count value={words ? of[chosen].value : total} /></b>{words && <span> of {total}</span>}</p>
              <p key={chosen}>
                {inMarks ? "marks lost" : total === 1 ? "question went wrong" : "questions went wrong"} {words && <em>{words.because}</em>}
                {!words && inMarks && `in your last ${contests.contests === 1 ? "contest" : `${contests.contests} contests`}`}
              </p>
              {open.length > 0 && chosen !== "none" && <button type="button" className="btn btn-sm btn-secondary" onClick={openSorter}>Sort {open.length} without a reason</button>}
            </div>
          )}
        </Ring>
      )}
    >
      {sorting ? (
        <Sorter open={open} last={last} onLater={putOff} onUndo={undo} onClose={closeSorter}>
          <ReasonLines order={order} costs={cost} near={near} onNear={setNear} onAnswer={answer} />
        </Sorter>
      ) : (
        <>
          <header className="mk-head"><h2 ref={heading} tabIndex={-1}>{inMarks ? "Why you lose marks" : "Why your answers go wrong"}</h2><Columns inMarks={inMarks} /></header>
          <ReasonLines
            order={lines} costs={cost} chosen={chosen} near={near} onNear={setNear} onChoose={show}
            start={filled(start) && [start, startWords]}
            panel={(id) => <ReasonPanel id={id} items={ofLine(id)} chapter={chapter} left={left} onFilter={(filters) => show(id, filters)} onReason={change} onSort={openSorter} onMend={setMend} />}
          />
        </>
      )}
    </Frame>
  );
}

export default function Mistakes() {
  const { data, error, reload, setReason } = useMistakeLog();
  if (error) return <EmptyState title="Your mistake log did not load" text={error}><button type="button" onClick={reload} className="btn btn-secondary"><RotateCcw size={16} aria-hidden="true" /> Try again</button></EmptyState>;
  if (!data) return <Loading />;
  return data.items.length ? <Log data={data} setReason={setReason} /> : <Nothing />;
}
