import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { lessMotion } from "../../utils/motion";
import Level from "../ui/Level";
import { dateText, daysLeft, EDGE, HOPS, idOf, LANDINGS, lookOf, nextStrips, onDay, pathOf, planetOf, ROUND_DAYS, STRIP, topicOf } from "./rows";

const GONE_MS = 230;

/** Rounds done and the next one, as small hops. */
function Hops({ stage }) {
  const [WIDTH, FLOOR] = [270, 25];
  const state = (i) => (i < stage ? "done" : i === stage ? "now" : undefined);
  const at = (share) => (share / LANDINGS[4]) * WIDTH;
  return (
    <svg viewBox={`-6 0 ${WIDTH + 12} ${FLOOR + 21}`} fill="none" role="img" aria-label={`${stage} of ${ROUND_DAYS.length} rounds done`} className="rv-hops">
      {HOPS.map((hop, i) => <path key={hop} d={`M${at(LANDINGS[i] - hop)} ${FLOOR}q${at(hop) / 2} ${-hop * 160} ${at(hop)} 0`} data-state={state(i)} />)}
      <circle cx="0" cy={FLOOR} r="2.5" className="rv-hop-start" />
      {LANDINGS.map((share, i) => (
        <g key={share} data-state={state(i)}>
          <circle cx={at(share)} cy={FLOOR} r={i === stage ? 5.5 : 4} />
          <text x={at(share)} y={FLOOR + 18} textAnchor={i === 4 ? "end" : "middle"} dx={i === 4 ? 5 : 0}>{i === 4 ? "30 days" : ROUND_DAYS[i]}</text>
        </g>
      ))}
    </svg>
  );
}

/** What became of a problem that was answered since the last visit. */
const outcome = ({ row, next }) => (next ? `${next.stage > row.stage ? "Right" : "Not right yet"}. It comes back ${onDay(daysLeft(next), "short")}.` : "Right again. It leaves the list.");

function Face({ row, answered, alone, onLater }) {
  const { problem, variant } = row;
  const stage = answered ? (answered.next?.stage ?? ROUND_DAYS.length) : row.stage;
  const { Icon, color, name } = lookOf(row);
  const days = daysLeft(row);
  const next = ROUND_DAYS[stage + 1];
  const topic = [name, topicOf(row)].filter(Boolean).join(", ");
  return (
    <div className="rv-face">
      <p className="rv-topic" title={topic}>{Icon && <Icon size={16} style={{ color }} aria-hidden="true" />}<span>{topic}</span></p>
      <h2 data-long={problem.title.length > 34 || undefined} title={problem.title.length > 60 ? problem.title : undefined}>{problem.title}</h2>
      <p className="rv-facts">
        <Level problem={problem} full />
        {variant && <span>New numbers</span>}
        {days < 0 && <span>Since {days === -1 ? "yesterday" : dateText(days, { day: "numeric", month: "short" })}</span>}
      </p>
      <p className="rv-round">
        <b>{stage < ROUND_DAYS.length ? `Round ${stage + 1} of ${ROUND_DAYS.length}` : `All ${ROUND_DAYS.length} rounds done`}</b>
        {!answered && <span> {next ? `If right, back in ${next} days` : "If right, off the list"}</span>}
      </p>
      <Hops stage={stage} />
      {answered ? <p className="rv-outcome">{outcome(answered)}</p> : (
        <div className="rv-actions">
          <Link to={pathOf(row)} aria-label={`Start ${problem.title}`} className="btn btn-primary">Start <ArrowRight size={16} /></Link>
          {!alone && <button type="button" className="btn btn-ghost" onClick={onLater}>Later</button>}
        </div>
      )}
    </div>
  );
}

/** The cards lean a little to the mouse, those behind more than those in front. */
const lean = (e) => {
  if (e.pointerType !== "mouse" || lessMotion()) return;
  const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--px", ((e.clientX - left) / width - 0.5).toFixed(3));
  e.currentTarget.style.setProperty("--py", ((e.clientY - top) / height - 0.5).toFixed(3));
};
const rest = (e) => ["--px", "--py"].forEach((name) => e.currentTarget.style.setProperty(name, 0));

const frameOf = (height, strips, more) => ({ "--strip": `${STRIP}px`, "--strips": strips, "--front": `${height - strips * STRIP - (more ? EDGE : 0)}px` });

