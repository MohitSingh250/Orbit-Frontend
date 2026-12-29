import { useEffect, useState } from "react";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, SOFT, range, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import { STRING, swing } from "./science";
import useTime from "./useRoom";

const BLUE = "var(--accent-blue)";
const TOP = 160; // Hz
const [L, MOST] = [STRING.long, 13.4];

export default function StringWave({ id }) {
  const [hertz, setHertz] = useState(40);
  const [pull, setPull] = useState(20);
  const [end, setEnd] = useState("held");
  const [t, setT] = useState(0);
  const [met, setMet] = useState([]); // Every resonance on which the student stayed: { loops, hertz, pull, end }
  const [moving] = useState(() => !lessMotion());
  useTime(moving, (passed) => setT(t + passed));

  const free = end === "free";
  const now = swing(hertz, pull, free);
  const quarters = Math.round((now.k * L) / (Math.PI / 2)); // Quarter waves on the string
  const on = Math.abs(now.end) < 0.09 && quarters > 0;
  const loops = quarters / 2;
  useEffect(() => {
    if (!on) return undefined;
    const timer = setTimeout(() => setMet((old) => [...old, { loops, hertz, pull, end }].slice(-40)), 600);
    return () => clearTimeout(timer);
  }, [on, loops, hertz, pull, end]);
  const shape = (x) => (free ? Math.cos(now.k * (L - x)) : Math.sin(now.k * (L - x)));
  const retuned = met.some((p) => p.end === "held" && p.loops === 4 && met.some((q) => q.end === "held" && q.loops === 2 && q.hertz === p.hertz));

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A string that is moved at one end" ratio={0.44} low={250} high={340}>
          {(w, h) => {
            const [x0, x1, mid] = [58, w - 52, h / 2 - 4];
            const X = (x) => x0 + ((x1 - x0) * x) / L;
            const high = 7 + (h * 0.34 * now.size) / MOST;
            const beat = moving ? Math.cos(2 * Math.PI * 1.15 * t) : 1;
            const line = (part) => through(trace((x) => [X(x), mid - high * part * shape(x)], 0, L, 140));
            const nodes = on ? range(quarters + 1).map((i) => L - ((i * 2 + (free ? 1 : 0)) * Math.PI) / 2 / now.k).filter((x) => x > -0.01) : [];
            return (
              <>
                <Line d={`M${x0} ${mid}H${x1}`} dash w={1.2} />
                {[-1, -0.6, -0.2, 0.2, 0.6, 1].map((part) => <Line key={part} d={line(part)} color={SOFT} w={1.4} />)}
                <Line d={line(beat)} color={HOT} w={3.4} />
                {nodes.map((x) => <Dot key={x} x={X(x)} y={mid} r={4.5} color={INK} />)}
                <g transform={`translate(${x0 - 8} ${mid - high * beat * shape(0)})`}><rect x="-24" y="-13" width="30" height="26" rx="5" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" /></g>
                <Line d={`M${x0 - 17} ${mid + 14 - high * beat * shape(0)}V${h - 44}`} color={LINE} />
                {free
                  ? <><Line d={`M${x1 + 6} ${mid - h * 0.38}V${mid + h * 0.38}`} color={INK} w={3} /><circle cx={x1 + 6} cy={mid - high * beat * shape(L)} r="7" stroke={HOT} strokeWidth="3" /></>
                  : <path d={`M${x1} ${mid - 34}h16v68h-16Z`} fill="var(--bg-hover)" stroke={INK} strokeWidth="2" />}
                <Note x={w / 2} y={h - 14} size={15} color={on ? HOT : undefined}>{on ? `Resonance: ${free ? `${num(loops, 1)} loops` : `${loops} ${loops === 1 ? "loop" : "loops"}`}` : "No resonance: it hardly moves"}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Speed of the wave", `${num(now.speed)} m/s`], ["Wavelength", `${num(now.wave, 2)} m`], ["First resonance", `${num(now.first)} Hz`], ["Frequency / first", num(now.near, 2)]]}
      controls={(
        <>
          <Slider name="Frequency" value={hertz} set={setHertz} min={10} max={TOP} step={0.5} show={`${num(hertz)} Hz`} />
          <Slider name="Pull on the string" value={pull} set={setPull} min={10} max={160} step={5} show={`${pull} N`} />
          <Choice name="The other end" value={end} set={setEnd} options={[["held", "Held"], ["free", "Free to slide"]]} />
          <p className="text-[13px] text-faint">The string is 1.2 m long and has 5 g per metre. The time is slowed down.</p>
        </>
      )}
      goals={[
        ["Make the held string swing in exactly 3 loops.", on && !free && loops === 3, "The third harmonic: $f_3=3f_1$, because $f_n=\\dfrac{nv}{2L}$. Between two nodes there is always half a wavelength."],
        ["Find 4 loops. Then keep the frequency and make it 2 loops with the pull alone.", retuned, "Twice the wavelength at the same frequency needs twice the speed. $v=\\sqrt{T/\\mu}$, so the pull must be 4 times as large."],
        ["Let the end slide freely and find the second resonance. How many times the first one is it?", on && free && quarters === 3, "3 times. With one free end only the odd ones exist: 1, 3, 5 … The same is true for a pipe that is closed at one end."],
      ]}
      graph={(
        <Graph label="How far the string swings at each frequency" x={[0, TOP]} y={[0, 14]} xName="Frequency in Hz" yName="How far it swings" yTicks={[]} low={180} high={230}>
          {(v) => (
            <>
              <Line d={through(trace((f) => [f, swing(Math.max(f, 1), pull, free).size], 2, TOP, 400).map(v.at))} color={BLUE} w={2.2} />
              <Dot x={v.X(hertz)} y={v.Y(now.size)} r={6} color={HOT} />
            </>
          )}
        </Graph>
      )}
      formula={`$$v=\\sqrt{\\frac T\\mu}=\\sqrt{\\frac{${pull}}{0.005}}=${tex(now.speed)}\\text{ m/s}\\qquad ${free ? "f=\\frac{(2n-1)v}{4L},\\quad f_1" : "f=\\frac{nv}{2L},\\quad f_1"}=${tex(now.first)}\\text{ Hz}$$`}
    />
  );
}
