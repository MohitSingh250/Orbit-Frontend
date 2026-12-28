import { useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, rad, through, trace } from "../figures/math";
import { Bench, Graph, Handle, Slider, Stage } from "./parts";
import { circuit } from "./science";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const F = [20, 200];

export default function Resonance({ id }) {
  const [r, setR] = useState(40);
  const [mh, setMh] = useState(100);
  const [uf, setUf] = useState(40);
  const [f, setF] = useState(45);
  const { xl, xc, z, current, angle, best } = circuit(r, mh, uf, f);
  const [vr, vl, vc] = [current * r, current * xl, current * xc];
  const top = Math.max(0.1, Math.ceil((10 / r) * 11) / 10);

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="The voltages of a resistor, a coil and a capacitor as arrows, and two waves" ratio={0.5} low={270} high={380}>
          {(w, h) => {
            const [ox, oy] = [w * 0.1 + 10, h / 2];
            const unit = Math.min((h / 2 - 34) / Math.max(vl, vc, 10), (w * 0.3) / 10);
            const [ax, up, dn, net] = [ox + vr * unit, oy - vl * unit, oy + vc * unit, oy - (vl - vc) * unit];
            const v = view(w, h, [0, 720], [-1.2, 1.2], { pad: [w * 0.52, 14, 40, 40] });
            const short = w < 520;
            const wave = (shift, high) => through(trace((d) => [d, high * Math.sin(rad(d - shift))], 0, 720, 120).map(v.at));
            return (
              <>
                <Arrow from={[ox, oy]} to={[ox, up]} color={PURPLE} w={3} />
                <Arrow from={[ox, oy]} to={[ox, dn]} color={BLUE} w={3} />
                <Arrow from={[ox, oy]} to={[ax, oy]} color={INK} w={3} />
                {Math.abs(net - oy) > 3 && <Line d={`M${ax} ${oy}V${net}M${ox} ${net}H${ax}`} dash w={1.4} />}
                <Arrow from={[ox, oy]} to={[ax, net]} color={HOT} w={3.4} />
                <Note x={ox + 10} y={up + 6} at="start" size={13} clear>{short ? "L" : "coil"} {num(vl)} V</Note>
                <Note x={ox + 10} y={dn + 4} at="start" size={13} clear>{short ? "C" : "capacitor"} {num(vc)} V</Note>
                <Note x={ax + 8} y={oy + (net < oy ? 17 : -9)} at="start" size={13} clear>{short ? "R" : "resistor"} {num(vr)} V</Note>
                <Line d={`M${v.X(0)} ${v.Y(0)}H${v.X(720)}`} w={1.3} />
                <Line d={wave(0, 1)} color={HOT} w={2.4} />
                <Line d={wave(angle, 0.7)} color={INK} w={2.4} />
                {[[HOT, "voltage of the source"], [INK, "current"]].map(([color, words], i) => <g key={words}><Line d={`M${v.X(0) + i * (short ? 74 : 164)} 17h12`} color={color} w={3} /><Note x={v.X(0) + 17 + i * (short ? 74 : 164)} y={21} at="start" size={12.5}>{short && !i ? "voltage" : words}</Note></g>)}
                <Note x={(v.X(0) + v.X(720)) / 2} y={h - 14} size={13}>{Math.abs(angle) < 1 ? "in step" : angle > 0 ? `the current is ${num(angle, 0)}° behind` : `the current is ${num(-angle, 0)}° ahead`}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Current", `${num(current * 1000, 0)} mA`], ["Impedance, Z", `${num(z)} Ω`], ["Power factor", num(Math.cos(rad(angle)), 2)], ["Power", `${num(current * current * r, 2)} W`]]}
      controls={(
        <>
          <Slider name="Frequency" value={f} set={setF} min={F[0]} max={F[1]} step={0.5} show={`${num(f)} Hz`} />
          <Slider name="Resistor" value={r} set={setR} min={5} max={100} step={5} show={`${r} Ω`} />
          <Slider name="Coil" value={mh} set={setMh} min={20} max={200} step={10} show={`${mh} mH`} />
          <Slider name="Capacitor" value={uf} set={setUf} min={10} max={100} step={5} show={`${uf} µF`} />
          <p className="text-[13px] text-faint">The source always gives 10 V.</p>
        </>
      )}
      goals={[
        ["Find the frequency with the largest current.", Math.abs(f / best - 1) < 0.012, "Resonance: $X_L=X_C$, so $f_0=\\dfrac1{2\\pi\\sqrt{LC}}$. The resistor makes the peak lower and wider, but it does not move it."],
        ["Get more than 30 V on the capacitor, although the source gives only 10 V.", vc > 30, "Coil and capacitor pull in opposite directions, so each of them can be larger than the source. At resonance they are $Q=\\frac{1}{R}\\sqrt{\\frac LC}$ times larger."],
        ["Let the current be 45° ahead of the voltage.", Math.abs(angle + 45) < 1.2, "$X_C-X_L=R$, below resonance, where the capacitor wins. The power is half of the largest one, and the power factor is $\\frac1{\\sqrt2}$."],
      ]}
      graph={(
        <Graph label="Current for each frequency" x={F} y={[0, top * 1000]} xName="Frequency in Hz" yName="Current in mA">
          {(g) => (
            <>
              <Line d={through(trace((x) => [x, circuit(r, mh, uf, x).current * 1000], ...F, 240).map(g.at))} color={HOT} w={2.4} />
              <Line d={`M${g.X(f)} ${g.Y(0)}V${g.Y(current * 1000)}`} dash w={1.4} color={LINE} />
              <Handle x={g.X(f)} y={g.Y(current * 1000)} onMove={(x) => setF(snap(clamp(g.back(x, 0)[0], ...F), 0.5))} />
            </>
          )}
        </Graph>
      )}
      formula={`$$Z=\\sqrt{R^2+(X_L-X_C)^2}=\\sqrt{${r}^2+(${tex(xl)}-${tex(xc)})^2}=${tex(z)}\\;\\Omega$$`}
    />
  );
}
