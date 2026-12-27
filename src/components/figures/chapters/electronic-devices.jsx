import { Arrow, Axes, Battery, Dot, Flow, Line, Note, Resistor, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, range, soft, through, trace } from "../math";
import { Charge, Joints, Photon } from "./kit-physics-b";

export function Arsenic({ done }) {
  const place = (i, j) => [52 + i * 74, 36 + j * 64];
  return (
    <Scene label="Silicon atoms with four bonds each. One atom is arsenic, which has five outer electrons." seconds={done ? 6 : 0} height={214} done={done} later>
      {(t) => {
        const [cx, cy] = place(2, 1);
        const go = soft(part(t, 0.6, 1.8));
        const s = Math.max(0, t - 1.8) * 0.75; // The free electron wanders between the atoms
        const [ex, ey] = [cx + 24 + go * 14 + 74 * Math.sin(s * 2.49), cy - 22 - go * 10 + 34 * Math.sin(s * 2.99)];
        return (
          <>
            {range(5).flatMap((i) => range(3).map((j) => { const [x, y] = place(i, j); return (
              <g key={`${i}${j}`}>
                {i < 4 && <g><Line d={`M${x + 16} ${y - 4}H${x + 58}M${x + 16} ${y + 4}H${x + 58}`} color={SOFT} w={1.3} /><Dot x={x + 32} y={y - 4} r={2.6} color={LINE} /><Dot x={x + 42} y={y + 4} r={2.6} color={LINE} /></g>}
                {j < 2 && <g><Line d={`M${x - 4} ${y + 16}V${y + 48}M${x + 4} ${y + 16}V${y + 48}`} color={SOFT} w={1.3} /><Dot x={x - 4} y={y + 28} r={2.6} color={LINE} /><Dot x={x + 4} y={y + 36} r={2.6} color={LINE} /></g>}
              </g>
            ); }))}
            {range(5).flatMap((i) => range(3).map((j) => { const [x, y] = place(i, j); const as = i === 2 && j === 1; return <g key={`${i}${j}`}><Ring x={x} y={y} r={15} color={as ? HOT : LINE} fill="var(--bg-tertiary)" /><Note x={x} y={y + 5} color={as ? HOT : undefined} size={13}>{as ? "As" : "Si"}</Note></g>; }))}
            {done && go === 1 && <Note x={cx - 20} y={cy + 24} color={HOT} size={15} clear>+</Note>}<Charge x={ex} y={ey} r={7.5} />
            <Note x={200} y={204} color={done ? GOOD : HOT}>{done ? "One − moves, one + stays: n-type and neutral" : "Si has 4 outer electrons, As has 5"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

/** A gate with its inputs on the left at `y` ± 12. It ends at x + 34 (NOT), x + 46 (AND, OR) or x + 54 (NAND). */
const SHAPES = { AND: "M0 -21H22A21 21 0 0 1 22 21H0Z", OR: "M-4 -21H8Q32 -20 44 0Q32 20 8 21H-4Q8 0 -4 -21Z", NOT: "M0 -12L22 0L0 12Z" };
const Gate = ({ x, y, kind, on }) => (
  <g transform={`translate(${x} ${y})`} stroke={on ? GOOD : HOT} strokeWidth="2" fill="var(--stage)">
    <path d={SHAPES[kind === "NAND" ? "AND" : kind]} />{kind === "NAND" && <circle cx="48" r="4.5" />}{kind === "NOT" && <circle cx="26.5" r="4" />}
  </g>
);
const Wire = ({ d, on }) => <Line d={d} color={on ? GOOD : LINE} w={on ? 3 : 2} />;
const PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]];
/** The results so far under a circuit. */
const Table = ({ rows, t, step, y = 200, wide }) => rows.map(([words, good], i) => t >= i * step + 0.4 && <Note key={words} x={200 + (i - (rows.length - 1) / 2) * wide} y={y} color={good ? GOOD : undefined} size={13}>{words}</Note>);

export function NandTable({ done }) {
  return (
    <Scene label="A NAND gate with two inputs, and its table" seconds={done ? 6.4 : 0} height={206} done={done} later>
      {(t) => {
        const now = Math.min(3, Math.floor(t / 1.5));
        const [a, b] = done ? PAIRS[now] : [0, 0];
        const y = a && b ? 0 : 1;
        return (
          <>
            <g transform="translate(20 16) scale(1.3)"><Wire d="M10 53H52" on={done && a} /><Wire d="M10 77H52" on={done && b} /><Wire d="M104 65H140" on={done && y} /><Gate x={52} y={65} kind="NAND" on={done && y} /></g>
            <Note x={26} y={74} at="start">{done ? `A = ${a}` : "A"}</Note><Note x={26} y={138} at="start">{done ? `B = ${b}` : "B"}</Note><Note x={200} y={90} color={done && y ? GOOD : undefined}>{done ? `Y = ${y}` : "Y"}</Note>
            {["A", "B", "Y"].map((name, i) => <Note key={name} x={272 + i * 44} y={30} color={INK}>{name}</Note>)}<Line d="M252 40H380M338 18V172" w={1.4} />
            {PAIRS.map(([p, q], i) => <g key={i}>{done && i === now && <rect x="252" y={46 + i * 32} width="128" height="28" rx="6" fill="var(--bg-hover)" />}<Note x={272} y={65 + i * 32}>{p}</Note><Note x={316} y={65 + i * 32}>{q}</Note><Note x={360} y={65 + i * 32} color={!done ? HOT : p && q ? undefined : GOOD}>{!done ? "?" : i <= now ? (p && q ? 0 : 1) : ""}</Note></g>)}
            {done && t > 5.6 && <Note x={316} y={196} color={GOOD} size={15}>1 comes 3 times</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoInverters({ done }) {
  return (
    <Scene label="A and B each go through a NOT gate, and both results go into a NAND gate" seconds={done ? 6.4 : 0} height={200} done={done} later>
      {(t) => {
        const [a, b] = done ? PAIRS[Math.min(3, Math.floor(t / 1.5))] : [0, 0];
        const [p, q] = [1 - a, 1 - b];
        const y = p && q ? 0 : 1;
        return (
          <>
            <Wire d="M56 50H120" on={done && a} /><Wire d="M56 130H120" on={done && b} /><Wire d="M151 50H206V78H240" on={done && p} /><Wire d="M151 130H206V102H240" on={done && q} /><Wire d="M293 90H340" on={done && y} />
            <Gate x={120} y={50} kind="NOT" on={done && p} /><Gate x={120} y={130} kind="NOT" on={done && q} /><Gate x={240} y={90} kind="NAND" on={done && y} />
            <Note x={48} y={55} at="end">{done ? `A = ${a}` : "A"}</Note><Note x={48} y={135} at="end">{done ? `B = ${b}` : "B"}</Note><Note x={348} y={95} at="start" color={done && y ? GOOD : undefined}>{done ? `Y = ${y}` : "Y"}</Note>
            <Note x={134} y={26} size={13}>NOT</Note><Note x={134} y={160} size={13}>NOT</Note><Note x={262} y={58} size={13}>NAND</Note>
            {done ? <><Table rows={PAIRS.map(([m, n]) => [`${m}, ${n} → ${m || n ? 1 : 0}`, m || n])} t={t} step={1.5} y={188} wide={76} />{t > 5.6 && <Note x={384} y={26} at="end" color={GOOD} size={15}>works as an OR gate</Note>}</> : <Note x={200} y={188} color={HOT}>Which single gate does the same?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const TRIPLES = [[0, 1, 0], [1, 1, 1], [1, 0, 1], [0, 0, 0]];
export function ThreeInputs({ done }) {
  return (
    <Scene label="A and B go into a NAND gate, B and C into an OR gate, and both results into an AND gate" seconds={done ? 6.4 : 0} height={214} done={done} later>
      {(t) => {
        const [a, b, c] = done ? TRIPLES[Math.min(3, Math.floor(t / 1.5))] : [0, 0, 0];
        const [p, q] = [a && b ? 0 : 1, b || c ? 1 : 0];
        const y = p && q;
        return (
          <>
            <Wire d="M56 40H140" on={done && a} /><Wire d="M56 92H92M92 64V120M92 64H140M92 120H144" on={done && b} /><Wire d="M56 144H144" on={done && c} />
            <Wire d="M193 52H226V80H256" on={done && p} /><Wire d="M184 132H226V104H256" on={done && q} /><Wire d="M299 92H342" on={done && y} /><Dot x={92} y={92} r={3.5} color={done && b ? GOOD : LINE} />
            <Gate x={140} y={52} kind="NAND" on={done && p} /><Gate x={140} y={132} kind="OR" on={done && q} /><Gate x={256} y={92} kind="AND" on={done && y} />
            {[["A", a, 40], ["B", b, 92], ["C", c, 144]].map(([name, value, py]) => <Note key={name} x={48} y={py + 5} at="end">{done ? `${name} = ${value}` : name}</Note>)}<Note x={350} y={97} at="start" color={done && y ? GOOD : undefined}>{done ? `Y = ${y}` : "Y"}</Note>
            <Note x={164} y={22} size={13}>NAND</Note><Note x={160} y={171} size={13}>OR</Note><Note x={278} y={61} size={13}>AND</Note>
            {done ? <Table rows={TRIPLES.map(([m, n, o], i) => [`${m}, ${n}, ${o} → ${i % 2 ? 0 : 1}`, !(i % 2)])} t={t} step={1.5} y={202} wide={96} /> : <Note x={200} y={202} color={HOT}>When are both parts 1?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Junction({ done }) {
  return (
    <Scene label="A p-n junction with its depletion layer and its barrier, and a battery in forward direction" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => {
        const push = done ? soft(part(t, 0.8, 2.4)) : 0;
        const w = mix(42, 14, push);
        const high = mix(52, 18, push);
        const ions = range(3).filter((i) => i * 14 + 4 < w);
        const hill = (x) => [x, 196 - (high / 2) * (1 + Math.tanh((2.2 * (x - 200)) / w))];
        return (
          <>
            <path d="M60 14H200V84H60Z" fill={HOT} fillOpacity="0.14" /><path d="M200 14H340V84H200Z" fill="var(--bg-hover)" /><path d={`M${200 - w} 14H${200 + w}V84H${200 - w}Z`} fill="var(--stage)" stroke={done && push === 1 ? GOOD : LINE} strokeWidth="1.6" strokeDasharray="4 5" /><Line d="M60 14H340V84H60ZM200 14V84" />
            {ions.flatMap((i) => [28, 49, 70].map((y) => <g key={`${i}${y}`}><Note x={200 - 8 - i * 14} y={y + 5} size={13}>−</Note><Note x={200 + 8 + i * 14} y={y + 5} size={13}>+</Note></g>))}
            {range(6).map((i) => { const y = 26 + (i % 3) * 23; const near = 200 - w - 12 - (i % 3) * 5; return <g key={i}><Ring x={(i < 3 ? 86 : 128) + push * (near - 158) * (i < 3 ? 0.4 : 1)} y={y} r={4.5} color={HOT} /><Dot x={(i < 3 ? 314 : 272) - push * (near - 158) * (i < 3 ? 0.4 : 1)} y={y} r={4.5} /></g>; })}
            {done && push === 1 && range(3).map((i) => { const s = ((t - 2.4) * 0.8 + i / 3) % 1; return <g key={i}><Dot x={mix(224, 160, s)} y={26 + i * 23} r={4.5} /><Ring x={mix(176, 240, s)} y={38 + i * 16} r={4.5} color={HOT} /></g>; })}
            <Line d="M60 49H28V124H372V49H340" /><g transform="translate(200 124)"><path d="M-4 0H4" stroke="var(--stage)" strokeWidth="5" /><path d="M-4 -13V13" stroke={LINE} strokeWidth="2" /><path d="M4 -7V7" stroke={LINE} strokeWidth="4" /></g>
            <Note x={180} y={116} at="end">+</Note><Note x={220} y={116} at="start">−</Note><Note x={48} y={30} color={HOT}>p</Note><Note x={352} y={30} color={INK}>n</Note>
            <Line d={through(trace(hill, 90, 310, 60))} color={done && push === 1 ? GOOD : HOT} w={2.6} />{done && <Line d={through(trace((x) => [x, 196 - 26 * (1 + Math.tanh((2.2 * (x - 200)) / 42))], 90, 310, 60))} dash w={1.4} />}
            <Note x={18} y={178} at="start" size={13}>barrier</Note>{done ? push === 1 && <><Note x={200} y={216} color={GOOD}>thinner layer, lower barrier: charges cross</Note></> : <Note x={200} y={216} color={HOT}>What does the battery do to both?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function LedColour({ done }) {
  return (
    <Scene label="An electron above a band gap of 2.0 eV and a hole below it" seconds={done ? 3.6 : 0} height={190} done={done} later>
      {(t) => {
        const fall = done ? part(t, 0.5, 1.3) ** 2 : 0;
        const fly = done ? part(t, 1.3, 3) : 0;
        return (
          <>
            <rect x="24" y="16" width="190" height="34" fill="var(--bg-hover)" /><rect x="24" y="138" width="190" height="34" fill="var(--bg-hover)" /><Line d="M24 50H214M24 138H214" color={INK} />
            <Note x={34} y={38} at="start" size={13}>free electrons</Note><Note x={34} y={160} at="start" size={13}>holes</Note>
            <Arrow from={[62, 52]} to={[62, 136]} color={LINE} both w={1.6} /><Note x={72} y={99} at="start">2.0 eV</Note>
            {fall < 1 && <><Ring x={164} y={150} r={8} color={HOT} /><Charge x={164} y={mix(38, 148, fall)} r={8} /></>}
            {fly > 0 && <Photon x={mix(180, 262, fly)} y={94} long={92} wave={20} high={11} color={GOOD} />}
            {done ? fly === 1 && <><Note x={390} y={90} at="end" color={GOOD} size={15}>620 nm</Note><Note x={390} y={110} at="end" color={GOOD}>1240 / 2.0</Note></> : <Note x={240} y={99} at="start" color={HOT}>light with λ = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function MassAction({ done }) {
  const y = (power) => 182 - (power - 8) * 10.4; // Each power of ten is one step
  const [pure, holes, electrons] = [16.18, 22.65, 9.7];
  return (
    <Scene label="The numbers of electrons and holes in pure and in doped silicon, in steps of powers of ten" seconds={done ? 4 : 2.4} height={210} done={done}>
      {(t) => {
        const share = soft(part(t, 0.5, 2.1));
        const up = mix(pure, holes, share);
        const down = done ? mix(pure, electrons, share) : pure;
        return (
          <>
            <Line d="M84 14V182H330" w={1.6} />{[10, 14, 18, 22].map((p) => <g key={p}><Line d={`M80 ${y(p)}h8`} w={1.5} /><Note x={74} y={y(p) + 5} at="end" size={13}>{`10${{ 10: "¹⁰", 14: "¹⁴", 18: "¹⁸", 22: "²²" }[p]}`}</Note></g>)}
            <Line d={`M84 ${y(pure)}H330`} dash w={1.5} /><Note x={336} y={y(pure) + 5} at="start" size={13}>pure</Note>
            <path d={`M130 182V${y(up)}H176V182Z`} fill={HOT} fillOpacity="0.5" /><Note x={153} y={200} color={HOT}>holes</Note>
            {(done || t < 0.5) && <path d={`M240 182V${y(down)}H286V182Z`} fill={INK} fillOpacity="0.4" />}<Note x={263} y={200} color={INK}>electrons</Note>
            {!done && t >= 0.5 && <Note x={263} y={150} color={HOT} size={16}>?</Note>}
            {share === 1 && <Note x={186} y={y(holes) + 5} at="start" color={HOT}>4.5 × 10²²</Note>}
            {done && share === 1 && <><Arrow from={[196, y(pure)]} to={[196, y(holes) + 14]} color={GOOD} /><Arrow from={[228, y(pure)]} to={[228, y(electrons)]} color={GOOD} /><Note x={294} y={y(electrons) + 2} at="start" color={GOOD}>5 × 10⁹</Note><Note x={300} y={66} color={GOOD}>as far down</Note><Note x={300} y={84} color={GOOD}>as the holes go up</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function Ripples({ done }) {
  const lane = (y, f) => (s) => [50 + s * 150, y - 34 * f(Math.sin(TAU * s))];
  return (
    <Scene label="The voltage of 50 Hz mains, and the output of a full-wave rectifier" seconds={done ? 5 : 0} height={216} done={done} later>
      {(t) => {
        const now = done ? 2 * part(t, 0.2, 4) : 2;
        return (
          <>
            <Note x={16} y={20} at="start" size={13}>input, 50 Hz</Note><Line d="M50 62H364" w={1.4} /><Line d={through(trace(lane(62, (v) => v), 0, 2, 120))} color={done ? SOFT : INK} w={2.2} />{done && now > 0 && <Line d={through(trace(lane(62, (v) => v), 0, now, 120))} color={INK} w={2.4} />}
            <Note x={388} y={126} at="end" size={13}>output</Note><Line d="M50 176H364" w={1.4} />
            {done && now > 0 && <Line d={through(trace(lane(176, Math.abs), 0, now, 200))} color={HOT} w={2.6} />}
            <Line d="M50 70V196M200 70V196" dash w={1.3} /><Arrow from={[50, 104]} to={[200, 104]} color={LINE} both w={1.5} /><Note x={125} y={109} clear size={13}>1/50 s</Note>
            {done ? now === 2 && <><Arrow from={[50, 190]} to={[125, 190]} color={GOOD} both w={1.7} /><Arrow from={[125, 190]} to={[200, 190]} color={GOOD} both w={1.7} /><Note x={125} y={210} color={GOOD}>two equal humps</Note><Note x={384} y={210} at="end" color={GOOD} size={15}>100 in a second</Note></> : <Note x={207} y={158} color={HOT}>What is left after the rectifier?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const Diode = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth="2.2"><path d="M0 -10V10" stroke="var(--stage)" strokeWidth="5" strokeLinecap="butt" /><path d="M-10 -10H10L0 10Z" fill="var(--stage)" /><path d="M-10 10H10" /></g>
);
export function RealDiodes({ done }) {
  return (
    <Scene label="A silicon diode and a germanium diode side by side at 12 V and 1 kilo-ohm" seconds={done ? 4 : 0} height={214} done={done} later>
      {(t) => (
        <>
          <Line d="M50 42H320V190H50ZM200 42V190" />{done && <Flow on={[[320, 190], [50, 190], [50, 42], [320, 42], [320, 190]]} t={t} rate={2} />}
          <Battery x={50} y={116} down note={[24, 5]}>12 V</Battery><Resistor x={125} y={42}>1 kΩ</Resistor><Joints at={[[200, 42], [200, 190]]} />
          <Diode x={200} y={116} color={done ? LINE : HOT} /><Diode x={320} y={116} color={done ? GOOD : HOT} />
          <Note x={218} y={112} at="start">Si</Note><Note x={218} y={131} at="start">0.7 V</Note><Note x={338} y={112} at="start">Ge</Note><Note x={338} y={131} at="start">0.3 V</Note>
          {done ? <><Note x={260} y={30} color={GOOD}>holds 0.3 V</Note><Note x={218} y={152} at="start" size={13}>stays closed</Note><Note x={125} y={78} color={GOOD} size={15}>11.7 mA</Note><Note x={125} y={209} size={13}>(12 − 0.3) V / 1 kΩ</Note></> : <Note x={260} y={30} color={HOT}>Which one opens?</Note>}
        </>
      )}
    </Scene>
  );
}

export function WorseThanPure({ done }) {
  const at = (p, percent) => [56 + Math.log2(p) * 118, 176 - (percent - 60) * 2.3];
  const sigma = (p) => (20 * (4 / p + p)); // Holes p times as many as in the pure material, electrons 1/p
  return (
    <Scene label="Conductivity against the amount of an acceptor, beginning with the pure material" seconds={done ? 5 : 0} height={220} done={done} later>
      {(t) => {
        const p = 2 ** (done ? 2.35 * part(t, 0.4, 4) : 0);
        const curve = (k) => at(2 ** k, sigma(2 ** k));
        return (
          <>
            <Axes x={56} y={176} right={328} up={160} low xName="" yName="conductivity" yTicks={[[at(1, 100)[1], "100%"]]} xTicks={done ? [[at(2, 0)[0], "2 nᵢ"], [at(4, 0)[0], "4 nᵢ"]] : []} />
            <Line d={`M56 ${at(1, 100)[1]}H380`} dash w={1.4} /><Dot x={56} y={at(1, 100)[1]} r={5} /><Note x={66} y={at(1, 100)[1] - 10} at="start" size={13}>pure</Note>
            {done && <><Line d={through(trace(curve, 0, Math.max(0.01, Math.log2(p)), 60))} color={HOT} w={2.8} /><Dot x={at(p, 0)[0]} y={at(1, sigma(p))[1]} r={5} />{p > 2 && <><Line d={`M56 ${at(1, 80)[1]}H${at(2, 0)[0]}V176`} color={GOOD} dash w={1.6} /><Dot x={at(2, 0)[0]} y={at(1, 80)[1]} r={6} color={GOOD} /><Note x={at(2, 0)[0]} y={at(1, 80)[1] - 14} color={GOOD} size={15}>80%</Note></>}{t > 4 && <Note x={390} y={160} at="end" color={GOOD} size={13}>a few holes remove fast electrons</Note>}</>}
            <Note x={384} y={213} at="end" size={13}>{done ? "number of holes" : "more and more acceptor →"}</Note>{!done && <Note x={224} y={130} color={HOT}>How low can it go?</Note>}
          </>
        );
      }}
    </Scene>
  );
}
