import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import useWidth from "../../hooks/useWidth";
import { minus, signed } from "../../utils/contest";
import { formatDuration } from "../../utils/day";
import { lessMotion } from "../../utils/motion";
import { momentOf } from "../../utils/replay";
import { KINDS } from "../../utils/result";
import { subjectName, subjectStyle } from "../../utils/subjects";

const PLAY = 14; // seconds for the whole paper
const FILL = { correct: "var(--color-success)", partial: "var(--color-medium)", wrong: "var(--color-error)", skipped: "var(--text-tertiary)" };
const [TOP, CURVE, LANE] = [14, 92, 26];

/** Hours and minutes under the chart: every half hour, or every hour on a phone. */
const ticksOf = (length, width) => {
  const step = [10, 15, 30, 60].find((m) => (width / (length / 60)) * m >= 70) || 120;
  return Array.from({ length: Math.floor(length / 60 / step) + 1 }, (_, i) => i * step);
};

/** A paper as it went: who follows the line sees the open question and the score at every minute. */
export default function Replay({ replay, onOpen }) {
  const box = useRef(null);
  const width = useWidth(box);
  const { available, blocks, steps, subjects } = replay;
  const [at, setAt] = useState(available);
  const [playing, setPlaying] = useState(false);
  const moment = momentOf(replay, at);
  const over = at >= available;

  useEffect(() => {
    if (!playing) return undefined;
    let last;
    let frame = requestAnimationFrame(function step(now) {
      const passed = Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      setAt((old) => Math.min(available, old + (passed / PLAY) * available));
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, available]);
  useEffect(() => {
    if (over) setPlaying(false);
  }, [over]);

  const gutter = width < 560 ? 26 : 104;
  const inside = Math.max(0, width - gutter - 12);
  const x = (time) => gutter + (Math.min(time, available) / available) * inside;
  const [low, high] = [Math.min(0, ...steps.map((s) => s.score)), Math.max(1, ...steps.map((s) => s.score))];
  const y = (score) => TOP + (1 - (score - low) / (high - low)) * CURVE;
  const lanes = TOP + CURVE + 16;
  const bottom = lanes + subjects.length * LANE;
  const passed = steps.filter((s) => s.at <= at);
  const path = passed.reduce((d, s) => `${d}H${x(s.at)}V${y(s.score)}`, `M${gutter} ${y(0)}`) + `H${x(at)}`;
  const final = steps.at(-1)?.score || 0;
  const words = moment.q ? `Question ${moment.q.number}, ${subjectName(moment.q.subject || "")}: ${KINDS[moment.q.kind].label.toLowerCase()}` : over ? "The end of the paper" : "No question open";

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <p className="tabular-nums"><span className="text-[13px] text-muted">After </span><b className="font-semibold">{formatDuration(at * 1000)}</b></p>
        <p className="tabular-nums"><span className="text-[13px] text-muted">Score </span><b className="font-semibold">{minus(over ? final : moment.score)}</b></p>
        <p className="basis-full sm:basis-auto flex items-center gap-2 text-sm text-muted">
          {moment.q && !over && <span aria-hidden="true" className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: FILL[moment.q.kind] }} />}{over ? "Pull the line back to see how it went." : words}
        </p>
      </div>
      <div ref={box} className="mt-3">
        {width > 0 && (
          <svg width={width} height={bottom + 22} viewBox={`0 0 ${width} ${bottom + 22}`} aria-hidden="true" className="block select-none">
            {ticksOf(available, inside).map((minute) => (
              <g key={minute}>
                <path d={`M${x(minute * 60)} ${TOP}V${bottom}`} stroke="var(--border-secondary)" />
                <text x={x(minute * 60)} y={bottom + 17} textAnchor={minute ? "middle" : "start"} fontSize="12" fill="var(--text-tertiary)">{minute ? formatDuration(minute * 60000) : "Start"}</text>
              </g>
            ))}
            <path d={`M${gutter} ${y(0)}H${gutter + inside}`} stroke="var(--border-primary)" />
            <text x={gutter - 8} y={y(0) + 4} textAnchor="end" fontSize="12" fill="var(--text-tertiary)">0</text>
            {high > 1 && <text x={gutter - 8} y={y(high) + 4} textAnchor="end" fontSize="12" fill="var(--text-tertiary)">{high}</text>}
            <path d={path} fill="none" stroke="var(--brand-orange)" strokeWidth="2" strokeLinejoin="round" />
            {subjects.map(({ subject }, i) => {
              const { Icon, color } = subjectStyle(subject);
              const middle = lanes + i * LANE + LANE / 2;
              return (
                <g key={subject}>
                  <Icon x={0} y={middle - 8} size={16} style={{ color }} />
                  {gutter > 60 && <text x={23} y={middle + 4.5} fontSize="13" fill="var(--text-secondary)">{subjectName(subject)}</text>}
                  <path d={`M${gutter} ${middle}H${gutter + inside}`} stroke="var(--border-secondary)" />
                </g>
              );
            })}
            {blocks.map(({ at: from, seconds, q }) => {
              const lane = subjects.findIndex((s) => s.subject === (q.subject || "Questions"));
              return (
                <rect
                  key={from} x={x(from)} y={lanes + lane * LANE + 5} width={Math.max(1.5, x(from + seconds) - x(from) - 1)} height={LANE - 10} rx={2.5}
                  fill={FILL[q.kind]} opacity={from > at ? 0.16 : 1} className="cursor-pointer" onClick={() => onOpen(q._id)}
                />
              );
            })}
            <path d={`M${x(at)} ${TOP - 8}V${bottom}`} stroke="var(--text-primary)" strokeWidth="1.5" />
            <circle cx={x(at)} cy={y(over ? final : moment.score)} r="5" fill="var(--brand-orange)" stroke="var(--bg-secondary)" strokeWidth="2" />
          </svg>
        )}
      </div>
      <div className="mt-1 flex items-center">
        <span style={{ width: Math.max(0, gutter - 6) }} className="shrink-0 flex">
          {!lessMotion() && (
            <button
              type="button" aria-label={playing ? "Stop the replay" : "Play the replay"} className={gutter > 60 ? "btn btn-sm btn-secondary" : "icon-btn -ml-2.5"}
              onClick={() => {
                if (over) setAt(0);
                setPlaying(!playing);
              }}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}{gutter > 60 && (playing ? "Stop" : "Replay")}
            </button>
          )}
        </span>
        <input
          type="range" min="0" max={available} step="1" value={at} className="scrub !mr-0" style={{ "--gone": `${(at / available) * 100}%` }} aria-label="Moment of the paper"
          aria-valuetext={`After ${formatDuration(at * 1000)}, score ${over ? final : moment.score}. ${words}`}
          onChange={(e) => {
            setPlaying(false);
            setAt(Number(e.target.value));
          }}
        />
        <span className="w-1.5 shrink-0" />
      </div>
    </div>
  );
}

