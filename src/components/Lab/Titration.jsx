import { useState } from "react";
import useTime from "./useRoom";
import { num, snap, tex } from "../../utils/lab";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";
import { pH } from "./science";

const FULL = 50; // mL in the burette
const PKA = 4.74;
const ACIDS = { strong: ["HCl", Infinity], weak: ["CH₃COOH", 10 ** -PKA] };
// Name, the pH where the colour changes, and the two colours. They are the real colours of the liquid, so they do not follow the theme.
const COLOURS = {
  orange: ["Methyl orange", 3.1, 4.4, [226, 74, 58], [240, 190, 60]],
  blue: ["Bromothymol blue", 6, 7.6, [236, 200, 70], [52, 120, 200]],
  pink: ["Phenolphthalein", 8.3, 10, [214, 226, 236], [226, 62, 140]],
};
const mixed = (key, value) => {
  const [, from, to, a, b] = COLOURS[key];
  const share = clamp((value - from) / (to - from));
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * share)).join(" ")})`;
};

export default function Titration({ id }) {
  const [acid, setAcid] = useState("strong");
  const [colour, setColour] = useState("orange");
  const [added, setAdded] = useState(0);
  const [most, setMost] = useState(0); // The curve is drawn up to here
  const [open, setOpen] = useState(false);
  const [name, ka] = ACIDS[acid];
  const at = (ml) => pH(ml, { ka });
  const now = at(added);
  const add = (to) => {
    const ml = clamp(to, 0, FULL);
    setAdded(ml);
    setMost(Math.max(most, ml));
    if (ml === FULL) setOpen(false);
  };
  useTime(open, (passed) => add(added + passed * 2.5));
  const change = (set) => (value) => {
    set(value);
    setOpen(false);
  };
  const restart = (value) => {
    setAcid(value);
    setAdded(0);
    setMost(0);
    setOpen(false);
  };
  const weak = acid === "weak";
  const [, from, to] = COLOURS[colour];

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A burette with base over a flask with acid" ratio={0.56} low={320} high={400}>
          {(w, h) => {
            const x = w / 2;
            const [top, long] = [24, h * 0.44];
            const surface = top + 8 + (long - 16) * (added / FULL);
            const flask = h - 32;
            const deep = 34 + added * 0.56; // The liquid rises
            const half = (y) => 78 - ((flask - y) * 62) / 104; // Half the width of the flask at a height
            const drip = open && (added * 4) % 1;
            return (
              <>
                <path d={`M${x - 11} ${surface}H${x + 11}V${top + long}H${x - 11}Z`} fill="var(--accent-blue)" fillOpacity="0.3" />
                <Line d={`M${x - 11} ${top - 8}V${top + long}L${x - 3} ${top + long + 14}M${x + 11} ${top - 8}V${top + long}L${x + 3} ${top + long + 14}`} color={INK} />
                <Line d={[0, 10, 20, 30, 40, 50].map((n) => `M${x + 11} ${top + 8 + ((long - 16) * n) / FULL}h9`).join("")} w={1.5} />
                {[0, 10, 20, 30, 40, 50].map((n) => <Note key={n} x={x + 26} y={top + 12.5 + ((long - 16) * n) / FULL} at="start" size={12.5}>{n}</Note>)}
                <Note x={x + 60} y={top + 12.5} at="start" size={13}>NaOH, 0.1 M</Note>
                {open && <Dot x={x} y={top + long + 20 + drip * (flask - deep - top - long - 24)} r={3.4} color="var(--accent-blue)" />}
                <path d={`M${x - half(flask - deep)} ${flask - deep}H${x + half(flask - deep)}L${x + 78} ${flask}H${x - 78}Z`} fill={mixed(colour, now)} fillOpacity="0.85" />
                {open && <ellipse cx={x} cy={flask - deep} rx={4 + drip * 30} ry={1 + drip * 4} stroke="white" strokeWidth="1.6" opacity={0.8 * (1 - drip)} />}
                <Line d={`M${x - 16} ${flask - 128}V${flask - 104}L${x - 78} ${flask}H${x + 78}L${x + 16} ${flask - 104}V${flask - 128}`} color={INK} w={2.4} />
                <Note x={x} y={h - 9} size={13}>25 mL {name}, 0.1 M</Note>
                <Note x={x + 92} y={flask - 22} at="start" size={22} color={INK}>pH {num(now)}</Note>
                <Handle x={x} y={surface} onMove={(_, y) => add(snap(((y - top - 8) / (long - 16)) * FULL, 0.1))} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["Base added", `${num(added)} mL`], ["pH", num(now, 2)], ["Acid that has reacted", `${num(Math.min(100, (added / 25) * 100), 0)} %`]]}
      controls={(
        <>
          <Choice name="Acid in the flask" value={acid} set={restart} options={Object.entries(ACIDS).map(([key, [words]]) => [key, words])} />
          <Choice name="Indicator" value={colour} set={change(setColour)} options={Object.entries(COLOURS).map(([key, [words]]) => [key, words])} />
          <Slider still name="Base added" value={snap(added, 0.1)} set={add} min={0} max={FULL} step={0.1} show={`${num(added)} mL`} />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={added >= FULL} onClick={() => setOpen(!open)} className="btn btn-primary min-h-[44px]">{open ? "Close the tap" : "Open the tap"}</button>
            <button type="button" disabled={!most} onClick={() => restart(acid)} className="btn btn-secondary min-h-[44px]">Fill again</button>
          </div>
        </>
      )}
      goals={[
        ["With CH₃COOH, stop where the pH is equal to its pKa, 4.74.", weak && !open && Math.abs(now - PKA) < 0.03, "Half of the acid has reacted there, at 12.5 mL: $pH=pK_a+\\log\\dfrac{[\\text{salt}]}{[\\text{acid}]}$ and the ratio is 1. The buffer is strongest here."],
        ["With CH₃COOH, stop when exactly all of the acid has reacted. Is the liquid neutral?", weak && !open && Math.abs(added - 25) < 0.06, "No, the pH is about 8.7. Acetate takes H⁺ from water. Only a strong acid with a strong base ends at 7."],
        ["With CH₃COOH, find an indicator that has already changed its colour long before that point.", weak && colour === "orange" && now > 4.4 && added < 24, "Methyl orange is yellow after about 8 mL of the 25 mL. The steep part lies above pH 7, so phenolphthalein is the right choice."],
      ]}
      graph={(
        <Graph label="The pH while base is added" x={[0, FULL]} y={[0, 14]} xName="Base added in mL" yName="pH" yTicks={[0, 2, 4, 6, 8, 10, 12, 14].map((n) => [n, String(n)])} low={240} high={320}>
          {(v) => (
            <>
              <rect x={v.X(0)} y={v.Y(to)} width={v.X(FULL) - v.X(0)} height={v.Y(from) - v.Y(to)} fill={mixed(colour, (from + to) / 2)} fillOpacity="0.28" />
              <Note x={v.X(FULL) - 6} y={v.Y((from + to) / 2) + 4.5} at="end" size={12.5} clear>{COLOURS[colour][0]} changes here</Note>
              <Line d={`M${v.X(0)} ${v.Y(7)}H${v.X(FULL)}`} dash w={1.3} color={LINE} />
              <Line d={through(trace((ml) => [ml, at(ml)], 0, Math.max(most, 0.01), Math.max(2, Math.round(most * 10))).map(v.at))} color={HOT} w={2.4} />
              <Dot x={v.X(added)} y={v.Y(now)} r={6} />
            </>
          )}
        </Graph>
      )}
      formula={weak
        ? added > 0.5 && added < 24.5 ? `$$pH\\approx pK_a+\\log\\frac{[\\text{CH}_3\\text{COO}^-]}{[\\text{CH}_3\\text{COOH}]}=4.74+\\log\\frac{${tex(added)}}{${tex(25 - added)}}=${tex(PKA + Math.log10(added / (25 - added)), 2)}$$` : "$$pH\\approx pK_a+\\log\\frac{[\\text{CH}_3\\text{COO}^-]}{[\\text{CH}_3\\text{COOH}]}\\quad\\text{(only while both are there)}$$"
        : added < 24.95 ? `$$[H^+]=\\frac{0.1\\times25-0.1\\times${tex(added)}}{25+${tex(added)}}=${tex((2500 - 100 * added) / (25 + added) / 1000, 4)}\\text{ M}$$` : added > 25.05 ? `$$[OH^-]=\\frac{0.1\\times${tex(added)}-0.1\\times25}{25+${tex(added)}}=${tex((100 * added - 2500) / (25 + added) / 1000, 4)}\\text{ M}$$` : "$$[H^+]=[OH^-]=10^{-7}\\text{ M}$$"}
    />
  );
}
