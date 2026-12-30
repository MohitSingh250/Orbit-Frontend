import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { levelName } from "../../utils/levels";
import { dateText, daysLeft, idOf, pathOf, ROUND_DAYS, smallPlanet, subjectOf, topicOf } from "./rows";

const [LOW, HIGH] = [22, 28]; // height of a row
const FREE = 6; // height of a day without a problem, at least
const CUT = 4; // rows of a day that has more than there is place for
const MONTH = 30; // no problem comes back later than that
const HEADING = 36;
const BUTTON = 34;

const linesOf = (rows, cut) => (rows.length > cut + 1 ? cut + 1 : rows.length);

/**
 * Where everything stands on the line of the next 30 days: { days: [{ day, y, free, rows, hidden, open }], ticks, row, height, space, rest, long }.
 * `days` is [[day, rows]]. What does not fit into `space` is cut: first long days, then the days at the end.
 */
function layOut(days, space, { all, open }) {
  const sum = (list, cut) => list.reduce((lines, [, rows]) => lines + linesOf(rows, cut), 0);
  const free = (list) => (list.length ? list.at(-1)[0] - list.length : 0);
  const fits = (list, cut, room) => sum(list, cut) * LOW + free(list) * FREE <= room;

  const short = !fits(days, Infinity, space);
  const long = short && (all || days.some(([day]) => open.has(day)));
  let cut = short && !all ? CUT : Infinity;
  let shown = days;
  if (short && !all) {
    while (fits(days, cut + 1, space)) cut++;
    if (!fits(days, cut, space)) {
      shown = days.slice(0, 1);
      while (fits(days.slice(0, shown.length + 1), cut, space - BUTTON)) shown = days.slice(0, shown.length + 1);
    }
  }
  const rest = days.slice(shown.length).reduce((count, [, rows]) => count + rows.length, 0);

  // The rows and the days without a problem share the height, so that the line always ends where the pile does.
  const room = space - (rest || (short && all) ? BUTTON : 0);
  const lines = sum(shown, cut);
  const row = long ? 26 : Math.min(HIGH, Math.max(LOW, (room - free(shown) * FREE) / Math.max(1, lines)));
  const last = shown.at(-1)?.[0] || 0;
  const tail = rest || long ? 0 : Math.min(MONTH - last, Math.max(0, Math.floor((room - lines * row) / FREE) - free(shown)));
  const gap = long ? 9 : Math.max(FREE, Math.min(40, (room - lines * row) / Math.max(1, free(shown) + tail)));

  let y = 0;
  let before = 0;
  const ticks = [];
  const freeDays = (until) => {
    for (let day = before + 1; day < until; day++, y += gap) ticks.push({ day, y: y + gap / 2 });
  };
  const placed = shown.map(([day, rows]) => {
    freeDays(day);
    const kept = open.has(day) || rows.length <= cut + 1 ? rows : rows.slice(0, cut);
    const item = { day, y, free: day - before - 1, rows: kept, hidden: rows.length - kept.length, open: open.has(day) && rows.length > cut + 1 };
    y += (kept.length + (item.hidden || item.open ? 1 : 0)) * row;
    before = day;
    return item;
  });
  freeDays(last + tail + 1);
  return { days: placed, ticks, row, height: long ? y : room, space: room, rest, long };
}

const label = (day, before) => {
  if (day === 1) return "Tomorrow";
  if (day <= 0) return "Today";
  const month = dateText(day, { month: "short" }) !== dateText(before, { month: "short" });
  return dateText(day, { weekday: "short", day: "numeric", ...(month && { month: "short" }) });
};

/** The Mondays among the free days get their date, where there is place for it. */
const mondays = ({ days, ticks, row }) => {
  const taken = days.map(({ y }) => y + row / 2);
  return ticks.filter(({ day, y }) => day > 1 && dateText(day, { weekday: "short" }) === "Mon" && taken.every((other) => Math.abs(other - y) >= 26));
};

const Dots = ({ stage }) => <em aria-hidden="true" title={`${stage} of ${ROUND_DAYS.length} rounds done`}>{ROUND_DAYS.map((days, i) => <u key={days} data-on={i < stage || undefined} />)}</em>;

function Row({ row, y, landing, landed }) {
  const { problem, stage } = row;
  const about = [topicOf(row), levelName(problem.level) || problem.difficulty].filter(Boolean).join(", ");
  return (
    <li data-y={y} data-landing={landing || undefined} data-landed={landed || undefined}>
      <Link to={pathOf(row)} title={about}>
        <img src={smallPlanet(subjectOf(row))} alt="" width="13" height="13" data-goal={idOf(row)} />
        <span>{problem.title}</span><i aria-hidden="true" />
        <span className="sr-only">, {about}, {stage} of {ROUND_DAYS.length} rounds done</span>
        <Dots stage={stage} />
      </Link>
    </li>
  );
}

/** [[day, rows]], the next day first. Those in `fresh` come first on their day, so that one sees them. */
function byDay(rows, fresh) {
  const groups = new Map();
  for (const row of rows) {
    const day = Math.max(0, daysLeft(row));
    groups.set(day, [...(groups.get(day) || []), row]);
  }
  const isFresh = (row) => fresh.includes(idOf(row));
  return [...groups].sort(([a], [b]) => a - b).map(([day, list]) => [day, list.sort((a, b) => isFresh(b) - isFresh(a))]);
}