/** One bar for the whole time of the paper: what it was spent on, with the same colours as the replay. */
export function TimeSpent({ time, left }) {
  const parts = [["correct", "Right answers"], ["partial", "Partly right"], ["wrong", "Wrong answers"], ["skipped", "No answer"]]
    .map(([kind, label]) => ({ kind, label, seconds: time[kind], Icon: KINDS[kind].Icon, color: FILL[kind] }));
  if (left > 60) parts.push({ kind: "left", label: "Handed in early", seconds: left, color: "var(--border-primary)" });
  const shown = parts.filter((p) => p.seconds > 0);
  const total = shown.reduce((sum, p) => sum + p.seconds, 0);
  if (!total) return null;
  return (
    <div>
      <div aria-hidden="true" className="flex gap-0.5 h-3">
        {shown.map((p) => <span key={p.kind} className="min-w-[3px] first:rounded-l-full last:rounded-r-full" style={{ flexGrow: p.seconds, backgroundColor: p.color }} />)}
      </div>
      <dl className="mt-4 grid grid-cols-1 sm:flex sm:flex-wrap gap-x-8 gap-y-2.5 text-sm">
        {shown.map(({ kind, label, seconds, Icon, color }) => (
          <div key={kind} className="flex items-center gap-2">
            {Icon ? <Icon size={16} style={{ color }} aria-hidden="true" className="shrink-0" /> : <span aria-hidden="true" className="w-3.5 h-3.5 mx-px rounded-full" style={{ backgroundColor: color }} />}
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold tabular-nums max-sm:ml-auto">{formatDuration(seconds * 1000)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Marks with their sign, in the colour of the result. */
export const Marks = ({ value }) => <span className={`font-semibold tabular-nums ${value > 0 ? "text-success" : value < 0 ? "text-danger" : "text-faint"}`}>{signed(value)}</span>;
