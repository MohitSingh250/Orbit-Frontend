import { useState } from "react";
import { Check, X } from "lucide-react";
import { num, snap, tex } from "../../utils/lab";
import { Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, range } from "../figures/math";
import { Bench, Choice, Handle, Slider, Stage } from "./parts";

const BLUE = "var(--accent-blue)";
const THINGS = { none: ["Nothing", 0], coin: ["Coin", 23.4], ball: ["Ball", 12.7], tube: ["Tube", 17.8] }; // Sizes in mm
const PAIRS = { good: ["Callipers 1", 0], more: ["Callipers 2", 0.3], less: ["Callipers 3", -0.4] }; // What they show with closed jaws
const OPEN = 40;
const same = (a, b) => Math.abs(a - b) < 0.02;

export default function Vernier({ id }) {
  const [thing, setThing] = useState("coin");
  const [pair, setPair] = useState("good");
  const [gap, setGap] = useState(31);
  const [text, setText] = useState("");
  const [said, setSaid] = useState(null); // { good, words }
  const [read, setRead] = useState([]); // What was read right

  const [name, size] = THINGS[thing];
  const error = PAIRS[pair][1];
  const touches = same(gap, size);
  const shown = snap(gap + error, 0.1);
  const line = Math.round((((shown % 1) + 1) % 1) * 10); // The vernier line that meets a line of the main scale

  const slide = (to) => {
    setGap(Math.max(size, snap(clamp(to, 0, OPEN), 0.1)));
    setSaid(null);
  };
  const take = (next) => {
    setThing(next);
    setGap(snap(Math.min(OPEN, THINGS[next][1] + 7.6), 0.1));
    setSaid(null);
  };
  const check = (e) => {
    e.preventDefault();
    const typed = Number(text.replace(",", ".").replace("−", "-"));
    if (!text.trim() || Number.isNaN(typed)) return;
    const zero = thing === "none";
    const right = zero ? error : size;
    const good = touches && same(typed, right);
    setSaid({ good, words: !touches ? "Close the jaws first."
      : good ? (zero ? (error ? `Yes, the zero error is ${num(error)} mm.` : "Yes, these callipers have no zero error.") : `Yes, ${num(size)} mm.`)
        : !zero && error && same(typed, shown) ? "This is what the scales show. These callipers have a zero error: take it away."
          : Math.abs(typed - (zero ? error : shown)) > 0.95 ? "Look at the main scale first: which line comes just before the zero of the lower scale?"
            : "The whole millimetres fit. Which line of the lower scale meets a line of the upper one?" });
    if (good) setRead([...read, `${thing}-${pair}`]);
  };

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Vernier callipers with a magnifying glass over the scales" ratio={0.62} low={340} high={430}>
          {(w, h) => {
            const mm = Math.min(7.4, (w - 90) / 62, (h - 212) / 23.4); // Pixels for a millimetre above
            const [x0, bar] = [(w - 62 * mm) / 2 + 8, 38];
            const jaw = x0 + gap * mm;
            const deep = 11.7 * mm + 24;
            const [cx, cy] = [x0 + (size * mm) / 2, bar + 34 + (size * mm) / 2];
            const big = Math.min(46, (w - 40) / 12.6); // And below
            const from = Math.min(w / 2 - 4.6 * big, w - 20 - 10.4 * big);
            const M = (value) => from + (value - shown) * big;
            const main = h - 78;
            const lines = range(60).filter((n) => M(n) > 16 && M(n) < w - 16);
            const show = said?.good;
            return (
              <>
                {thing === "coin" && <circle cx={cx} cy={cy} r={(size * mm) / 2} fill="color-mix(in srgb, var(--brand-orange) 30%, var(--stage))" stroke={HOT} strokeWidth="2" />}
                {thing === "ball" && <><circle cx={cx} cy={cy} r={(size * mm) / 2} fill="color-mix(in srgb, var(--accent-blue) 34%, var(--stage))" stroke={BLUE} strokeWidth="2" /><circle cx={cx - size * mm * 0.16} cy={cy - size * mm * 0.16} r={size * mm * 0.09} fill="white" opacity="0.6" /></>}
                {thing === "tube" && <rect x={x0} y={bar + 24} width={size * mm} height={deep + 12} rx="4" fill="color-mix(in srgb, var(--accent-purple) 26%, var(--stage))" stroke="var(--accent-purple)" strokeWidth="2" />}
                <path d={`M${x0 - 26} ${bar - 16}H${Math.min(w - 14, x0 + 58 * mm)}V${bar + 14}H${x0}V${bar + deep + 14}L${x0 - 12} ${bar + deep + 2}L${x0 - 26} ${bar + 30}Z`} fill="var(--bg-hover)" stroke={INK} strokeWidth="1.8" />
                <Line d={range(56).filter((n) => n < 55).map((n) => `M${x0 + n * mm} ${bar + 14}v${n % 10 ? (n % 5 ? -6 : -9) : -13}`).join("")} color={LINE} w={1} />
                <Handle x={jaw} y={bar} onMove={(x) => slide((x - x0) / mm)}>
                  <rect x="-10" y="-30" width={14 * mm + 20} height={deep + 60} fill="transparent" />
                  <path d={`M0 12H${13 * mm}V30H26L12 ${deep + 2}L0 ${deep + 14}Z`} fill={`color-mix(in srgb, ${HOT} 22%, var(--stage))`} stroke={HOT} strokeWidth="1.8" />
                  <Line d={range(11).map((n) => `M${(error + n * 0.9) * mm} 12v6`).join("")} color={INK} w={1} />
                </Handle>
                <Line d={`M${jaw + 5 * mm} ${bar + 34}L${w / 2} ${main - 66}`} dash w={1.2} />
                <rect x="10" y={main - 58} width={w - 20} height="126" rx="16" fill="var(--stage)" stroke={LINE} strokeWidth="1.6" />
                {lines.map((n) => <g key={n}><Line d={`M${M(n)} ${main}v${n % 10 ? (n % 5 ? -17 : -24) : -31}`} color={INK} w={1.8} />{n % 5 === 0 && <Note x={M(n)} y={main - 35} color={INK} size={15}>{n}</Note>}</g>)}
                <Line d={`M14 ${main}H${w - 14}`} color={INK} w={1.4} />
                {range(11).map((n) => {
                  const hit = show && n % 10 === line;
                  return <g key={n}><Line d={`M${M(shown + n * 0.9)} ${main}v${n % 5 ? 17 : 25}`} color={hit ? "var(--color-success)" : HOT} w={hit ? 4 : 1.8} /><Note x={M(shown + n * 0.9)} y={main + 42} size={13} color={hit ? "var(--color-success)" : HOT}>{n}</Note></g>;
                })}
                <Note x={w - 24} y={main + 61} at="end" size={12.5} clear>{w < 460 ? "" : "The upper scale is in mm"}</Note>
                <Note x={24} y={main + 61} at="start" size={12.5} clear>Every orange line is worth 0.1 mm</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Between the jaws", name], ["The jaws", touches ? (thing === "none" ? "closed" : "touch it") : "open"], ["Smallest step", "0.1 mm"], ["Read right", String(new Set(read).size)]]}
      controls={(
        <>
          <Choice name="Between the jaws" value={thing} set={take} options={Object.entries(THINGS).map(([key, [words]]) => [key, words])} />
          <Choice name="Which callipers" value={pair} set={(to) => { setPair(to); setSaid(null); }} options={Object.entries(PAIRS).map(([key, [words]]) => [key, words])} />
          <Slider still name="Right jaw" value={gap} set={slide} min={0} max={OPEN} step={0.1} show={touches ? (thing === "none" ? "closed" : "touches") : "open"} />
          <button type="button" onClick={() => slide(size)} disabled={touches} className="btn btn-secondary w-full min-h-[42px]">Close the jaws</button>
          <form onSubmit={check} className="flex items-end gap-2">
            <label className="min-w-0 flex-1 text-sm text-muted">{thing === "none" ? "Zero error in mm" : "Size in mm"}
              <input value={text} onChange={(e) => { setText(e.target.value); setSaid(null); }} inputMode="decimal" autoComplete="off" placeholder="0.0" className="input mt-1 w-full" />
            </label>
            <button type="submit" className="btn btn-primary min-h-[42px]">Check</button>
          </form>
          {said && <p role="status" className="flex gap-2 text-sm">{said.good ? <Check size={17} strokeWidth={3} className="mt-0.5 shrink-0 text-success" /> : <X size={17} strokeWidth={3} className="mt-0.5 shrink-0 text-danger" />}{said.words}</p>}
        </>
      )}
      goals={[
        ["Grip the coin with callipers 1 and read its size.", read.includes("coin-good"), "Whole millimetres before the zero of the lower scale, plus 0.1 mm for each line up to the one that meets: $23+4\\times0.1=23.4$ mm."],
        ["Take callipers 2 or 3, close the empty jaws and read the zero error with its sign.", read.includes("none-more") || read.includes("none-less"), "The zero of the lower scale to the right: positive. To the left: negative, and you count back from the 10: $-(10-6)\\times0.1=-0.4$ mm."],
        ["Measure something with callipers 2 or 3 and give the true size.", read.some((key) => !key.startsWith("none") && !key.endsWith("good")), "True size = reading − zero error, with the sign: $23.0-(-0.4)=23.4$ mm."],
      ]}
      formula={`$$\\text{Least count}=1\\text{ MSD}-1\\text{ VSD}=1-0.9=0.1\\text{ mm}$$\n\n$$\\text{size}=\\text{MSR}+n\\times0.1\\text{ mm}-\\text{zero error}$$${said?.good ? `\n\n$$${tex(Math.floor(shown + 1e-6), 0)}+${line}\\times0.1${error && thing !== "none" ? `-(${tex(error)})` : ""}=${tex(thing === "none" ? shown : size)}\\text{ mm}$$` : ""}`}
    />
  );
}
