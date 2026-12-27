import { Battery, Capacitor, Dot, Flow, Line, Note, Resistor, Scene } from "./kit";
import { GOOD, HOT, LINE, SOFT } from "./math";

const Joints = ({ at }) => at.map(([x, y]) => <Dot key={`${x} ${y}`} x={x} y={y} r={3.5} color={LINE} />);

export function Bridge({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={done ? 6 : 0} height={226} done={done} later>
      {(t) => (
        <>
          <Line d="M30 115H70M330 115H370M70 45H330V185H70ZM200 45V185" />
          {done && <><Flow on={[[30, 115], [70, 115], [70, 45], [330, 45], [330, 115], [370, 115]]} t={t} rate={1.5} /><Flow on={[[70, 115], [70, 185], [330, 185], [330, 115]]} t={t} rate={1} /></>}
          <Resistor x={135} y={45}>2 Ω</Resistor><Resistor x={265} y={45}>4 Ω</Resistor>
          <Resistor x={135} y={185} note={[0, 26]}>3 Ω</Resistor><Resistor x={265} y={185} note={[0, 26]}>6 Ω</Resistor>
          <Resistor x={200} y={115} down note={[16, 5]} at="start" color={done ? SOFT : LINE}>5 Ω</Resistor>
          <Joints at={[[70, 115], [330, 115], [200, 45], [200, 185]]} />
          <Dot x={30} y={115} r={4.5} color={HOT} /><Dot x={370} y={115} r={4.5} color={HOT} /><Note x={16} y={120}>A</Note><Note x={385} y={120}>B</Note>
          {done && <Note x={186} y={112} at="end" color={GOOD}>no current</Note>}{done && <Note x={186} y={130} at="end" color={GOOD}>in 5 Ω</Note>}
        </>
      )}
    </Scene>
  );
}