/** The problems of today, the first one in front. `onOrder` gets a function that puts all ids of today in a new order. */
export default function Pile({ rows, height, most, answered, onOrder }) {
  const box = useRef(null);
  const focusNext = useRef("");
  const timer = useRef(0);
  const [leaving, setLeaving] = useState(null);
  const ids = rows.map(idOf);
  const strips = Math.min(most, rows.length - 1);
  const more = rows.length - 1 - strips;

  useEffect(() => () => clearTimeout(timer.current), []);
  // The button that was used is gone when another card is in front, so the focus goes on to the same place there.
  useEffect(() => {
    if (focusNext.current) box.current.querySelector(focusNext.current)?.focus({ preventScroll: true });
    focusNext.current = "";
  }, [ids[0]]); // eslint-disable-line react-hooks/exhaustive-deps

  const later = () => {
    if (leaving) return;
    setLeaving(ids[0]);
    timer.current = setTimeout(() => {
      focusNext.current = ".rv-actions button";
      setLeaving(null);
      onOrder((all) => [...all.filter((id) => id !== ids[0]), ids[0]]);
    }, lessMotion() ? 0 : GONE_MS);
  };
  const toFront = (id) => {
    focusNext.current = ".rv-actions a";
    onOrder((all) => [id, ...all.filter((other) => other !== id)]);
  };
  const leaf = (count) => onOrder((all) => [...ids.slice(count), ...ids.slice(0, count), ...all.filter((id) => !ids.includes(id))]);

  return (
    <div ref={box} role="group" aria-label="Due today" className="rv-pile" style={frameOf(height, strips, more)} onPointerMove={lean} onPointerLeave={rest}>
      {more > 0 && (
        <div className="rv-more">
          <i aria-hidden="true" /><i aria-hidden="true" />
          <p><span>{more} more</span>
            <button type="button" className="tap" aria-label="Cards before these" title="Cards before these" onClick={() => leaf(-strips - 1)}><ChevronLeft size={16} aria-hidden="true" /></button>
            <button type="button" className="tap" aria-label="Next cards" title="Next cards" onClick={() => leaf(strips + 1)}><ChevronRight size={16} aria-hidden="true" /></button>
          </p>
        </div>
      )}
      {rows.slice(0, strips + 1).map((row, k) => {
        const id = idOf(row);
        const planet = planetOf(row);
        const done = answered.find((a) => idOf(a.row) === id);
        return (
          <article key={id} data-id={id} className="rv-card" data-front={k === 0 || undefined} data-leaving={leaving === id || undefined} style={{ "--k": k, "--tone": lookOf(row).color, zIndex: 20 - k }}>
            <img src={planet.src} style={planet.style} alt="" width="640" height="640" className="rv-planet" draggable="false" />
            {k === 0 ? <Face row={row} answered={done} alone={rows.length === 1} onLater={later} /> : (
              <button type="button" className="rv-strip" disabled={Boolean(done)} onClick={() => toFront(id)}><i aria-hidden="true" /><b>{row.problem.title}</b><span>{topicOf(row)}</span></button>
            )}
          </article>
        );
      })}
    </div>
  );
}

/** Nothing is left: a quiet moon on the place of the pile, and behind it the cards that come next. */
export function Cleared({ next, height, most, title, text, children }) {
  const strips = Math.min(nextStrips(next.length, most), Math.floor((height - 300) / STRIP)); // The words need 300.
  return (
    <div className="rv-pile" style={frameOf(height, strips)}>
      {next.slice(0, strips).map((row, i) => {
        const planet = planetOf(row, i * 3); // so that two of one subject do not look the same
        return (
          <div key={idOf(row)} className="rv-card" aria-hidden="true" style={{ "--k": i + 1, "--tone": lookOf(row).color, zIndex: 19 - i }}>
            <img src={planet.src} style={planet.style} alt="" className="rv-planet" />
            <p className="rv-strip"><i /><b>{row.problem.title}</b><span>{topicOf(row)}</span></p>
          </div>
        );
      })}
      <section className="rv-place">
        <img src="/space/revision-moon.webp" alt="" width="640" height="636" />
        <span><Check size={20} strokeWidth={2.8} aria-hidden="true" /></span>
        <h2>{title}</h2>
        <p>{text}</p>
        {children && <div>{children}</div>}
      </section>
    </div>
  );
}
