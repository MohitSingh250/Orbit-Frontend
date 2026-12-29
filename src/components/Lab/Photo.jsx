import { useState } from "react";
import { num, tex } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, range, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Slider, Stage } from "./parts";
import { lightColor, photo } from "./science";
import useTime from "./useRoom";

const BLUE = "var(--accent-blue)";
const METALS = { cs: ["Caesium", 2.14], na: ["Sodium", 2.75], al: ["Aluminium", 4.28], cu: ["Copper", 4.65] };
const PACE = 0.55; // How fast an electron with 1 eV crosses the tube, in tubes per second
const chance = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export default function Photo({ id }) {
  const [metal, setMetal] = useState("na");
  const [nm, setNm] = useState(500);
  const [light, setLight] = useState(4);
  const [volts, setVolts] = useState(1);
  const [plot, setPlot] = useState("current");
  const [low, setLow] = useState(null); // The weakest light with which the current was stopped in this setup
  const [t, setT] = useState(3);
  const [moving] = useState(() => !lessMotion());
  useTime(moving, (passed) => setT(t + passed));

  const [name, work] = METALS[metal];
  const now = photo(work, nm, volts, light);
  const stopped = now.fastest > 0 && now.current === 0;
  const setup = `${metal}-${nm}-${volts}`;
  const brighten = (to) => {
    if (stopped) setLow({ setup, from: low?.setup === setup ? Math.min(low.from, light) : light });
    setLight(to);
  };
  const color = lightColor(nm) || (nm < 400 ? "#a78bfa" : "#b45353");

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Light falls on a metal plate in a tube without air" ratio={0.5} low={280} high={380}>
          {(w, h) => {
            const [x0, x1, top, bottom] = [w * 0.2, w * 0.86, 62, h - 74];
            const mid = (top + bottom) / 2;
            const lamp = [w * 0.52, 22];
            const gap = 0.42 / light;
            const first = Math.max(0, Math.ceil((t - 4) / gap));
            const electrons = !now.fastest ? [] : range(Math.floor(t / gap) - first + 1).flatMap((n) => {
              const i = first + n;
              const energy = now.fastest * (0.04 + 0.96 * chance(i));
              const age = t - i * gap;
              const way = Math.sqrt(energy) * PACE * age + (PACE * PACE * volts * age * age) / 4;
              return way < 0 || way > 1 ? [] : [[i, x0 + 8 + way * (x1 - x0 - 16), top + 12 + (bottom - top - 24) * chance(i + 0.5)]];
            });
            return (
              <>
                <rect x={x0 - 26} y={top - 14} width={x1 - x0 + 52} height={bottom - top + 28} rx="26" stroke={LINE} strokeWidth="2" fill="color-mix(in srgb, var(--accent-blue) 5%, transparent)" />
                <path d={`M${lamp[0] - 12} ${lamp[1]}L${x0 + 5} ${top + 4}V${bottom - 4}L${lamp[0] + 12} ${lamp[1]}Z`} fill={color} opacity={0.05 + 0.022 * light} />
                {range(light).map((i) => <Line key={i} d={`M${lamp[0]} ${lamp[1]}L${x0 + 6} ${top + ((i + 0.5) * (bottom - top)) / light}`} color={color} w={2.4} className="lab-flow" />)}
                <g transform={`translate(${lamp[0]} ${lamp[1]})`}><rect x="-24" y="-14" width="48" height="24" rx="8" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" /><circle cy="10" r="7" fill={color} /></g>
                <rect x={x0 - 6} y={top} width="12" height={bottom - top} rx="3" fill="var(--text-tertiary)" />
                <rect x={x1 - 6} y={top} width="12" height={bottom - top} rx="3" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" />
                {electrons.map(([i, x, y]) => <Dot key={i} x={x} y={y} r={4} color={BLUE} />)}
                <Line d={`M${x0} ${bottom}V${h - 34}H${w * 0.44}M${w * 0.6} ${h - 34}H${x1}V${bottom}`} color={INK} />
                <rect x={w * 0.44} y={h - 50} width={w * 0.16} height="32" rx="6" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" />
                <Note x={w * 0.52} y={h - 29} color={INK}>{num(volts)} V</Note>
                <Note x={x0} y={h - 13} size={13}>{name}</Note>
                <Note x={(x0 + x1) / 2} y={mid - 4} size={15} color={now.fastest ? HOT : undefined} clear>{!now.fastest ? "One photon has too little energy" : stopped ? "Even the fastest electron turns back" : ""}</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["One photon", `${num(now.photon, 2)} eV`], ["Fastest electron", now.fastest ? `${num(now.fastest, 2)} eV` : "–"], ["Current", `${num(now.current)} µA`], ["Longest wavelength", `${num(now.limit, 0)} nm`]]}
      controls={(
        <>
          <Choice name="Metal" value={metal} set={setMetal} options={Object.entries(METALS).map(([key, [words, w0]]) => [key, `${words}, ${w0} eV`])} />
          <Slider name="Wavelength" value={nm} set={setNm} min={150} max={700} step={5} show={`${nm} nm`} />
          <Slider name="Light, photons" value={light} set={brighten} min={1} max={10} show={`${light} × 10¹³ per s`} />
          <Slider name="Voltage of the right plate" value={volts} set={setVolts} min={-5} max={5} step={0.1} show={`${num(volts)} V`} />
          <Choice quiet name="Graph" value={plot} set={setPlot} options={[["current", "Current and voltage"], ["energy", "Energy and frequency"]]} />
        </>
      )}
      goals={[
        ["Find the longest wavelength that still frees electrons from sodium.", metal === "na" && nm === 450, "One photon must bring at least the work function: $\\lambda_{max}=\\dfrac{1240}{2.75}=451$ nm. With a longer wavelength no light is bright enough."],
        ["Stop the current with the voltage. Then make the light twice as bright.", stopped && low?.setup === setup && light >= 2 * low.from, "It stays at zero. More light means more electrons, but not faster ones: $eV_0=h\\nu-\\phi$ has no brightness in it."],
        ["Find a metal and a wavelength for which 2 V are just enough to stop every electron.", Math.abs(now.fastest - 2) < 0.06 && stopped && volts > -2.15, "The photon must bring 2 eV more than the work function of your metal: $h\\nu=\\phi+2$ eV."],
      ]}
      graph={plot === "current" ? (
        <Graph label="Current over voltage" x={[-5, 5]} y={[0, 17]} xName="Voltage in V" yName="Current in µA">
          {(v) => (
            <>
              <Line d={through(trace((x) => [x, photo(work, nm, x, light).current], -5, 5, 200).map(v.at))} color={BLUE} w={2.4} />
              {now.fastest > 0 && now.fastest < 5 && <><Line d={`M${v.X(-now.fastest)} ${v.Y(0) + 5}v-24`} color={HOT} /><Note x={v.X(-now.fastest)} y={v.Y(0) - 26} size={13} clear>−{num(now.fastest, 2)} V</Note></>}
              <Dot x={v.X(volts)} y={v.Y(now.current)} r={6} color={HOT} />
            </>
          )}
        </Graph>
      ) : (
        <Graph label="Energy of the fastest electrons over the frequency" x={[0, 20]} y={[-5, 5]} xName="Frequency in 10¹⁴ Hz" yName="Fastest electron in eV">
          {(v) => (
            <>
              {Object.entries(METALS).map(([key, [, w0]]) => {
                const start = w0 / 0.4136;
                return <g key={key} opacity={key === metal ? 1 : 0.35}><Line d={`M${v.X(0)} ${v.Y(-w0)}L${v.X(start)} ${v.Y(0)}`} color={key === metal ? BLUE : LINE} dash /><Line d={`M${v.X(start)} ${v.Y(0)}L${v.X(20)} ${v.Y(20 * 0.4136 - w0)}`} color={key === metal ? BLUE : LINE} w={2.4} /></g>;
              })}
              <Dot x={v.X(2997.9 / nm)} y={v.Y(clamp(now.fastest, 0, 5))} r={6} color={HOT} />
              <Note x={v.X(0) + 8} y={v.Y(-work) - 9} at="start" size={13} clear>−{num(work, 2)} eV</Note>
            </>
          )}
        </Graph>
      )}
      formula={`$$E=\\frac{1240}{\\lambda}=\\frac{1240}{${nm}}=${tex(now.photon, 2)}\\text{ eV}\\qquad K_{max}=E-\\phi=${tex(now.photon, 2)}-${work}${now.fastest ? `=${tex(now.fastest, 2)}\\text{ eV}` : "<0:\\ \\text{no electrons}"}$$`}
    />
  );
}
