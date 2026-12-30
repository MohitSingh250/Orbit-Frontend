import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Note from "./Note";
import { fillPages } from "./pages";
import { LINE } from "./paper";
import { Wide } from "./wide";

const NOTHING = { key: "", sizes: new Map(), wide: new Map() };
const lines = (height) => Math.max(1, Math.ceil((height - 3) / LINE));

/** Reads from the invisible page how many lines every note needs, and where it may be divided. */
function measure(root) {
  // First the formulas that are wider than the text: they get lines of their own.
  const wide = new Map();
  const tooWide = [...root.querySelectorAll(".nb-formula:not([data-wide])")].filter((el) => !el.closest(".nb-table") && el.offsetWidth > el.closest("li, .nb-text").clientWidth);
  for (const el of tooWide) {
    el.dataset.wide = "";
    el.style.padding = "0";
  }
  for (const el of tooWide) wide.set(el.dataset.source, lines(el.offsetHeight));
  for (const el of tooWide) el.style.height = `${wide.get(el.dataset.source) * LINE}px`;

  const sizes = [...root.querySelectorAll("[data-note]")].map((el) => {
    const { top } = el.getBoundingClientRect();
    const rows = lines(el.offsetHeight);
    const title = Math.round(el.querySelector(".nb-text").offsetTop / LINE);
    const solid = new Set([...el.querySelectorAll("thead")].map((head) => Math.round((head.getBoundingClientRect().bottom - top) / LINE)));
    for (const part of el.querySelectorAll("[data-tall], [data-wide], [data-keep]")) {
      const box = part.getBoundingClientRect();
      for (let row = Math.floor((box.top - top + 6) / LINE) + 1; row * LINE < box.bottom - top - 6; row++) solid.add(row);
    }
    const cuts = [];
    for (let row = title + 2; row <= rows - 2; row++) if (!solid.has(row)) cuts.push(row);
    return { rows, title, cuts };
  });
  return { sizes, wide };
}

/**
 * Divides the notes into pages by their real height on the paper. `ruler` has to be rendered inside the book: it is an
 * invisible page with the notes that are not measured yet. `pages` is null until everything is known for the first time.
 */
export default function usePages(notes) {
  const root = useRef(null);
  const kept = useRef(null);
  const [paper, setPaper] = useState(null);
  const [fonts, setFonts] = useState(0);
  const [known, setKnown] = useState(NOTHING);
  const [ready, setReady] = useState(false);

  // The size of a page. While the side panel moves, the pages wait until it stands still.
  useLayoutEffect(() => {
    const box = root.current.querySelector(".nb-notes");
    let timer;
    const read = () => setPaper((old) => {
      const { clientWidth: width, clientHeight: height } = root.current;
      const next = { width, height, start: box.offsetTop, room: Math.floor(box.clientHeight / LINE) - 1 };
      return old && Object.keys(next).every((name) => old[name] === next[name]) ? old : next;
    });
    read();
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(read, 90);
    });
    observer.observe(box);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  // The letters of the formulas are loaded when the first formula is there, and are not as wide as the ones before.
  useLayoutEffect(() => {
    const again = () => setFonts((count) => count + 1);
    document.fonts.addEventListener("loadingdone", again);
    return () => document.fonts.removeEventListener("loadingdone", again);
  }, []);

  const key = `${paper?.width} ${fonts}`;
  const { sizes, wide } = known.key === key ? known : NOTHING;
  const missing = useMemo(() => (paper && notes ? notes.filter((note) => !sizes.has(note)) : []), [paper, notes, sizes]);

  useLayoutEffect(() => {
    if (!missing.length) return;
    const found = measure(root.current);
    setKnown({ key, sizes: new Map([...sizes, ...missing.map((note, i) => [note, found.sizes[i]])]), wide: new Map([...wide, ...found.wide]) });
  }, [missing, key, sizes, wide]);

  const pages = useMemo(() => (paper && notes && !missing.length ? fillPages(notes, sizes, paper.room) : null), [paper, notes, missing, sizes]);
  if (pages) kept.current = pages;

  const measured = Boolean(kept.current);
  useEffect(() => {
    if (!measured) return undefined;
    let active = true;
    const show = () => active && setReady(true);
    document.fonts.ready.then(show);
    const timer = setTimeout(show, 700);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [measured]);

  const ruler = (
    <div ref={root} className="nb-paper nb-page nb-right nb-ruler" aria-hidden="true" inert>
      <div className="nb-notes">
        <Wide.Provider value={wide}>
          {missing.map((note) => <Note key={note.problemId} piece={{ note, from: 0, ends: true }} />)}
        </Wide.Provider>
      </div>
    </div>
  );
  return { pages: ready ? kept.current : null, paper, wide, ruler };
}
