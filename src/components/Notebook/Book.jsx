import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Skeleton from "../ui/Skeleton";
import Below from "./Below";
import Contents from "./Contents";
import Leaf from "./Leaf";
import Sheet, { Paper } from "./Sheet";
import { pageOf, spotOf } from "./pages";
import usePages from "./usePages";
import useSingle from "./useSingle";
import useTurn from "./useTurn";
import { Wide } from "./wide";

let lastPlace = null; // The notebook opens where it was closed.

const bars = (widths) => widths.map((width, i) => <span key={i} style={{ width: `${width}%` }} className="nb-bar"><Skeleton className="h-3.5 w-full" /></span>);

/** The open book while the notes are on their way. */
const Waiting = ({ paper, single }) => (
  <>
    <div className={`nb-page ${single ? "nb-right" : "nb-left"}`} role="status">
      <span className="sr-only">Loading</span>
      <div className="nb-paper nb-contents" style={{ "--row": `${single ? 40 : 30}px` }}>
        <header>
          <div><h1>Notebook</h1><p className="h-[21px]"><Skeleton className="translate-y-1 h-3.5 w-32" /></p></div>
          <div className="nb-search"><Skeleton className="my-[9px] h-3.5 w-full" /></div>
        </header>
        <div className="nb-list">{bars([34, 78, 92, 64, 86, 28, 90, 70, 82])}</div>
      </div>
    </div>
    {!single && (
      <div className="nb-page nb-right" aria-hidden="true">
        <div className="nb-paper"><Paper paper={paper} /><div className="nb-notes">{bars([24, 46, 88, 70, 0, 52, 92, 60, 0, 40, 84])}</div></div>
      </div>
    )}
  </>
);

/** The notes as an open notebook: the contents on the left, the notes on the right. A small screen shows one of them. */
export default function Book({ notes, found, words, search, setSearch, edit }) {
  const frame = useRef(null);
  const book = useRef(null);
  const scrolled = useRef(0); // how far the contents are scrolled
  const single = useSingle(frame);
  const { pages, paper, wide, ruler } = usePages(notes);

  // A place is a line of a note: { id, from }. With `contents` it is the page before the first one, which only a small screen has.
  const [place, setPlace] = useState(lastPlace || { contents: true });
  useEffect(() => {
    lastPlace = place;
  }, [place]);

  const find = (there) => (single && there.contents ? -1 : pageOf(pages, there));
  const { page, moving, onward, draw, open, openPage, edge, swipe } = useTurn({ pages, single, place, pageOf: find, placeOf: (at) => (at < 0 ? { ...place, contents: true } : spotOf(pages[at])), onArrive: setPlace });
  const goal = moving && !moving.hand ? moving.to : page;

  const numbers = useMemo(() => {
    const all = new Map();
    pages?.forEach((pieces, i) => pieces.forEach(({ note, from }) => { if (!from) all.set(note.problemId, i); }));
    return all;
  }, [pages]);
  const subjects = useMemo(() => {
    const counts = new Map();
    for (const { subject } of notes || []) if (subject) counts.set(subject, (counts.get(subject) || 0) + 1);
    return [...counts];
  }, [notes]);

  const remove = (note) => edit.remove(note, () => {
    book.current?.focus({ preventScroll: true });
    setPlace((now) => {
      if (now.id !== note.problemId) return now;
      // The next one on the same page, or else the one after it
      const at = notes.indexOf(note);
      const near = pages[page]?.find((piece) => piece.note !== note)?.note || notes[at + 1] || notes[at - 1];
      return { id: near?.problemId, from: 0 };
    });
  });

  const start = (note, from) => {
    setPlace({ id: note.problemId, from });
    edit.start(note);
  };

  const latest = useRef({});
  latest.current = { open, openPage, goal, found, single };
  // The search turns to the first note that has the words.
  useEffect(() => {
    if (!words) return undefined;
    const timer = setTimeout(() => {
      const now = latest.current;
      if (!now.single && now.found?.length) now.open({ id: now.found[0].problemId, from: 0 });
    }, 260);
    return () => clearTimeout(timer);
  }, [words]);
  const nextFound = () => {
    const next = page < 0 ? 0 : (found.findIndex((one) => one.problemId === place.id) + 1) % found.length;
    const note = found[next];
    if (note) open({ id: note.problemId, from: 0 });
  };

  useEffect(() => {
    const onKey = (e) => {
      const way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!way || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest?.("input, textarea, select, [role=dialog], [role=menu]")) return;
      latest.current.openPage(latest.current.goal + way);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // On a small screen the button that was pressed is gone with its page.
  const before = useRef(page);
  useEffect(() => {
    if (single && before.current !== page && document.activeElement === document.body) book.current.focus({ preventScroll: true });
    before.current = page;
  }, [single, page]);

  const onScroll = useCallback((top) => {
    scrolled.current = top;
  }, []);

  // While a page is in the air: what lies under it on the right, and what is printed on its front.
  const [under, front] = !moving ? [page, page] : onward ? [moving.to, moving.from] : [moving.from, moving.to];
  const chosen = (at) => (moving && at === moving.to ? moving.place.id : place.id || pages[0][0].note.problemId);
  const contents = (at, live) => (
    <Contents
      notes={found} count={notes.length} pages={pages.length} numbers={numbers} chosen={chosen(at)} open={at} words={words} search={search} row={single ? 40 : 30}
      {...(live ? { setSearch, onNext: nextFound, onScroll, onOpen: (note) => open({ id: note.problemId, from: 0 }) } : { top: scrolled.current })}
    />
  );
  const sheet = (at, live) => (at < 0 ? contents(at, live) : (
    <Sheet page={pages[at]} number={at + 1} last={pages.length} paper={paper} words={words} chosen={chosen(at)} edit={live ? { ...edit, start, remove } : undefined} onNext={() => openPage(at + 1)} />
  ));

  return (
    <Wide.Provider value={wide}>
      <main ref={frame} className="nb">
        <div ref={book} className="nb-book" tabIndex={-1} {...swipe}>
          {ruler}
          {!pages && <Waiting paper={paper} single={single} />}
          {pages && single && under >= 0 && <h1 className="sr-only">Notebook</h1>}
          {pages && !single && <div className="nb-page nb-left">{contents(front, true)}</div>}
          {pages && <div key={under} className="nb-page nb-right">{sheet(under, true)}</div>}
          {moving && <Leaf draw={draw} front={sheet(front)} back={single ? null : contents(under)} />}
          {pages && !single && page < pages.length - 1 && <div className="nb-edge nb-edge-right" aria-hidden="true" {...edge(1)} />}
          {pages && !single && page > 0 && <div className="nb-edge nb-edge-left" aria-hidden="true" {...edge(-1)} />}
          {pages && (
            <Below
              subjects={subjects} subject={goal < 0 ? undefined : notes.find((note) => note.problemId === chosen(goal))?.subject} page={goal} count={pages.length} single={single}
              onSubject={(name) => open({ id: notes.find((note) => note.subject === name).problemId, from: 0 })} onPage={openPage}
            />
          )}
        </div>
      </main>
    </Wide.Provider>
  );
}
