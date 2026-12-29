import { useEffect, useState } from "react";
import { num, snap, tex } from "../../utils/lab";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, SOFT, clamp, range } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";
import { bridge } from "./science";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const WIRES = { one: 6.8, two: 12.4, three: 3.3 }; // What the student has to find, in ohm
const flip = { left: "right", right: "left" };

export default function Bridge({ id }) {
  const [wire, setWire] = useState("one");
  const [side, setSide] = useState("left");
  const [known, setKnown] = useState(3);
  const [l, setL] = useState(30);
  const [seen, setSeen] = useState([]); // Every reading with this setup: [cm, mA]
  const [found, setFound] = useState([]); // Every setup that was balanced

  const unknown = WIRES[wire];
  const [left, right] = side === "left" ? [unknown, known] : [known, unknown];
  const { milli, balance } = bridge(left, right, l);
  const rests = Math.abs(l - balance) <= 0.26;
  const key = (at) => `${wire}-${known}-${at}`;
  const name = key(side);
  useEffect(() => {
    if (!rests) return undefined;
    const timer = setTimeout(() => setFound((old) => (old.includes(name) ? old : [...old, name])), 500);
    return () => clearTimeout(timer);
  }, [rests, name]);

  const slide = (to) => {
    const next = snap(clamp(to, 5, 95), 0.1);
    setL(next);
    setSeen((old) => [...old.filter(([at]) => at !== next), [next, bridge(left, right, next).milli]].slice(-400));
  };
  const change = (set) => (value) => {
    set(value);
    setSeen([]);
  };
  const share = l / (100 - l);
  const result = side === "left" ? known * share : known / share;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="A meter bridge" ratio={0.56} low={290} high={400}>
          {(w, h) => {
            const [x0, x1] = [34, w - 34];
            const X = (cm) => x0 + ((x1 - x0) * cm) / 100;
            const [top, wireY] = [66, h - 74];
            const mid = w / 2;
            const free = ((x1 - x0) * Math.min(l, 100 - l)) / 100 > 78 === l < 50 ? -1 : 1; // The number stands where no wire crosses it, if there is room
            const meterY = top + (wireY - top) * 0.47;
            const box = Math.min(96, w * 0.21);
            const gap = (at, words, color) => (
              <g>
                <path d={`M${at - box / 2} ${top}h${box}`} stroke="var(--stage)" strokeWidth="14" strokeLinecap="butt" />
                <rect x={at - box / 2} y={top - 17} width={box} height="34" rx="6" fill={`color-mix(in srgb, ${color} 18%, var(--stage))`} stroke={color} strokeWidth="2" />
                <Note x={at} y={top + 5} color={INK}>{words}</Note>
              </g>
            );
            const [g1, g2] = [(x0 + mid) / 2, (mid + x1) / 2];
            return (
              <>
                <Line d={`M${x0} ${wireY}V${top}H${x1}V${wireY}`} color={LINE} w={7} />
                {gap(g1, side === "left" ? "X = ?" : `${known} Ω`, side === "left" ? HOT : BLUE)}
                {gap(g2, side === "left" ? `${known} Ω` : "X = ?", side === "left" ? BLUE : HOT)}
                <Line d={`M${mid} ${top}V${meterY - 34}M${mid} ${meterY + 34}V${(meterY + 34 + wireY) / 2}H${X(l)}V${wireY - 18}`} color={INK} w={2} />
                <circle cx={mid} cy={meterY} r="34" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2" />
                {range(9).map((i) => <Line key={i} d="M0 -29V-24" w={i === 4 ? 2.4 : 1.4} color={i === 4 ? INK : LINE} transform={`translate(${mid} ${meterY + 6}) rotate(${(i - 4) * 14})`} />)}
                <g transform={`translate(${mid} ${meterY + 6})`}><path d="M0 4V-23" stroke={HOT} strokeWidth="2.6" className="lab-needle" style={{ transform: `rotate(${clamp(milli * 1.7, -58, 58)}deg)` }} /><circle r="3.5" fill={INK} /></g>
                <Note x={mid} y={meterY + 26} size={12.5}>G</Note>
                <Line d={`M${x0} ${wireY}H${X(l)}`} color={side === "left" ? HOT : BLUE} w={4} />
                <Line d={`M${X(l)} ${wireY}H${x1}`} color={side === "left" ? BLUE : HOT} w={4} />
                <Line d={range(101).map((i) => `M${X(i)} ${wireY + 10}v${i % 10 ? (i % 5 ? 4 : 7) : 11}`).join("")} color={w < 500 ? SOFT : LINE} w={1} />
                {range(w < 500 ? 5 : 11).map((i) => { const cm = i * (w < 500 ? 25 : 10); return <Note key={cm} x={X(cm)} y={wireY + 37} size={12.5}>{cm}</Note>; })}
                <Note x={w / 2} y={wireY + 57} size={13}>cm on the wire</Note>
                <Handle x={X(l)} y={wireY - 9} onMove={(x) => slide(((x - x0) / (x1 - x0)) * 100)}>
                  <circle r="26" fill="transparent" />
                  <path d="M0 9L-9 -6V-20H9V-6Z" fill={rests ? "var(--color-success)" : HOT} stroke="var(--stage)" strokeWidth="2" />
                </Handle>
                <Note x={X(l) + free * 16} y={wireY - 14} at={free < 0 ? "end" : "start"} size={15} color={INK} clear>{num(l)} cm</Note>
                {rests && <Note x={mid} y={24} color="var(--color-success)" clear>The needle rests: no current through G</Note>}
              </>
            );
          }}
        </Stage>
      )}
      values={[["Left part", `${num(l)} cm`], ["Right part", `${num(100 - l)} cm`], ["Through G", `${num(milli, 2)} mA`], ["X", rests ? `${num(result, 2)} Ω` : "–"]]}
      controls={(
        <>
          <Choice name="Unknown wire" value={wire} set={change(setWire)} options={[["one", "Wire 1"], ["two", "Wire 2"], ["three", "Wire 3"]]} />
          <Slider name="Known resistor" value={known} set={change(setKnown)} min={1} max={20} step={0.5} show={`${num(known)} Ω`} />
          <Slider name="Jockey" value={l} set={slide} min={5} max={95} step={0.1} show={`${num(l)} cm`} />
          <Choice name="The unknown wire is in the" value={side} set={change(setSide)} options={[["left", "left gap"], ["right", "right gap"]]} />
        </>
      )}
      goals={[
        ["Slide the jockey until the needle rests, and read X.", rests, "No current through G means that both ends of it have the same potential: $\\dfrac{X}{R}=\\dfrac{l}{100-l}$."],
        ["Choose the known resistor so that the needle rests between 45 and 55 cm.", rests && l >= 45 && l <= 55, "In the middle a small error in $l$ changes the result least. That is why you choose $R$ close to $X$."],
        ["Balance it. Then swap both gaps, balance again and compare the lengths.", found.includes(key(side)) && found.includes(key(flip[side])), "The new length is $100-l$. The mean of both results removes the error of the ends of the wire."],
      ]}
      graph={(
        <Graph label="Your readings" x={[0, 100]} y={[-40, 40]} xName="Jockey in cm" yName="Current through G in mA">
          {(v) => (
            <>
              {seen.map(([at, i]) => <Dot key={at} x={v.X(at)} y={v.Y(clamp(i, -40, 40))} r={2.6} color={PURPLE} />)}
              <Dot x={v.X(l)} y={v.Y(clamp(milli, -40, 40))} r={6} color={HOT} />
              {seen.length < 3 && <Note x={v.X(50)} y={v.Y(40) + 22} size={13} clear>Move the jockey, and your readings draw the curve.</Note>}
            </>
          )}
        </Graph>
      )}
      formula={rests ? `$$X=${side === "left" ? "R\\cdot\\frac{l}{100-l}" : "R\\cdot\\frac{100-l}{l}"}=${known}\\cdot\\frac{${side === "left" ? tex(l) : tex(100 - l)}}{${side === "left" ? tex(100 - l) : tex(l)}}=${tex(result, 2)}\\ \\Omega$$` : `$$\\text{At balance:}\\quad\\frac{X}{R}=\\frac{${side === "left" ? "l}{100-l" : "100-l}{l"}}$$`}
    />
  );
}
