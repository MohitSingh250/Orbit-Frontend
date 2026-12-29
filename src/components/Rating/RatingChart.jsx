import { useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useWidth from "../../hooks/useWidth";
import { minus, percentileOf } from "../../utils/contest";
import { shortDate } from "../../utils/format";
import { changeOf, levelOf, points } from "../../utils/rating";
import Change from "./Change";
import LevelMark from "./LevelMark";
import "./rating.css";

const [TOP, BOTTOM, SCALE] = [12, 26, 84]; // SCALE is the room for the names of the levels on the right
const [WIDE, TIP, MONTH] = [560, 216, 46]; // from here on there is room for the names; how wide the tooltip is; the least room for the name of a month
const MANY = 30; // With more contests the points would stand too close
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

/** A soft curve through all points that never swings past them. */
function curve(list) {
  const slopes = list.slice(1).map((p, i) => (p.y - list[i].y) / (p.x - list[i].x || 1));
  const lean = list.map((_, i) => {
    const [a, b] = [slopes[i - 1] ?? slopes[i] ?? 0, slopes[i] ?? slopes[i - 1] ?? 0];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return list.slice(1).reduce((path, to, i) => {
    const from = list[i];
    const third = (to.x - from.x) / 3;
    return `${path}C${from.x + third} ${from.y + third * lean[i]} ${to.x - third} ${to.y - third * lean[i + 1]} ${to.x} ${to.y}`;
  }, `M${list[0].x} ${list[0].y}`);
}

function Tip({ contest, change, percentile, x, width }) {
  const level = levelOf(contest.rating);
  const facts = [
    contest.rank && ["Rank", contest.rank.toLocaleString("en-IN"), contest.participants && `of ${contest.participants.toLocaleString("en-IN")}`],
    Number.isFinite(contest.score) && ["Marks", minus(contest.score), contest.maxScore && `of ${Math.round(contest.maxScore)}`],
    Number.isFinite(contest.percentile) && ["Percentile", percentileOf(contest.percentile)],
  ].filter(Boolean);
  const left = x + 16 + TIP <= width ? x + 16 : Math.max(0, x - 16 - TIP);
  return (
    <div role="presentation" className="chart-tip" style={{ width: TIP, transform: `translate(${left}px, 6px)` }}>
      <p className="truncate font-semibold">{contest.title}</p>
      <p className="text-faint">{shortDate(contest.date)}</p>
      <p className="mt-2 flex items-center gap-2">
        <LevelMark level={level} size={18} />
        <b className="text-[19px] leading-none font-semibold tracking-[-0.02em]">{percentile ? percentileOf(contest.percentile) : points(contest.rating)}</b>
        {percentile ? <span className="text-muted">percentile</span> : <><Change value={change} className="font-semibold" /><span className="ml-auto text-muted">{level.name}</span></>}
      </p>
      <dl className="mt-2.5 pt-2.5 border-t border-line grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        {facts.map(([label, value, more]) => <div key={label} className="contents"><dt className="text-muted">{label}</dt><dd className="text-right font-medium">{value} {more && <span className="font-normal text-faint">{more}</span>}</dd></div>)}
      </dl>
    </div>
  );
}

/**
 * One value of every contest over time, oldest first. `chart` has the values, their range, the marks of the axis, and the levels
 * as `bands`: see utils/rating.js. Pointing at the chart, or the arrow keys, show one contest. `linkOf` is the page of a contest.
 */
export default function RatingChart({ history, chart, name = "Contest rating", height = 250, linkOf }) {
  const id = useId();
  const frame = useRef(null);
  const navigate = useNavigate();
  const width = useWidth(frame);
  const [chosen, setChosen] = useState(null);
  const { values, low, high, ticks, bands, unit = "" } = chart;
  const named = bands.length > 0 && width >= WIDE;
  const [left, right] = [46, named ? SCALE : bands.length ? 16 : 10];
  const base = height - BOTTOM;
  const yOf = (value) => TOP + (1 - (value - low) / (high - low)) * (base - TOP);
  const end = Math.max(left + 1, width - right);

  const { list, path, months } = useMemo(() => {
    const [from, to] = [left + 10, end - 10];
    const places = values.map((value, i) => ({ x: values.length > 1 ? from + (i / (values.length - 1)) * (to - from) : (from + to) / 2, y: TOP + (1 - (value - low) / (high - low)) * (base - TOP) }));
    const names = [];
    history.forEach(({ date }, i) => {
      const day = new Date(date);
      const month = day.toLocaleDateString("en-IN", { month: "short" }).slice(0, 3);
      const last = names.at(-1);
      if (last?.month === month && last.year === day.getFullYear()) return;
      if (last && places[i].x - last.x < MONTH) return;
      names.push({ month, year: day.getFullYear(), x: places[i].x, withYear: !last || last.year !== day.getFullYear() });
    });
    return { list: places, path: curve(places), months: names };
  }, [history, values, low, high, left, end, base]);

  const index = chosen ?? history.length - 1;
  const point = (e) => {
    const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setChosen(list.reduce((best, p, i) => (Math.abs(p.x - x) < Math.abs(list[best].x - x) ? i : best), 0));
  };
  const open = () => linkOf && chosen !== null && navigate(linkOf(history[chosen]));
  const onKeyDown = (e) => {
    if (e.key === "Escape") return setChosen(null);
    if (e.key === "Enter") return open();
    const next = { Home: 0, End: history.length - 1 }[e.key] ?? (KEYS[e.key] ? index + KEYS[e.key] : undefined);
    if (next === undefined) return undefined;
    e.preventDefault();
    return setChosen(Math.min(history.length - 1, Math.max(0, next)));
  };
  const colorAt = (i) => (bands.length ? levelOf(values[i]).color : "var(--brand-orange)");
  const ink = bands.length ? `url(#${id}ink)` : "var(--brand-orange)";
  const at = history[index];
  const peak = values.indexOf(Math.max(...values));

  return (
    <div
      ref={frame} role="slider" tabIndex={0} aria-label={`${name} after each contest`} aria-valuemin={1} aria-valuemax={history.length} aria-valuenow={index + 1}
      aria-valuetext={`${at.title}, ${shortDate(at.date)}: ${name.toLowerCase()} ${values[index]}`} onKeyDown={onKeyDown} onBlur={() => setChosen(null)} className="relative rounded-lg" style={{ height }}
    >
      {width > 0 && (
        <svg
          width={width} height={height} fill="none" aria-hidden="true" className={`rating-chart block select-none touch-pan-y ${linkOf ? "cursor-pointer" : "cursor-crosshair"}`}
          onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => e.pointerType === "mouse" && setChosen(null)} onClick={(e) => e.nativeEvent.pointerType !== "touch" && open()}
        >
          <defs>
            {bands.length > 0 && (
              <linearGradient id={`${id}ink`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={base} y2={TOP}>
                {bands.flatMap((band) => [[Math.max(low, band.from) + (high - low) * 0.03, "a"], [Math.min(high, band.to) - (high - low) * 0.03, "b"]].map(([value, side]) => (
                  <stop key={`${band.id}${side}`} offset={(value - low) / (high - low)} style={{ stopColor: band.color }} />
                )))}
              </linearGradient>
            )}
            <linearGradient id={`${id}fade`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.26" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <mask id={`${id}mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}><rect x="0" y={Math.min(...list.map((p) => p.y))} width={width} height={base - Math.min(...list.map((p) => p.y))} fill={`url(#${id}fade)`} /></mask>
          </defs>
          <rect width={width} height={height} fill="transparent" />
          {ticks.map((value) => (
            <g key={value}>
              <path d={`M${left} ${yOf(value)}H${end}`} className="chart-grid" />
              <text x={left - 10} y={yOf(value) + 4} textAnchor="end">{points(value)}{unit}</text>
            </g>
          ))}
          {bands.map((band) => {
            const [top, bottom] = [yOf(Math.min(high, band.to)), yOf(Math.max(low, band.from))];
            const mine = band.id === levelOf(values[index]).id;
            return (
              <g key={band.id}>
                <rect x={end + 4} y={top + 1.5} width="4" height={Math.max(2, bottom - top - 3)} rx="2" style={{ fill: band.color }} opacity={mine ? 1 : 0.45} />
                {named && bottom - top > 20 && <text x={end + 16} y={(top + bottom) / 2 + 4} className={mine ? "is-mine" : undefined}>{band.name}</text>}
              </g>
            );
          })}
          {months.map((m) => <text key={`${m.month}${m.year}`} x={m.x} y={height - 6} textAnchor={m.x < left + 20 ? "start" : m.x > end - 20 ? "end" : "middle"}>{m.month}{m.withYear && ` ${m.year}`}</text>)}
          {list.length > 1 && <path d={`${path}V${base}H${list[0].x}Z`} fill={ink} mask={`url(#${id}mask)`} className="chart-area" />}
          {chosen !== null && <path d={`M${list[index].x} ${TOP}V${base}`} className="chart-cross" />}
          {list.length > 1 && <path d={path} pathLength="1" stroke={ink} className="chart-line" />}
          {list.length <= MANY && list.map((p, i) => <circle key={p.x} cx={p.x} cy={p.y} r="3" className="chart-dot" style={{ stroke: colorAt(i), animationDelay: `${200 + (i / list.length) * 700}ms` }} />)}
          {!unit && chosen === null && peak < values.length - 1 && <text x={list[peak].x} y={Math.max(11, list[peak].y - 11)} textAnchor="middle" className="is-mine">{points(values[peak])}</text>}
          <circle cx={list[index].x} cy={list[index].y} r="11" style={{ fill: colorAt(index) }} opacity="0.2" />
          <circle cx={list[index].x} cy={list[index].y} r="5.5" className="chart-now" style={{ fill: colorAt(index) }} />
        </svg>
      )}
      {chosen !== null && width > 0 && <Tip contest={at} change={changeOf(history, index)} percentile={Boolean(unit)} x={list[index].x} width={width} />}
    </div>
  );
}
