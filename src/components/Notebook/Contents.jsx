import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { Search } from "lucide-react";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { look } from "./look";
import Marked from "./Marked";

const MANY = 24; // from here on the topics have names too
const FEW = 6; // up to here empty lines wait for the next notes

/** The notes as [subject, [topic, notes][]][]. Few notes need no names of topics. */
function group(notes, topics) {
  const list = [];
  for (const note of notes) {
    if (list.at(-1)?.[0] !== note.subject) list.push([note.subject, []]);
    const parts = list.at(-1)[1];
    const topic = topics ? note.topic : "";
    if (!parts.length || parts.at(-1)[0] !== topic) parts.push([topic, []]);
    parts.at(-1)[1].push(note);
  }
  return list;
}

const Head = ({ count, pages, found, words, search, setSearch, onSubmit }) => (
  <header>
    <div>
      <h1>Notebook</h1>
      <p aria-live="polite">{words ? `${found} of ${plural(count, "note")}` : `${plural(count, "note")} on ${plural(pages, "page")}`}</p>
    </div>
    {count > 3 && (
      <form role="search" className="nb-search" onSubmit={onSubmit}>
        <Search size={15} aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => setSearch?.(e.target.value)} placeholder="Search your notes" aria-label="Search your notes" />
      </form>
    )}
  </header>
);

/**
 * What is in the notebook, and on which page. `numbers` knows the page of every note.
 * `row` is the height of a line. A copy on a turning page has no `onOpen`: it draws only the lines that can be seen when the list is moved by `top`.
 */
export default function Contents({ notes, count, pages, numbers, chosen, open, words, search, setSearch, onOpen, onNext, onScroll, top, row }) {
  const list = useRef(null);
  const live = Boolean(onOpen);

  // A soft edge where the list goes on
  const shade = useCallback(() => {
    const { scrollTop, scrollHeight, clientHeight, dataset } = list.current;
    dataset.up = scrollTop > 4;
    dataset.down = scrollTop + clientHeight < scrollHeight - 4;
    onScroll(scrollTop);
  }, [onScroll]);
  useLayoutEffect(() => {
    if (!live) return undefined;
    const observer = new ResizeObserver(shade);
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [live, shade]);
  useLayoutEffect(() => {
    if (live) shade();
  }, [live, shade, notes]);

  // The chosen note stays in sight.
  const calm = useRef(true);
  useEffect(() => {
    const line = live && list.current.querySelector("[aria-current]");
    const behavior = calm.current || lessMotion() ? "auto" : "smooth";
    calm.current = false;
    if (!line) return;
    const at = line.getBoundingClientRect().top - list.current.getBoundingClientRect().top;
    if (at > 20 && at < list.current.clientHeight - 60) return;
    list.current.scrollTo({ top: list.current.scrollTop + at - list.current.clientHeight / 3, behavior });
  }, [live, chosen, words]);

  let y = 0;
  const hidden = (height) => {
    y += height;
    return !live && (y < top - 60 || y > top + 900);
  };
  return (
    <div className="nb-paper nb-contents" style={{ "--row": `${row}px` }}>
      <Head count={count} pages={pages} found={notes.length} words={words} search={search} setSearch={setSearch} onSubmit={(e) => { e.preventDefault(); onNext(); }} />
      <div ref={list} className="nb-list" onScroll={live ? shade : undefined} data-moved={live ? undefined : ""} style={live ? undefined : { "--moved": `${-top}px` }}>
        {words && !notes.length && <p className="nb-none">None of your notes has &quot;{search.trim()}&quot; in it.</p>}
        {group(notes, count > MANY).map(([subject, parts], i) => {
          const { color, Icon } = look(subject);
          y += i ? row + 20 : row;
          return (
            <section key={subject}>
              <h2><Icon size={16} style={{ color }} aria-hidden="true" />{subject || "All notes"}</h2>
              {parts.map(([topic, own]) => {
                if (topic) y += row;
                return (
                  <div key={topic}>
                    {topic && <h3 title={topic}><Marked text={topic} words={words} /></h3>}
                    <ul>
                      {own.map((note) => (hidden(row) ? <li key={note.problemId} /> : (
                        <li key={note.problemId}>
                          <button type="button" onClick={() => onOpen?.(note)} aria-current={note.problemId === chosen ? "true" : undefined} data-open={numbers.get(note.problemId) === open || undefined}>
                            <span title={note.problemTitle}><Marked text={note.problemTitle} words={words} /></span>
                            <i aria-hidden="true" />
                            <b><span className="sr-only">Page </span>{numbers.get(note.problemId) + 1}</b>
                          </button>
                        </li>
                      )))}
                    </ul>
                  </div>
                );
              })}
            </section>
          );
        })}
        {count < FEW && !words && Array.from({ length: FEW - count }, (_, i) => <p key={i} className="nb-free" aria-hidden="true" />)}
      </div>
    </div>
  );
}
