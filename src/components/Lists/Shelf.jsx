import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { bookStyle, COVER, thickness } from "./look";
import Solid, { Moon } from "./Solid";

const GAP = 3;

// The book that stood open last. Its cover closes while the next one opens, also when the page was left in between.
let lastOpen = null;

/** One list as a book. On the shelf it shows its back; the open one turns and shows its cover. */
function Book({ list, solvedIds, isOpen }) {
  const { _id, name, problems, by, isGuest, isUnknown } = list;
  const count = problems.length;
  const solved = solvedIds ? problems.filter((p) => solvedIds.has(p._id)).length : 0;
  const done = count > 0 && solved === count;
  const progress = isUnknown ? "" : !count ? "Empty" : solvedIds ? `${solved} of ${count}` : String(count);
  const label = isUnknown ? "" : !count ? ", no questions yet" : `, ${solvedIds ? `${progress} solved` : plural(count, "question")}`;
  return (
    <Link
      to={`/list/${_id}`} title={name} aria-current={isOpen ? "page" : undefined} aria-label={name + label} data-open={isOpen || undefined}
      data-done={done || undefined} data-guest={isGuest || undefined} className="ls-book" style={bookStyle(_id, count, count ? solved / count : 0)}
    >
      <Solid id={_id} name={name} by={by} progress={progress} begun={solved > 0 && !done} done={done} />
    </Link>
  );
}

/** Where the middle of a book will be once all books have turned. */
function middleOf(books, openId) {
  let left = 0;
  for (const { _id, problems } of books) {
    const t = thickness(problems.length);
    if (_id === openId) return left + (t * 0.42 + COVER * 0.9) / 2;
    left += t + GAP;
  }
  return 0;
}

/**
 * The lists as books. The thicker a book, the more questions; the bookmark stands where the student is.
 * `end` is what stands behind the last one.
 */
export default function Shelf({ books, openId, solvedIds, end }) {
  const row = useRef(null);
  const [open, setOpen] = useState(lastOpen || openId);
  const [before, setBefore] = useState(false); // are there more books on this side?
  const [after, setAfter] = useState(false);
  const middle = middleOf(books, open);

  useEffect(() => {
    setOpen(openId);
    lastOpen = openId;
  }, [openId]);

  const look = useCallback(() => {
    const { scrollLeft, scrollWidth, clientWidth } = row.current;
    setBefore(scrollLeft > 6);
    setAfter(scrollLeft + clientWidth < scrollWidth - 6);
  }, []);
  const show = useCallback((behavior) => row.current.scrollTo({ left: middle - row.current.clientWidth / 2, behavior }), [middle]);

  // The open book is always in view: at once in the beginning and while the page changes its width, gliding when another one was chosen.
  const shown = useRef(false);
  useLayoutEffect(() => {
    show(shown.current && !lessMotion() ? "smooth" : "instant");
    shown.current = true;
  }, [show]);
  const showNow = useRef(null);
  useEffect(() => {
    showNow.current = show;
  });
  useLayoutEffect(() => {
    let width = row.current.clientWidth;
    const watch = new ResizeObserver(() => {
      if (row.current.clientWidth !== width) showNow.current?.("instant");
      width = row.current.clientWidth;
      look();
    });
    watch.observe(row.current);
    for (const book of row.current.children) watch.observe(book);
    return () => watch.disconnect();
  }, [look, books.length]);

  const slide = (way) => row.current.scrollBy({ left: way * row.current.clientWidth * 0.7, behavior: lessMotion() ? "instant" : "smooth" });

  return (
    <div className="ls-stand">
      <nav ref={row} aria-label="Your lists" onScroll={look} data-before={before || undefined} data-after={after || undefined} className="ls-shelf">
        {books.map((list) => <Book key={list._id} list={list} solvedIds={solvedIds} isOpen={list._id === open} />)}
        {end}
        <Moon />
      </nav>
      {(before || after) && (
        <>
          <button type="button" onClick={() => slide(-1)} disabled={!before} aria-label="Show the lists on the left" className="ls-arrow ls-arrow-left"><ChevronLeft size={20} aria-hidden="true" /></button>
          <button type="button" onClick={() => slide(1)} disabled={!after} aria-label="Show the lists on the right" className="ls-arrow ls-arrow-right"><ChevronRight size={20} aria-hidden="true" /></button>
        </>
      )}
    </div>
  );
}
