import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Dot, Flow, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import { cell } from "./science";
import useTime from "./useRoom";

const BLUE = "var(--accent-blue)";
// Standard potential, electrons of the ion, name, sign of the ion, the colour of the metal and of the solution
const METALS = {
  mg: [-2.37, 2, "Magnesium", "Mg", "²⁺", "#a8b3bd", "#8fb7d8"], zn: [-0.76, 2, "Zinc", "Zn", "²⁺", "#8b98a7", "#9fc3dc"], fe: [-0.44, 2, "Iron", "Fe", "²⁺", "#7d7772", "#a9cf9b"],
  cu: [0.34, 2, "Copper", "Cu", "²⁺", "#c9743b", "#3f9be0"], ag: [0.8, 1, "Silver", "Ag", "⁺", "#c9ced6", "#b9c6d6"],
};
const OPTIONS = Object.entries(METALS).map(([key, [e, , name]]) => [key, `${name} ${num(e, 2)} V`]);
const strong = (x) => (x >= 0 ? `${num(10 ** x, 1)} M` : `${num(10 ** x, Math.ceil(-x))} M`);

export default function Cell({ id }) {
  const [left, setLeft] = useState("zn");
  const [right, setRight] = useState("cu");
  const [cl, setCl] = useState(0);
  const [cr, setCr] = useState(0);
  const [t, setT] = useState(0);
  const [moving] = useState(() => !lessMotion());

  const [L, Rr] = [METALS[left], METALS[right]];
  const { standard, volts } = cell(L, 10 ** cl, Rr, 10 ** cr);
  const works = Math.abs(volts) > 0.0005;
  useTime(moving && works, (passed) => setT(t + passed));
  const toRight = volts > 0; // Electrons run through the wire to the plus side
  const [minus, plus, cMinus, cPlus] = toRight ? [L, Rr, cl, cr] : [Rr, L, cr, cl];
  const n = (minus[1] * plus[1]) / (minus[1] === plus[1] ? minus[1] : 1);
  const logQ = cMinus * (n / minus[1]) - cPlus * (n / plus[1]);
  const e0 = Math.abs(volts) < 0.0005 ? 0 : plus[0] - minus[0];
  const times = (metal) => (n / metal[1] > 1 ? n / metal[1] : "");
  const ion = (metal) => `\\text{${metal[3]}}^{${metal[1] > 1 ? metal[1] : ""}+}`;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Two glasses with a metal and a solution each, joined by a wire and a salt bridge" ratio={0.56} low={310} high={410}>
          {(w, h) => {
            const wide = Math.min(170, w * 0.36);
            const [a, b] = [w * 0.26, w * 0.74];
            const [top, bottom] = [h * 0.45, h - 44];
            const wire = [[a, h * 0.4], [a, 40], [b, 40], [b, h * 0.4]];
            return (
              <>
                {[[a, L, cl, !toRight], [b, Rr, cr, toRight]].map(([x, metal, c, isPlus], i) => (
                  <g key={i}>
                    <path d={`M${x - wide / 2} ${top + 16}V${bottom - 12}q0 12 12 12H${x + wide / 2 - 12}q12 0 12 -12V${top + 16}Z`} fill={metal[6]} opacity={clamp(0.34 + c * 0.09, 0.1, 0.5)} />
                    <Line d={`M${x - wide / 2} ${top - 10}V${bottom - 12}q0 12 12 12H${x + wide / 2 - 12}q12 0 12 -12V${top - 10}`} color={INK} />
                    <rect x={x - 14} y={h * 0.36} width="28" height={bottom - h * 0.36 - 22} rx="3" fill={metal[5]} stroke={INK} strokeWidth="1.4" />
                    {works && moving && [0, 1, 2].map((k) => {
                      const s = (t * 0.45 + k / 3) % 1;
                      const out = isPlus ? 1 - s : s; // Ions leave the minus side and settle on the plus side
                      return <Dot key={k} x={x + (k % 2 ? 1 : -1) * (16 + out * (wide / 2 - 28))} y={top + 40 + k * ((bottom - top - 74) / 2) + 6 * Math.sin(5 * s + k)} r={5} color={metal[5]} stroke={INK} strokeWidth="1.2" opacity={Math.sin(Math.PI * s)} />;
                    })}
                    <Note x={x} y={bottom - 6} color={INK} size={13} clear>{metal[3]}{metal[4]} {strong(c)}</Note>
                    <Note x={x + (i ? 26 : -26)} y={h * 0.36 + 6} at={i ? "start" : "end"} size={20} color={works ? (isPlus ? HOT : BLUE) : undefined}>{works ? (isPlus ? "+" : "−") : ""}</Note>
                    <Note x={x} y={h - 12} size={13}>{!works ? "nothing happens" : isPlus ? "metal settles here" : "metal dissolves here"}</Note>
                  </g>
                ))}
                <path d={`M${a + wide / 2 - 22} ${bottom - 46}V${top - 18}q0 -16 16 -16H${b - wide / 2 + 6}q16 0 16 16V${bottom - 46}`} stroke="var(--bg-hover)" strokeWidth="15" strokeLinecap="butt" /><path d={`M${a + wide / 2 - 22} ${bottom - 46}V${top - 18}q0 -16 16 -16H${b - wide / 2 + 6}q16 0 16 16V${bottom - 46}`} stroke={LINE} strokeWidth="1.4" strokeDasharray="2 6" />
                <Line d={through(wire)} color={INK} />
                {works && <Flow on={wire} t={t} rate={(toRight ? 1 : -1) * clamp(Math.abs(volts) * 1.6, 0.3, 4)} color={BLUE} r={3} />}
                <circle cx={w / 2} cy="40" r="31" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2" />
                <Note x={w / 2} y={45} color={INK} size={14}>{num(Math.abs(volts), 2)} V</Note>
                <Note x={w / 2 + (toRight ? -46 : 46)} y={30} at={toRight ? "end" : "start"} size={13}>{works ? (toRight ? "e⁻ →" : "← e⁻") : ""}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Voltage", `${num(Math.abs(volts), 3)} V`], ["Standard voltage", `${num(Math.abs(standard), 2)} V`], ["Minus side", works ? minus[2] : "–"], ["log Q", works ? num(logQ, 1) : "–"]]}
      controls={(
        <>
          <Choice name="Left metal" value={left} set={setLeft} options={OPTIONS} />
          <Slider name="Left solution, log c" value={cl} set={setCl} min={-4} max={0.3} step={0.1} show={strong(cl)} />
          <Choice name="Right metal" value={right} set={setRight} options={OPTIONS} />
          <Slider name="Right solution, log c" value={cr} set={setCr} min={-4} max={0.3} step={0.1} show={strong(cr)} />
        </>
      )}
      goals={[
        ["Choose the two metals with the highest standard voltage.", Math.abs(Math.abs(standard) - 3.17) < 0.005, "Magnesium and silver, the two ends of this list: $0.80-(-2.37)=3.17$ V. The one electron of silver does not change $E^\\circ$."],
        ["Build a zinc and copper cell with more than 1.15 V.", [left, right].sort().join() === "cu,zn" && Math.abs(volts) > 1.15, "Dilute the zinc side: $E=1.10-\\dfrac{0.059}{2}\\log\\dfrac{[Zn^{2+}]}{[Cu^{2+}]}$. Each factor of 10 only brings 0.03 V."],
        ["Get a voltage with the same metal on both sides.", left === right && Math.abs(volts) > 0.02, "A concentration cell: $E^\\circ=0$, but the two solutions want to become equal. The thin side is the minus side, there the metal dissolves."],
      ]}
      graph={(
        <Graph label="Voltage over the logarithm of Q" x={[-8.8, 8.8]} y={[Math.max(0, e0 - 0.5), e0 + 0.5]} xName="log Q" yName="Voltage in V">
          {(v) => {
            const at = (x) => [x, e0 - (0.0591 / n) * x];
            return (
              <>
                <Line d={through(trace(at, -8.8, Math.min(8.8, (e0 * n) / 0.0591), 2).map(v.at))} color={BLUE} w={2.4} />
                <Line d={`M${v.X(0)} ${v.Y(Math.max(0, e0 - 0.5))}V${v.Y(e0)}`} dash />
                {works && <Dot x={v.X(clamp(logQ, -8.8, 8.8))} y={v.Y(Math.abs(volts))} r={6} color={HOT} />}
                <Note x={v.X(8.8) - 4} y={v.Y(e0 + 0.5) + 16} at="end" size={13} clear>falls by {num(59.1 / n, 1)} mV for each factor of 10</Note>
              </>
            );
          }}
        </Graph>
      )}
      formula={works ? `$$E=E^\\circ-\\frac{0.0591}{${n}}\\log\\frac{[${ion(minus)}]${times(minus) && `^${times(minus)}`}}{[${ion(plus)}]${times(plus) && `^${times(plus)}`}}=${tex(e0, 2)}-\\frac{0.0591}{${n}}\\cdot(${tex(logQ, 1)})=${tex(Math.abs(volts), 3)}\\text{ V}$$` : "$$E=0:\\ \\text{the same metal and the same concentration on both sides}$$"}
    />
  );
}
