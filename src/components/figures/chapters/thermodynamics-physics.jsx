import { Arrow, Axes, Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, mix, part, range, soft, through, trace } from "../math";
import { Gas, Heat, Thermo } from "./kit-physics-a";

/** A lying cylinder with gas. `length` is the part with gas in px and `deep` how strong the gas looks. */
const Cylinder = ({ x = 60, y, length, room = 290, h = 34, deep = 0.25, children }) => (
  <g>
    <rect x={x} y={y} width={length} height={h} fill={HOT} fillOpacity={deep} />{children}
    <Line d={`M${x + room} ${y - 2}H${x}V${y + h + 2}H${x + room}`} color={INK} w={2.4} />
    <path d={`M${x + length} ${y}v${h}`} stroke={INK} strokeWidth="7" strokeLinecap="butt" /><Line d={`M${x + length + 4} ${y + h / 2}h34`} color={INK} w={3} />
  </g>
);

export function FirstLaw({ done }) {
  const J = 0.5; // Height of 1 J in px
  return (
    <Scene label="A gas is compressed: 200 J of work goes in and 50 J of heat goes out" seconds={4.6} height={204} done={done}>
      {(t) => {
        const [work, heat] = [soft(part(t, 0.4, 2)), soft(part(t, 2.2, 3.2))];
        const length = mix(170, 104, work);
        const level = done ? 200 * work - 50 * heat : 0;
        return (
          <>
            <Cylinder x={24} y={62} h={70} length={length} room={186} deep={0.2 + 0.2 * work}><Gas x={24} y={62} w={length - 4} h={70} n={10} way={40 * t} /></Cylinder>
            <Arrow from={[270, 97]} to={[24 + length + 44, 97]} color={INK} w={4} /><Note x={250} y={82} color={INK}>200 J</Note>
            {t > 2.5 && <><Arrow from={[80, 138]} to={[80, 138 + 30 * heat]} w={3} /><Note x={92} y={164} at="start" color={HOT}>50 J of heat</Note></>}
            <Line d="M304 160H384" /><Note x={344} y={178}>energy inside</Note>
            <rect x="322" y={160 - 40 - Math.max(0, level) * J} width="44" height={40 + Math.max(0, level) * J} fill={HOT} fillOpacity="0.3" stroke={HOT} strokeWidth="2" />
            <Line d="M312 120H376" dash w={1.4} />
            {done && heat === 1 && <><Line d="M322 20H366" dash color={SOFT} w={1.5} /><Note x={314} y={64} at="end" color={GOOD} size={16}>+150 J</Note><Note x={104} y={36} color={GOOD}>200 J in, 50 J out</Note></>}
            {!done && t > 3.2 && <Note x={344} y={108} color={HOT}>± ? J</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SteadyPressure({ done }) {
  const [px, py] = [(v) => 60 + v * 48, (p) => 142 - p * 46];
  return (
    <Scene label="A gas expands from 2 L to 5 L at a constant pressure of 2 × 10⁵ Pa" seconds={4} height={228} done={done}>
      {(t) => {
        const v = mix(2, 5, soft(part(t, 0.4, 3)));
        return (
          <>
            {done && v > 2 && <path d={`M${px(2)} ${py(0)}V${py(2)}H${px(v)}V${py(0)}Z`} fill={GOOD} fillOpacity="0.24" />}
            <Axes x={60} y={142} right={310} up={128} xName="V in L" yName="P in 10⁵ Pa" xTicks={[[px(2), "2"], [px(5), "5"]]} yTicks={[[py(2), "2"]]} />
            <Line d={`M60 ${py(2)}H${px(2)}M${px(2)} ${py(2)}V142M${px(5)} ${py(2)}V142`} dash color={SOFT} w={1.5} />
            <Line d={`M${px(2)} ${py(2)}H${px(5)}`} color={HOT} w={2.8} /><Arrow from={[px(3), py(2)]} to={[px(3.9), py(2)]} />
            <Dot x={px(v)} y={py(2)} r={6.5} />
            <Cylinder y={184} length={v * 48} room={284} deep={0.25} />
            {done && t > 3 && <Note x={px(3.5)} y={py(1) + 5} color={GOOD} size={15}>area: 600 J</Note>}
            {!done && <Note x={px(3.5)} y={py(1) + 5} color={HOT}>work: ? J</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** A stream of energy from one place to another. It is as wide as the energy. */
const Stream = ({ from: [x1, y1], to: [x2, y2], w, t, color }) => {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${turn})`}>
      <path d={`M0 ${-w / 2}H${length - 14}V${-w / 2 - 6}L${length} 0L${length - 14} ${w / 2 + 6}V${w / 2}H0Z`} fill={color} fillOpacity="0.4" />
      <path d={`M2 0H${length - 12}`} stroke={color} strokeWidth="2.4" strokeDasharray="7 9" strokeDashoffset={-t * 32} strokeLinecap="butt" />
    </g>
  );
};
/** An engine between a hot and a cold body. `flows` are the widths of the three streams once it is solved: hot, cold, work. */
function Engine({ label, done, back, bodies, flows, words, after }) {
  const [hot, cold, work] = done ? flows : [14, 14, 14];
  const [left, right] = [[[112, 74], [164, 74]], [[236, 74], [288, 74]]];
  const down = [[200, 110], [200, 156]];
  const way = ([a, b]) => (back ? { from: b, to: a } : { from: a, to: b });
  return (
    <Scene label={label} seconds={4} height={done ? 212 : 190} done={done}>
      {(t) => (
        <>
          {bodies.map(([name, degrees, x, deep]) => <g key={name}><rect x={x} y="28" width="94" height="92" rx="6" fill={HOT} fillOpacity={deep} stroke={INK} strokeWidth="2.2" /><Note x={x + 47} y={68} color={INK}>{name}</Note><Note x={x + 47} y={90} color={INK} size={15}>{degrees}</Note></g>)}
          <Stream {...way(left)} w={hot} t={t} color={HOT} /><Stream {...way(right)} w={cold} t={t} color={back && done ? GOOD : HOT} /><Stream {...way(down)} w={work} t={t} color={back || !done ? INK : GOOD} />
          <circle cx="200" cy="74" r="35" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2.4" />
          <g transform={`translate(200 74) rotate(${(back ? -70 : 70) * t})`} stroke={LINE} strokeWidth="2.4"><path d="M18 -8A20 20 0 1 0 19 6" /><path d={back ? "M11 -4L18 -8L19 -16" : "M12 7L19 6L23 13"} /></g>
          {words.map(([text, x, y, solved, at = "middle"]) => <Note key={text} x={x} y={y} at={at} color={solved ? GOOD : text.includes("?") ? HOT : INK}>{text}</Note>)}
          {after && <Note x={200} y={204} color={GOOD} size={15}>{after}</Note>}
        </>
      )}
    </Scene>
  );
}
export const BestEngine = ({ done }) => (
  <Engine
    label="An engine between 227 °C and 27 °C" done={done} flows={[50, 30, 20]}
    bodies={[["hot", done ? "500 K" : "227 °C", 14, 0.5], ["cold", done ? "300 K" : "27 °C", 292, 0.14]]}
    words={done ? [["500 in", 138, 18], ["300 out", 262, 18], ["200 as work", 230, 142, true, "start"]] : [["work: ? %", 226, 142, false, "start"]]}
    after={done && "At best 200 of 500 become work: 40%"}
  />
);
export const EngineBackwards = ({ done }) => (
  <Engine
    label="An engine runs backwards as a refrigerator and uses 15 J of work in each cycle" done={done} back flows={[50, 40, 10]}
    bodies={[["hot", "body", 14, 0.5], ["cold", "body", 292, 0.14]]}
    words={done ? [["75 J", 138, 18], ["60 J", 262, 18, true], ["15 J of work", 226, 142, false, "start"]] : [["? J", 262, 48], ["15 J of work", 226, 142, false, "start"]]}
    after={done && "From the cold body: 75 J − 15 J = 60 J"}
  />
);

export function HeatSplits({ done }) {
  return (
    <Scene label="A gas with molecules of two atoms is heated under a piston at constant pressure" seconds={done ? 5.4 : 3.4} height={208} done={done}>
      {(t) => {
        const share = soft(part(t, 0.4, 3));
        const top = mix(112, 72, share);
        return (
          <>
            <rect x="42" y={top} width="104" height={160 - top} fill={HOT} fillOpacity={0.14 + 0.14 * share} /><Gas x={42} y={top + 2} w={104} h={158 - top} n={7} r={5} pair way={30 * t + 14 * share * t} />
            <Line d="M40 30V162H148V30" color={INK} w={3} /><path d={`M43 ${top - 4}H145`} stroke={INK} strokeWidth="8" strokeLinecap="butt" /><rect x="74" y={top - 28} width="40" height="20" rx="3" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2" />
            <Heat x={94} y={196} t={t} n={4} on={share < 1} />
            {done ? (
              <>
                <Note x={186} y={34} at="start" color={INK}>7 parts of heat</Note>
                {range(7).map((i) => {
                  const go = soft(part(t, 1 + i * 0.35, 1.8 + i * 0.35));
                  const [x, y] = i < 5 ? [186 + i * 24, 88] : [186 + (i - 5) * 24, 146];
                  return <rect key={i} x={mix(186 + i * 24, x, go)} y={mix(44, y, go)} width="19" height="19" rx="3" fill={go === 1 ? GOOD : HOT} />;
                })}
                {t > 3.4 && <Note x={316} y={103} at="start" color={GOOD}>5 inside</Note>}
                {t > 4 && <><Note x={244} y={161} at="start" color={GOOD}>2 lift the piston</Note><Note x={186} y={196} at="start" color={GOOD} size={15}>Q : ΔU : W = 7 : 5 : 2</Note></>}
              </>
            ) : <><Note x={186} y={66} at="start">heat goes in: Q</Note><Note x={186} y={92} at="start">the gas gets hotter: ΔU</Note><Note x={186} y={118} at="start">the piston rises: W</Note><Note x={186} y={150} at="start" color={HOT} size={15}>Q : ΔU : W = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlowExpansion({ done }) {
  const [px, py] = [(v) => 60 + v * 35, (T) => 146 - T * 0.29];
  const curve = (v) => [px(v), py(400 * v ** (-2 / 3))];
  return (
    <Scene label="A gas at 400 K expands slowly in an insulated cylinder to 8 times its volume" seconds={done ? 5 : 0} height={done ? 232 : 130} done={done} later>
      {(t) => {
        const v = done ? mix(1, 8, soft(part(t, 0.4, 4.2))) : 1;
        const T = 400 * v ** (-2 / 3);
        const y = done ? 184 : 46;
        return (
          <>
            {done && (
              <>
                <Axes x={60} y={146} right={320} up={134} xName="V" yName="T in K" low xTicks={[[px(1), "1"], [px(8) - 6, "8"]]} yTicks={[[py(400), "400"], [py(100), "100"]]} />
                <Line d={`M60 ${py(400)}H${px(1)}V146M60 ${py(100)}H${px(8)}V146`} dash color={SOFT} w={1.5} />
                <Line d={through(trace(curve, 1, 8, 60))} color={SOFT} w={2} /><Line d={through(trace(curve, 1, v, 60))} color={HOT} w={2.8} />
                <Dot x={curve(v)[0]} y={curve(v)[1]} /><Note x={216} y={48} at="start">work goes out, no heat in</Note>
                {v === 8 && <Note x={216} y={72} at="start" color={GOOD} size={15}>8 × V, but only ¼ of T</Note>}
              </>
            )}
            <Cylinder y={y} length={v * 35} room={320} deep={0.1 + 0.4 * (T / 400) ** 1.5} />
            <Line d={`M54 ${y - 8}H384M54 ${y + 42}H384`} color={LINE} w={5} />
            {!done && <><Line d={`M340 ${y - 2}v38`} color={HOT} dash /><Note x={78} y={y - 18} color={INK}>400 K</Note><Note x={336} y={y - 18} color={HOT}>? K</Note><Note x={78} y={y + 66}>V</Note><Note x={340} y={y + 66}>8 V</Note><Note x={210} y={y + 66} size={13}>no heat through the walls</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SteepProcess({ done }) {
  const [px, py] = [(v) => 58 + (v - 0.6) * 100, (p) => 158 - p * 118];
  const line = (power, factor = 1) => (v) => [px(v), py(factor / v ** power)];
  return (
    <Scene label="A gas expands so that P times V squared stays constant" seconds={4.6} height={done ? 234 : 200} done={done}>
      {(t) => {
        const v = mix(1, 2, soft(part(t, 0.4, 3)));
        const [x, y] = line(2)(v);
        return (
          <>
            <Axes x={58} y={158} right={320} up={146} xName="V" yName="P" low />
            {done && <><Line d={through(trace(line(1), 0.9, 3.4, 50))} color={LINE} w={1.6} dash /><Line d={through(trace(line(1, 0.5), 0.6, 3.4, 50))} color={LINE} w={1.6} dash /><Note x={px(3.4) + 6} y={py(1 / 3.4) + 4} at="start" size={13}>T</Note><Note x={px(3.4) + 6} y={py(0.5 / 3.4) + 4} at="start" size={13}>T/2</Note></>}
            <Line d={through(trace(line(2), 0.94, 3.2, 50))} color={SOFT} w={2} /><Line d={through(trace(line(2), 1, v, 40))} color={HOT} w={3} />
            <Dot x={line(2)(1)[0]} y={line(2)(1)[1]} r={4.5} color={HOT} /><Dot x={x} y={y} />
            <Note x={px(1) + 14} y={py(1) + 2} at="start" color={HOT}>PV² = constant</Note>
            {!done && <Note x={248} y={72} at="start" color={HOT}>C = ? · R</Note>}
            {done && t > 3 && (
              <>
                <Note x={232} y={26} at="start" size={13}>for each kelvin cooler:</Note>
                <rect x="232" y="38" width="120" height="13" rx="3" fill={HOT} /><Note x={360} y={49} at="start" color={HOT} size={13}>1.5 R</Note>
                <rect x="232" y="58" width="80" height="13" rx="3" fill={INK} /><Note x={272} y={86} color={INK} size={13}>work R</Note>
                <rect x="314" y="58" width="38" height="13" rx="3" fill={GOOD} /><Note x={338} y={86} color={GOOD} size={13}>heat ½ R</Note>
                <Note x={200} y={202} color={GOOD} size={15}>½ R of heat goes out for each kelvin</Note><Note x={200} y={224}>so the heat capacity is ½ R</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

export function EngineChain({ done }) {
  const y = (T) => 186 - T * 0.17;
  const Step = ({ x, from, to, words, show }) => (show ? <g><path d={`M${x - 22} ${y(from)}h44V${y(to) - 4}h-44Z`} fill={GOOD} fillOpacity="0.25" stroke={GOOD} strokeWidth="1.8" /><Note x={x} y={(y(from) + y(to)) / 2 + 3} color={GOOD} size={13}>{words}</Note></g> : null);
  return (
    <Scene label="Two engines work one after the other between 900 K and 400 K" seconds={done ? 4 : 0} height={done ? 224 : 200} done={done} later>
      {(t) => (
        <>
          <Arrow from={[52, 192]} to={[52, 14]} color={LINE} w={1.6} /><Note x={60} y={18} at="start" size={13}>T in K</Note>
          {[[900, "900"], [400, "400"], [0, "0"]].map(([T, words]) => <g key={T}><Line d={`M48 ${y(T)}h8`} w={1.6} /><Note x={42} y={y(T) + 5} at="end" size={13}>{words}</Note></g>)}
          <Line d={`M56 ${y(900)}H384`} color={INK} w={2.4} /><Line d={`M56 ${y(400)}H384`} color={INK} w={2.4} />
          {done ? (
            <>
              <Step x={150} from={900} to={650} words="250" show={t > 0.5} /><Step x={150} from={650} to={400} words="250" show={t > 1.1} />
              <Step x={300} from={900} to={600} words="× 2/3" show={t > 2} /><Step x={300} from={600} to={400} words="× 2/3" show={t > 2.6} />
              {t > 1.1 && <><Note x={182} y={y(650) + 4} at="start" color={GOOD} size={15}>650 K</Note><Note x={150} y={y(400) + 24}>equal work:</Note><Note x={150} y={y(400) + 43}>equal steps</Note></>}
              {t > 2.6 && <><Note x={332} y={y(600) + 4} at="start" color={GOOD} size={15}>600 K</Note><Note x={300} y={y(400) + 24}>equal efficiency:</Note><Note x={300} y={y(400) + 43}>equal factors</Note></>}
            </>
          ) : (
            <>
              <Line d={`M120 ${y(640)}H300`} color={HOT} dash /><Note x={308} y={y(640) + 5} at="start" color={HOT} size={15}>T = ?</Note>
              {[[900, 640, "engine 1"], [640, 400, "engine 2"]].map(([a, b, words]) => <g key={words}><Arrow from={[150, y(a) + 3]} to={[150, y(b) - 2]} w={3} /><rect x="172" y={(y(a) + y(b)) / 2 - 13} width="78" height="26" rx="5" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={211} y={(y(a) + y(b)) / 2 + 5} color={INK} size={13}>{words}</Note></g>)}
              <Note x={142} y={y(780)} at="end" size={13}>heat</Note>
            </>
          )}
        </>
      )}
    </Scene>
  );
}

export function PressureWithVolume({ done }) {
  const [px, py] = [(v) => 58 + v * 78, (p) => 158 - p * 58];
  const warm = (T) => (v) => [px(v), py(T / v)];
  return (
    <Scene label="The pressure of a gas grows in proportion to its volume" seconds={4.4} height={done ? 212 : 194} done={done}>
      {(t) => {
        const v = mix(1, 2, soft(part(t, 0.4, 2.6)));
        return (
          <>
            {done && <path d={through([[px(1), py(0)], [px(1), py(1)], [px(v), py(v)], [px(v), py(0)]], true)} fill={GOOD} fillOpacity="0.26" />}
            <Axes x={58} y={158} right={230} up={146} xName="V" yName="P" low xTicks={done ? [[px(1), "V"], [px(2), "2V"]].map(([x, words]) => [x, words === "V" ? "V₁" : "2V₁"]) : [[px(1), "V₁"]]} />
            {done && <><Line d={through(trace(warm(1), 0.42, 2.7, 40))} dash w={1.6} /><Line d={through(trace(warm(4), 1.68, 2.75, 40))} dash w={1.6} /><Note x={px(2.72) + 4} y={py(1 / 2.7) + 2} at="start" size={13}>T</Note><Note x={px(2.75) + 5} y={py(4 / 2.75) + 4} at="start" size={13}>4T</Note></>}
            <Line d={`M${px(0)} ${py(0)}L${px(2.35)} ${py(2.35)}`} color={SOFT} w={2} /><Line d={through([[px(1), py(1)], [px(v), py(v)]])} color={HOT} w={3} />
            <Dot x={px(v)} y={py(v)} />
            <Note x={px(0.98)} y={py(2.05)} color={HOT}>P = aV</Note>
            {!done && <Note x={300} y={92} at="start" color={HOT}>and T ?</Note>}
            {done && t > 2.8 && (
              <>
                <Note x={308} y={34} at="start" color={INK}>heat</Note>
                {range(4).map((i) => <rect key={i} x={308 + i * 19} y="44" width="16" height="16" rx="3" fill={i ? HOT : GOOD} />)}
                <Note x={308} y={82} at="start" color={GOOD}>¼ is work</Note><Note x={308} y={124} at="start" color={GOOD}>2 × V, 4 × T</Note>
                <Note x={200} y={203} color={GOOD} size={15}>T grows with V², so C = 2R</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}