export function RcCircuit({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={done ? 7 : 0} height={218} done={done} later>
      {(t) => {
        const closed = t > 0.8;
        const time = Math.max(0, t - 0.8);
        const charge = 1 - Math.exp(-time / 1.4);
        const flowing = done && closed;
        return (
          <>
            <Line d="M50 45H80M114 45H350V190H50V45M230 45V190" />
            {flowing && (
              <>
                <Flow on={[[230, 190], [50, 190], [50, 45], [230, 45], [230, 190]]} t={t} rate={1.6} />
                {charge < 0.97 && <g opacity={1 - charge}><Flow on={[[230, 45], [350, 45], [350, 76]]} t={t} rate={1.6} /><Flow on={[[350, 84], [350, 190], [230, 190]]} t={t} rate={1.6} /></g>}
              </>
            )}
            <path d="M80 45H114" stroke="var(--stage)" strokeWidth="5" strokeLinecap="butt" /><Joints at={[[80, 45], [114, 45]]} />
            <Line d={closed ? "M80 45H114" : "M80 45L108 28"} color={HOT} w={2.8} /><Note x={97} y={20}>S</Note>
            <Battery x={50} y={117} down note={[24, 5]}>12 V</Battery>
            <Resistor x={172} y={45}>2 Ω</Resistor><Resistor x={230} y={117} down note={[14, 5]} at="start">4 Ω</Resistor>
            <Capacitor x={350} y={80} down note={[-20, 5]} at="end" color={done ? GOOD : LINE}>3 µF</Capacitor><Resistor x={350} y={148} down note={[14, 5]} at="start">4 Ω</Resistor>
            <Joints at={[[230, 45], [230, 190]]} />
            {flowing && <><Note x={132} y={80} at="start" color={GOOD}>{`${(2 + Math.exp(-time / 1.4)).toFixed(1)} A`}</Note><Note x={330} y={104} at="end" color={GOOD}>{`${(8 * charge).toFixed(1)} V`}</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function FourCapacitors({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={done ? 4 : 0} height={222} done={done} later>
      {(t) => {
        const moves = done && t < 2.6;
        return (
          <>
            <Line d="M50 50H370V200H50ZM230 50V200" />
            {moves && <><Flow on={[[50, 118], [50, 50], [116, 50]]} t={t} rate={1.5} /><Flow on={[[124, 50], [230, 50], [230, 121]]} t={t} rate={1.5} /><Flow on={[[230, 50], [370, 50], [370, 84]]} t={t} rate={1} /><Flow on={[[230, 129], [230, 200], [50, 200], [50, 132]]} t={t} rate={1.5} /><Flow on={[[370, 91], [370, 159]]} t={t} rate={1} /><Flow on={[[370, 167], [370, 200], [230, 200]]} t={t} rate={1} /></>}
            <Battery x={50} y={125} down note={[24, 5]}>12 V</Battery>
            <Capacitor x={120} y={50}>6 µF</Capacitor><Capacitor x={230} y={125} down note={[20, 5]} at="start">4 µF</Capacitor>
            <Capacitor x={370} y={87} down note={[-20, 5]} at="end" color={done ? GOOD : HOT}>3 µF</Capacitor><Capacitor x={370} y={162} down note={[-20, 5]} at="end">6 µF</Capacitor>
            <Joints at={[[230, 50], [230, 200]]} />
            {done && !moves && <><Note x={120} y={84} color={GOOD}>6 V</Note><Note x={214} y={130} at="end" color={GOOD}>6 V</Note><Note x={350} y={110} at="end" color={GOOD}>4 V, 24 µJ</Note><Note x={350} y={185} at="end" color={GOOD}>2 V</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const Diode = ({ x, y, up, zener, color = HOT }) => (
  <g transform={`translate(${x} ${y}) rotate(${up ? 180 : 0})`} stroke={color} strokeWidth="2.2">
    <path d="M0 -10V10" stroke="var(--stage)" strokeWidth="5" strokeLinecap="butt" /><path d="M-10 -10H10L0 10Z" fill="var(--stage)" /><path d={zener ? "M-15 15L-10 10H10L15 5" : "M-10 10H10"} />
  </g>
);

export function TwoDiodes({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={done ? 4 : 0} height={222} done={done} later>
      {(t) => (
        <>
          <Line d="M60 45H340V200H60ZM210 45V200" />
          {done && <Flow on={[[210, 200], [60, 200], [60, 45], [210, 45], [210, 200]]} t={t} rate={2} />}
          <Battery x={60} y={122} down note={[24, 5]}>10 V</Battery><Resistor x={125} y={45}>2 Ω</Resistor>
          <Diode x={210} y={80} color={done ? GOOD : HOT} /><Resistor x={210} y={157} down note={[14, 5]} at="start">3 Ω</Resistor>
          <Diode x={340} y={80} up color={done ? LINE : HOT} /><Resistor x={340} y={157} down note={[14, 5]} at="start">6 Ω</Resistor>
          <Joints at={[[210, 45], [210, 200]]} />
          {done && <><Note x={230} y={85} at="start" color={GOOD}>conducts</Note><Note x={324} y={122} at="end">blocks</Note><Note x={135} y={84} color={GOOD}>2 A</Note></>}
        </>
      )}
    </Scene>
  );
}

export function Zener({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={done ? 4 : 0} height={212} done={done} later>
      {(t) => (
        <>
          <Line d="M60 45H330V190H60ZM210 45V190" />
          {done && <><Flow on={[[210, 190], [60, 190], [60, 45], [210, 45], [210, 190]]} t={t} rate={2} /><Flow on={[[210, 45], [330, 45], [330, 190], [210, 190]]} t={t} rate={1} /></>}
          <Battery x={60} y={117} down note={[24, 5]}>20 V</Battery><Resistor x={135} y={45}>500 Ω</Resistor>
          <Diode x={210} y={117} up zener /><Note x={232} y={122} at="start">8 V</Note><Resistor x={330} y={117} down note={[14, 5]} at="start">1 kΩ</Resistor>
          <Joints at={[[210, 45], [210, 190]]} />
          {done && <><Note x={135} y={80} color={GOOD}>24 mA</Note><Note x={222} y={160} at="start" color={GOOD}>16 mA</Note><Note x={318} y={80} at="end" color={GOOD}>8 mA</Note></>}
        </>
      )}
    </Scene>
  );
}

const Gate = ({ x, y, on }) => (
  <g transform={`translate(${x} ${y})`} stroke={on ? GOOD : HOT} strokeWidth="2" fill="var(--stage)"><path d="M0 -20H20A20 20 0 0 1 20 20H0Z" /><circle cx="45" r="4.5" /></g>
);
const INPUTS = [[0, 0], [0, 1], [1, 0], [1, 1]];
export function NandGates({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={done ? 8 : 0} height={done ? 222 : 200} done={done} later>
      {(t) => {
        const [a, b] = INPUTS[Math.min(3, Math.floor(t / 2))];
        const nand = (x, y) => (x && y ? 0 : 1);
        const first = nand(a, b);
        const [upper, lower] = [nand(a, first), nand(first, b)];
        const y = nand(upper, lower);
        const wire = (d, on) => <Line d={d} color={done && on ? GOOD : LINE} w={done && on ? 3 : 2} />;
        return (
          <g transform="translate(-22 -14)">
            {wire("M40 50H230M70 50V100H110", a)}{wire("M40 170H230M70 170V120H110", b)}
            {wire("M159 110H195M195 110V70H230M195 110V150H230", first)}
            {wire("M279 60H310V100H340", upper)}{wire("M279 160H310V120H340", lower)}{wire("M389 110H405", y)}
            <Gate x={110} y={110} on={done && first} /><Gate x={230} y={60} on={done && upper} /><Gate x={230} y={160} on={done && lower} /><Gate x={340} y={110} on={done && y} />
            <Dot x={70} y={50} r={3.5} color={LINE} /><Dot x={70} y={170} r={3.5} color={LINE} /><Dot x={195} y={110} r={3.5} color={LINE} />
            <Note x={34} y={42} at="start">{done ? `A = ${a}` : "A"}</Note><Note x={34} y={192} at="start">{done ? `B = ${b}` : "B"}</Note><Note x={done ? 398 : 414} y={done ? 92 : 115}>{done ? `Y = ${y}` : "Y"}</Note>
            {done && INPUTS.map(([p, q], i) => <g key={i} opacity={i * 2 <= t ? 1 : 0.35}><Note x={82 + i * 92} y={224} color={p !== q ? GOOD : undefined} size={13}>{`${p}, ${q} → ${p !== q ? 1 : 0}`}</Note></g>)}
          </g>
        );
      }}
    </Scene>
  );
}
