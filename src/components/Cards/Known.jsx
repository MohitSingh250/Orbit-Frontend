const DAYS = [3, 7, 15, 30, null]; // what comes after 0, 1, 2, 3 and 4 times

/** One hole in the paper for each time in a row that a card was known. After five it is learned. */
export default function Known({ days }) {
  const times = DAYS.indexOf(days);
  if (times < 0) return null;
  return (
    <span className="fc-holes">
      <span className="sr-only">Known {times} of 5 times</span>
      {DAYS.map((_, i) => <i key={i} aria-hidden="true" data-full={i < times || undefined} />)}
    </span>
  );
}