const RIGHT = ["After a right answer", "After a second one", "After a third one"];
/** As long as nothing is planned: the days on which the first problem of the pile can come back. */
function guesses(stage) {
  const days = [[1, [{ guess: "After a wrong answer", stage: 0 }]]];
  let day = 0;
  for (let next = stage + 1; next < ROUND_DAYS.length && day + ROUND_DAYS[next] <= MONTH; next++) {
    day += ROUND_DAYS[next];
    days.push([day, [{ guess: RIGHT[next - stage - 1], stage: next }]]);
  }
  return days;
}

/**
 * The next 30 days as a piece of an orbit around the pile, as high as the pile. `coming` are ids that are still on their way to
 * their day, `landed` those that arrived just now. `front` is the first card of the pile.
 */
export default function ComingUp({ rows, height, coming, landed, front, note }) {
  const frame = useRef(null);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState(() => new Set());
  const days = byDay(rows, [...coming, ...landed]);
  const guessing = !days.length && front;
  const plan = layOut(guessing ? guesses(front.stage) : days, height - HEADING, { all, open });

  // The line stands still, and what is on it follows it while one scrolls. A date stays in sight as long as its day does.
  const bend = () => {
    const { scrollTop, clientHeight, scrollHeight } = frame.current;
    const half = clientHeight / 2;
    for (const item of frame.current.querySelectorAll("[data-y]")) {
      const y = Number(item.dataset.y);
      const stay = item.dataset.end ? Math.min(Number(item.dataset.end), Math.max(y, scrollTop + Math.min(scrollTop, plan.row) + plan.row / 2)) : y;
      const at = Math.min(clientHeight, Math.max(0, stay - scrollTop));
      item.style.setProperty("--x", (1 - ((at - half) / half) ** 2).toFixed(3));
      if (item.dataset.end) item.style.setProperty("--y", `${stay - y}px`);
    }
    frame.current.style.setProperty("--above", `${Math.min(28, scrollTop)}px`);
    frame.current.style.setProperty("--below", `${Math.min(36, Math.max(0, scrollHeight - clientHeight - scrollTop))}px`);
  };
  useLayoutEffect(bend);

  const toggle = (day) => setOpen((old) => new Set(old.has(day) ? [...old].filter((d) => d !== day) : [...old, day]));
  return (
    <section className="rv-coming" aria-labelledby="rv-coming" style={{ "--space": `${plan.space}px` }}>
      <h2 id="rv-coming">Coming up <span>{rows.length - coming.length}</span></h2>
      <div className="rv-orbit">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M0 0Q200 50 0 100" /></svg>
        <div ref={frame} className="rv-scroll" data-long={plan.long || undefined} onScroll={plan.long ? bend : undefined}>
          {!days.length && !guessing && <p className="rv-none">{note}</p>}
          <ol className="rv-days" style={{ "--days": `${plan.height}px`, "--row": `${plan.row}px` }}>
            {plan.days.map(({ day, y, free, rows: list, hidden, open: opened }, i) => (
              <li key={day} className="rv-day" style={{ top: y, "--free": free }}>
                <time data-y={y + plan.row / 2} data-end={y + (list.length - 0.5) * plan.row}>{label(day, plan.days[i - 1]?.day ?? 0)}</time>
                <ul>
                  {list.map((row, n) => (row.guess
                    ? <li key={row.guess} data-y={y + plan.row / 2} className="rv-guess"><p><s aria-hidden="true" /><span>{row.guess}</span><i aria-hidden="true" /><Dots stage={row.stage} /></p></li>
                    : <Row key={idOf(row)} row={row} y={y + (n + 0.5) * plan.row} landing={coming.includes(idOf(row))} landed={landed.includes(idOf(row))} />
                  ))}
                  {(hidden > 0 || opened) && (
                    <li data-y={y + (list.length + 0.5) * plan.row} className="rv-unfold">
                      <button type="button" aria-expanded={opened} onClick={() => toggle(day)}><s aria-hidden="true" />{opened ? "Show fewer" : `${hidden} more`}<span className="sr-only"> {label(day, 0)}</span></button>
                    </li>
                  )}
                </ul>
              </li>
            ))}
            {plan.ticks.map(({ day, y }) => <i key={day} className="rv-tick" data-y={y} style={{ top: y }} aria-hidden="true" />)}
            {mondays(plan).map(({ day, y }) => <span key={day} className="rv-monday" data-y={y} style={{ top: y }} aria-hidden="true">{label(day, day)}</span>)}
          </ol>
        </div>
      </div>
      {(plan.rest > 0 || (plan.long && all)) && (
        <button type="button" className="rv-all" aria-expanded={all} data-goal="later" onClick={() => { setAll(!all); setOpen(new Set()); frame.current.scrollTop = 0; }}>
          {all ? "Show fewer" : `Show ${plan.rest} more`}
        </button>
      )}
    </section>
  );
}
