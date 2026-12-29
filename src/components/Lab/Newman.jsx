import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, rad, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";
import { TWIST, enough } from "./science";
import useTime from "./useRoom";

const BLUE = "var(--accent-blue)";
const CARE = 3; // A drawing counts as exact within so many degrees
const wrap = (d) => ((d % 360) + 360) % 360;
const near = (d, ...places) => places.some((place) => Math.abs(((d - place + 540) % 360) - 180) <= CARE);

export default function Newman({ id }) {
  const [molecule, setMolecule] = useState("butane");
  const [angle, setAngle] = useState(100);
  const [pace, setPace] = useState(null); // Degrees per second while it swings freely
  const [rest, setRest] = useState(null); // Where it came to rest after it was let go

  const energy = TWIST[molecule];
  const butane = molecule === "butane";
  useTime(pace !== null, (passed) => {
    let [d, v] = [angle, pace];
    for (let i = 0; i < 6; i++) {
      const slope = energy(d + 0.5) - energy(d - 0.5);
      v = (v - slope * 2600 * (passed / 6)) * Math.exp(-3.2 * (passed / 6));
      d += v * (passed / 6);
    }
    const still = Math.abs(v) < 3 && Math.abs(energy(d + 0.5) - energy(d - 0.5)) < 0.01;
    setAngle(wrap(d));
    setPace(still ? null : v);
    if (still) setRest({ molecule, angle: wrap(d) });
  });
  const turn = (to) => {
    setPace(null);
    setAngle(Math.round(wrap(to)));
    setRest(null);
  };
  const now = energy(angle);
  const eclipsed = near(angle, 0, 120, 240);
  const form = !butane ? (eclipsed ? "Eclipsed" : near(angle, 60, 180, 300) ? "Staggered" : "Skew")
    : near(angle, 0) ? "Fully eclipsed" : near(angle, 180) ? "Anti" : eclipsed ? "Eclipsed" : near(angle, 60, 64, 68, 300, 296, 292) ? "Gauche" : "Skew";

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Looking along the bond between two carbon atoms" ratio={0.56} low={300} high={400}>
          {(w, h) => {
            const [cx, cy, r] = [w / 2, h / 2 + 4, Math.min(w, h) * 0.15];
            const long = r * 2.05;
            const at = (d, length) => [cx + length * Math.sin(rad(d)), cy - length * Math.cos(rad(d))];
            const heat = now / 20;
            const group = (d, back, words) => {
              const [x, y] = at(d, long + (words === "H" ? 0 : 6));
              const [sx, sy] = back ? at(d, r) : [cx, cy];
              const big = words !== "H";
              return (
                <g key={`${back}-${d}`}>
                  <Line d={`M${sx} ${sy}L${x} ${y}`} color={back ? LINE : INK} w={back ? 4 : 5} />
                  <circle cx={x} cy={y} r={big ? 21 : 14} fill={big ? `color-mix(in srgb, ${back ? BLUE : HOT} 32%, var(--stage))` : "var(--bg-tertiary)"} stroke={big ? (back ? BLUE : HOT) : LINE} strokeWidth="2" />
                  <Note x={x} y={y + 5} color={INK} size={big ? 14 : 13}>{words}</Note>
                </g>
              );
            };
            const side = butane ? "CH₃" : "H";
            const [hx, hy] = at(angle, long + (butane ? 6 : 0));
            const [ax, ay] = at(0, r * 0.62);
            const [bx, by] = at(angle, r * 0.62);
            return (
              <>
                <circle cx={cx} cy={cy} r={long + 34} fill={`color-mix(in srgb, var(--color-error) ${Math.round(heat * 24)}%, transparent)`} className="lab-tint" />
                {[120, 240].map((d) => group(angle + d, true, "H"))}
                {group(angle, true, side)}
                <circle cx={cx} cy={cy} r={r} fill="var(--stage)" stroke={INK} strokeWidth="2.4" />
                {[120, 240].map((d) => group(d, false, "H"))}
                {group(0, false, side)}
                <circle cx={cx} cy={cy} r="5" fill={INK} />
                {angle > 6 && angle < 354 && <path d={`M${ax} ${ay}A${r * 0.62} ${r * 0.62} 0 ${angle > 180 ? 1 : 0} 1 ${bx} ${by}`} stroke={HOT} strokeWidth="2" />}
                <Handle x={hx} y={hy} onMove={(x, y) => turn((Math.atan2(x - cx, cy - y) * 180) / Math.PI)}><circle r="26" fill="transparent" /></Handle>
                {pace === null && now > 4 && <Arrow from={at(angle + 14, long + 36)} to={at(angle + 14 - 18 * Math.sign(energy(angle + 1) - energy(angle - 1)), long + 40)} color={HOT} />}
                <Note x={18} y={30} at="start" size={18} color={INK}>{form}</Note>
                <Note x={18} y={52} at="start">{num(angle, 0)}°{w < 460 ? "" : <> between the two {side}</>}</Note>
                <Note x={w - 16} y={h - 14} at="end" size={13}>{w < 460 ? "" : "blue: on the back carbon"}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Form", form], ["Angle", `${num(angle, 0)}°`], ["Energy", `${num(now)} kJ/mol`], ["As likely as the best", `${num(100 * enough(now, 298), now > 8 ? 2 : 0)} %`]]}
      controls={(
        <>
          <Choice name="Molecule" value={molecule} set={(to) => { setMolecule(to); setPace(null); setRest(null); }} options={[["ethane", "Ethane"], ["butane", "Butane"]]} />
          <Slider name="Twist" value={Math.round(angle)} set={turn} min={0} max={360} show={`${num(angle, 0)}°`} />
          <button type="button" onClick={() => setPace(pace === null ? 0 : null)} className="btn btn-primary w-full min-h-[44px]">{pace === null ? "Let it go" : "Hold it"}</button>
        </>
      )}
      goals={[
        ["Turn ethane into its best form.", !butane && near(angle, 60, 180, 300), "Staggered, at 60°, 180° and 300°. The bonds of both carbons are as far apart as they can be, 12 kJ/mol below the eclipsed form."],
        ["Turn butane into its worst form.", butane && near(angle, 0), "Fully eclipsed: both $\\text{CH}_3$ stand behind each other. Order of stability: anti > gauche > eclipsed > fully eclipsed."],
        ["Let butane go so that it comes to rest, but not in its best form.", butane && rest?.molecule === "butane" && !near(rest.angle, 180), "Gauche, about 3.5 kJ/mol above anti. It is a valley too, so the molecule stays there until it gets enough energy for the hill."],
      ]}
      graph={(
        <Graph label="Energy over the angle" x={[0, 360]} y={[0, 21]} xName="Angle in degrees" yName="Energy in kJ/mol" xTicks={[0, 60, 120, 180, 240, 300, 360].map((d) => [d, String(d)])}>
          {(v) => (
            <>
              <Line d={through(trace((d) => [d, energy(d)], 0, 360, 180).map(v.at))} color={BLUE} w={2.6} />
              <Dot x={v.X(angle)} y={v.Y(now) - 8} r={8} color={HOT} />
              {butane && [[64, "gauche"], [180, "anti"], [296, "gauche"]].map(([d, words]) => <Note key={d} x={v.X(d)} y={v.Y(energy(d)) + (d === 180 ? -26 : 18)} size={13} clear>{words}</Note>)}
            </>
          )}
        </Graph>
      )}
      formula={butane ? "$$\\text{anti}\\;(0)<\\text{gauche}\\;(\\approx3.5)<\\text{eclipsed}\\;(\\approx14)<\\text{fully eclipsed}\\;(\\approx19\\text{ kJ/mol})$$" : `$$E=\\frac{12}{2}\\,(1+\\cos3\\theta)=6\\,(1+\\cos${tex(3 * Math.round(angle), 0)}^\\circ)=${tex(now)}\\text{ kJ/mol}$$`}
    />
  );
}
