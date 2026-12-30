import { useMemo, useRef, useState } from "react";
import useWidth from "../../hooks/useWidth";
import { minus, percentileOf } from "../../utils/contest";
import { plural } from "../../utils/format";
import { placeWith, spreadOf } from "../../utils/marks";

const [HEIGHT, TOP, BASE] = [150, 24, 20];
const KEYS = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };

/**
 * How many students got how many marks, with the reader among them. Pulling the line shows what other marks would have
 * brought. `rank` and `percentile` belong to the real marks; `perQuestion` are the marks of one right answer.
 */
export default function MarksSpread({ marks, score, rank: ownRank, percentile: ownPercentile, average, best, maxScore, virtual, perQuestion = 4 }) {
  const frame = useRef(null);
  const width = useWidth(frame);
  const [at, setAt] = useState(null);
  const { bins, low, high, size } = useMemo(() => spreadOf(marks, score, maxScore), [marks, score, maxScore]);
  const most = Math.max(...bins.map((b) => b.students));
  const now = at ?? score;
  const place = placeWith(marks, now, { own: virtual ? null : score });
  const { students } = place;
  // Equal marks are told apart by more than the marks, so the real rank comes from the server.
  const { rank, percentile } = at === null ? { rank: ownRank, percentile: ownPercentile } : place;

  const xOf = (value) => ((value - low) / (high - low)) * width;
  const choose = (value) => {
    const next = Math.round(Math.min(maxScore, high, Math.max(low, value)));
    setAt(Math.abs(xOf(next) - xOf(score)) < 5 ? null : next); // it snaps back to the real marks
  };
  const pull = (e) => {
    if (e.type === "pointermove" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    choose(low + ((e.clientX - e.currentTarget.getBoundingClientRect().left) / width) * (high - low));
  };
  const onKeyDown = (e) => {
    if (e.key === "Escape") return setAt(null);
    if (!KEYS[e.key]) return undefined;
    e.preventDefault();
    const next = Math.min(maxScore, high, Math.max(low, now + KEYS[e.key] * (e.shiftKey ? 5 : 1) * perQuestion));
    return setAt(next === score ? null : next);
  };
  const more = now - score;
  const bar = Math.max(2, width / bins.length - 2);
  const x = xOf(now);

  return (
    <section className="card p-5 sm:p-6">
      <div className="mb-2 min-h-8 flex items-center justify-between gap-3">
        <h2 className="text-lg">Among all students</h2>
        {at !== null && <button type="button" onClick={() => setAt(null)} className="btn btn-ghost btn-sm -mr-3">Back to my marks</button>}
      </div>
      <p aria-live="polite" className="min-h-[46px] text-[15px] text-pretty">
        {at === null ? <>Your {minus(score)} marks: </> : <>With {minus(now)} marks: </>}
        <b className="font-semibold">{at === null && !virtual ? "rank" : "about rank"} {rank}</b> of {students}{percentile !== null && <>, <b className="font-semibold">{percentileOf(percentile, students)} percentile</b></>}.{" "}
        <span className="text-muted">
          {at === null ? "Pull the line to see what other marks would have brought." : `That is ${plural(Math.abs(more), "mark")} ${more > 0 ? "more" : "fewer"}${more >= perQuestion ? `, or ${plural(Math.ceil(more / perQuestion), "more right answer")}` : ""}.`}
        </span>
      </p>
      <div
        ref={frame} role="slider" tabIndex={0} aria-label="Marks" aria-valuemin={Math.round(low)} aria-valuemax={Math.round(Math.min(maxScore, high))} aria-valuenow={now}
        aria-valuetext={`${now} marks, rank ${rank} of ${students}`} onKeyDown={onKeyDown} className="mt-2 rounded-lg cursor-ew-resize touch-pan-y select-none"
        onPointerDown={pull} onPointerMove={pull}
      >
        <svg width="100%" height={HEIGHT} fill="none" aria-hidden="true" className="block overflow-visible">
          {width > 0 && (
            <>
              {bins.map((b, i) => {
                const height = b.students ? Math.max(4, (b.students / most) * (HEIGHT - TOP - BASE)) : 0;
                const passed = b.from + size / 2 <= now;
                return <rect key={b.from} x={xOf(b.from) + 1} y={HEIGHT - BASE - height} width={bar} height={height} rx={Math.min(3, bar / 3)} fill={passed ? "var(--brand-orange)" : "var(--text-tertiary)"} opacity={passed ? 0.75 : 0.35} className="spread-bar" style={{ animationDelay: `${i * 12}ms` }}><title>{`${minus(b.from)} to ${minus(b.from + size - 1)} marks: ${plural(b.students, "student")}`}</title></rect>;
              })}
              <path d={`M0 ${HEIGHT - BASE}H${width}`} stroke="var(--border-primary)" />
              {[["Average", average], ["Best", best]].map(([name, value]) => (
                <g key={name}>
                  <path d={`M${xOf(value)} ${HEIGHT - BASE - 3}v7`} stroke="var(--text-secondary)" strokeWidth="1.5" />
                  <text x={Math.min(width - 34, Math.max(34, xOf(value)))} y={HEIGHT - 3} textAnchor="middle" fontSize="12" fill="var(--text-secondary)">{name} {minus(Math.round(value))}</text>
                </g>
              ))}
              {at !== null && <path d={`M${xOf(score)} ${TOP}V${HEIGHT - BASE}`} stroke="var(--text-tertiary)" strokeDasharray="2 4" />}
              <path d={`M${x} ${TOP - 4}V${HEIGHT - BASE}`} stroke="var(--text-primary)" strokeWidth="2" />
              <circle cx={x} cy={TOP - 6} r="7" fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth="2.5" />
            </>
          )}
        </svg>
      </div>
    </section>
  );
}
