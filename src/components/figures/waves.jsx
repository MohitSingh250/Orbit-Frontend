import { Arrow, Axes, Block, Dot, Floor, Line, Note, Ring, Scene, Spring, Wheel } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, rad, range, through, trace } from "./math";

export function SpringSwing({ done }) {
  return (
    <Scene label="A block on a spring swings from side to side" seconds={6} height={165} done={done}>
      {(t) => {
        const phase = (TAU * t) / 3;
        const x = 225 + 80 * Math.cos(phase);
        return (
          <>
            <Floor y={122} /><Line d="M40 50V122" w={4} />
            <Line d="M145 46V122M225 46V122M305 46V122" dash color={SOFT} w={1.5} />
            <Note x={145} y={150}>−A</Note><Note x={225} y={150}>0</Note><Note x={305} y={150}>A</Note>
            <Spring from={[40, 98]} to={[x - 24, 98]} r={11} coils={11} /><Block x={x} y={98} w={48} h={44} />
            {done && <><Arrow from={[x, 66]} to={[x - 44 * Math.sin(phase), 66]} color={HOT} /><Arrow from={[x, 38]} to={[x - 44 * Math.cos(phase), 38]} color={GOOD} /><Note x={48} y={34} at="start" color={GOOD}>acceleration</Note><Note x={48} y={18} at="start" color={HOT}>speed</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function CutSpring({ done }) {
  const row = (y, x, springs, name) => (
    <g key={name}>
      <Line d={`M40 ${y - 32}V${y + 32}`} w={4} />
      {springs.map(([dy, coils]) => <Spring key={dy} from={[40, y + dy]} to={[x - 20, y + dy]} r={7} coils={coils} />)}
      <Block x={x} y={y} w={40} h={52} /><Note x={378} y={y + 5} at="end" color={springs.length > 1 ? GOOD : undefined}>{name}</Note>
    </g>
  );
  return (
    <Scene label="A block on a spring, and the same block on the two halves of the spring side by side" seconds={6} height={done ? 180 : 110} done={done}>
      {(t) => (
        <>
          {row(52, 230 + 40 * Math.cos((TAU * t) / 3), [[0, 14]], "period T")}
          {done && row(132, 146 + 40 * Math.cos((TAU * t) / 1.5), [[-13, 7], [13, 7]], "period T/2")}
        </>
      )}
    </Scene>
  );
}

export function HalfToEnd({ done }) {
  const cx = 200;
  return (
    <Scene label="A particle swings between −A and A. The place A/2 is marked." seconds={6} height={done ? 230 : 110} done={done}>
      {(t) => {
        const phase = -(TAU * t) / 6;
        const x = cx + 90 * Math.cos(phase);
        const y = done ? 200 : 60;
        return (
          <>
            <Line d={`M${cx - 90} ${y}H${cx + 90}`} />
            {[[-90, "−A"], [0, "0"], [45, "A/2"], [90, "A"]].map(([d, words]) => <g key={words}><Line d={`M${cx + d} ${y - 6}v12`} color={d === 45 ? HOT : LINE} /><Note x={cx + d} y={y + 26} color={d === 45 ? HOT : undefined}>{words}</Note></g>)}
            {done && (
              <>
                <path d={`M${cx} 94L${cx + 45} ${94 - 77.9}A90 90 0 0 1 ${cx + 90} 94Z`} fill={GOOD} fillOpacity="0.2" />
                <Ring x={cx} y={94} r={90} w={1.5} /><Note x={cx + 24} y={82} color={GOOD}>60°</Note>
                <Line d={`M${cx} 94L${x} ${94 + 90 * Math.sin(phase)}`} color={INK} /><Line d={`M${x} ${94 + 90 * Math.sin(phase)}V${y}`} dash w={1.5} />
                <Dot x={x} y={94 + 90 * Math.sin(phase)} r={6} /><Note x={312} y={40} at="start" color={GOOD}>1/6 of a turn:</Note><Note x={312} y={60} at="start" color={GOOD}>2 s</Note>
              </>
            )}
            <Dot x={x} y={y} r={8} color={HOT} />
          </>
        );
      }}
    </Scene>
  );
}

export function CarPendulum({ done }) {
  return (
    <Scene label="In a car that speeds up, a pendulum hangs at 60 degrees to the vertical" seconds={5} height={215} done={done}>
      {(t) => {
        const road = 30 * t + 26 * t * t;
        const angle = rad(60 + 7 * Math.sin((TAU * t) / 1.25));
        const [x, y] = [222 - 88 * Math.sin(angle), 50 + 88 * Math.cos(angle)];
        return (
          <>
            <Line d="M10 186H390" /><Line d={range(7).map((i) => `M${((((i * 70 - road) % 490) + 490) % 490) - 60} 198h34`).join("")} color={SOFT} w={3} />
            <path d="M84 160V60Q84 42 104 42H258Q272 42 284 56L318 98L346 108Q354 112 354 124V160Z" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />
            <Wheel x={134} y={164} r={21} turn={road * 2.7} fill="var(--stage)" /><Wheel x={300} y={164} r={21} turn={road * 2.7} fill="var(--stage)" />
            <Line d="M222 50V146" dash w={1.5} /><Line d={`M222 50L${x} ${y}`} color={HOT} /><Dot x={x} y={y} r={8} color={HOT} />
            <Line d="M222 90A40 40 0 0 1 187.4 70" w={1.6} /><Note x={196} y={108}>60°</Note>
            <Arrow from={[300, 24]} to={[352, 24]} /><Note x={360} y={29} at="start" color={HOT}>a</Note>
            {done && <><Arrow from={[x, y]} to={[x - 46 * Math.sin(rad(60)), y + 46 * Math.cos(rad(60))]} color={GOOD} /><Note x={92} y={138} at="start" color={GOOD}>2g</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function StandingWave({ done }) {
  const place = (x, c) => [30 + x * 8.5, 92 - 62 * Math.sin((Math.PI * x) / 20) * c];
  return (
    <Scene label="A string with a standing wave. The point 10/3 cm from its end is marked." seconds={6} height={190} done={done}>
      {(t) => {
        const c = Math.cos(TAU * (t / 2));
        const [px, py] = place(10 / 3, c);
        return (
          <>
            <Line d="M30 92H378" dash w={1.4} color={SOFT} />
            {[1, -1].map((side) => <Line key={side} d={through(trace((x) => place(x, side), 0, 40, 80))} color={SOFT} w={1.5} />)}
            <Line d={through(trace((x) => place(x, c), 0, 40, 80))} color={INK} w={2.5} />
            <Line d={`M${px} 40V150`} dash w={1.4} color={HOT} /><Dot x={px} y={py} r={7} color={HOT} />
            {[0, 20, 40].map((x) => <g key={x}><Dot x={place(x, 0)[0]} y={92} r={3.5} color={LINE} /><Note x={place(x, 0)[0]} y={176} size={13}>{x ? `${x} cm` : "0"}</Note></g>)}
            <Note x={px + 6} y={166} color={HOT} size={13}>10/3 cm</Note>
            {done && <><Arrow from={[px, py]} to={[px, py + 40 * Math.sin(TAU * (t / 2))]} color={GOOD} /><Note x={258} y={18} color={GOOD}>swings by 1.5 cm, up to 235.5 cm/s</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SwingGraph({ done, picture }) {
  const at = (time) => [110 + time * 42, 105 - 15 * 5 * Math.sin((TAU * time) / 6 + Math.PI / 6)];
  return (
    <Scene label={picture?.alt} seconds={7.4} height={220} done={done}>
      {(t) => {
        const time = Math.min(6, t);
        const [x, y] = at(time);
        return (
          <>
            <Axes x={110} y={105} right={280} up={95} down={95} xName="t in s" yName="x in cm" xTicks={[]} yTicks={[[30, "5"], [67.5, "2.5"], [180, "−5"]]} />
            <Line d={through(trace(at, 0, 6, 80))} color={SOFT} w={2} />
            <Line d={through(trace(at, 0, time || 0.001, 80))} color={HOT} w={2.6} />
            <Line d="M44 10V200" w={1.5} /><Line d={`M44 ${y}H${x}`} dash w={1.4} /><Dot x={44} y={y} r={8} color={HOT} /><Dot x={x} y={y} r={5} />
            <Dot x={at(2.5)[0]} y={105} r={4.5} color={HOT} /><Note x={at(2.5)[0] + 16} y={96}>2.5</Note>
            {done && time === 6 && <><Arrow from={[110, 196]} to={[362, 196]} color={GOOD} both w={1.8} /><Note x={236} y={215} color={GOOD}>T = 6 s</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function FourSwings({ done }) {
  // Solved, each one swings with its own period. Before that all four swing alike, so nothing is given away.
  const speed = done ? [Math.SQRT2, Math.sqrt(1.5), 1, 2] : [1, 1, 1, 1];
  return (
    <Scene label="A liquid in a U-tube, a hanging rod, a ring on a nail and a block on a spring" seconds={done ? 8 : 6} height={200} done={done}>
      {(t) => {
        const [liquid, rod, ring, spring] = speed.map((s) => Math.cos((TAU * t * s) / 2));
        return (
          <>
            <Line d="M28 40V120Q28 142 50 142T72 120V40" w={14} color={SOFT} /><path d={`M28 ${86 + 15 * liquid}V120Q28 142 50 142T72 120V${86 - 15 * liquid}`} stroke={HOT} strokeWidth="9" strokeLinecap="butt" />
            <g transform={`rotate(${12 * rod} 150 30)`}><Line d="M150 30V140" color={INK} w={6} /></g><Dot x={150} y={30} r={4} color={HOT} />
            <g transform={`rotate(${12 * ring} 250 30)`}><Ring x={250} y={85} r={55} color={INK} w={3} /></g><Dot x={250} y={30} r={4} color={HOT} />
            <Line d="M325 24H375" w={3} /><Spring from={[350, 24]} to={[350, 98 + 16 * spring]} /><Block x={350} y={112 + 16 * spring} w={36} h={28} />
            {["P", "Q", "R", "S"].map((name, i) => <Note key={name} x={50 + i * 100} y={172} color={INK}>{name}</Note>)}
            {done && ["√(L/2g)", "√(2L/3g)", "√(L/g)", "√(L/4g)"].map((words, i) => <Note key={words} x={50 + i * 100} y={193} color={GOOD} size={13}>2π{words}</Note>)}
          </>
        );
      }}
    </Scene>
  );
}

export function Echo({ done }) {
  // The sound runs only 4 times as fast as the car here. In the question it is 17 times.
  const [car, sound, wall] = [26, 104, 372];
  return (
    <Scene label="A car drives towards a wall and sounds its horn. The sound comes back from the wall." seconds={6} height={200} done={done}>
      {(t) => {
        const x = 60 + car * t;
        const waves = range(20).map((i) => i * 0.4 - 1.6).filter((sent) => sent <= t);
        return (
          <>
            <clipPath id="before-the-wall"><path d={`M0 0H${wall}V136H0Z`} /></clipPath>
            <g clipPath="url(#before-the-wall)">
              {waves.map((sent) => {
                const [from, r] = [60 + car * sent, sound * (t - sent)];
                return <g key={sent}><circle cx={from} cy="112" r={r} stroke={LINE} strokeWidth="1.4" opacity={Math.max(0.12, 1 - r / 420)} />{2 * wall - from - r < wall && <circle cx={2 * wall - from} cy="112" r={r} stroke={HOT} strokeWidth="1.4" opacity={Math.max(0.15, 1 - r / 700)} />}</g>;
              })}
            </g>
            <path d={`M${wall} 14V170H390V14Z`} fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="2" />
            <Line d={`M10 136H${wall}`} />
            <g transform={`translate(${x - 22} 135)`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)"><path d="M-20 -6V-13L-11 -15L-6 -23H8L14 -15L20 -13V-6Z" /><circle cx="-11" cy="-5" r="4.5" /><circle cx="11" cy="-5" r="4.5" /></g>
            <Note x={x - 22} y={158} color={INK}>20 m/s</Note>
            <Note x={40} y={190} at="start" size={13}>horn: 680 Hz</Note><Note x={360} y={190} at="end" size={13} color={done ? GOOD : HOT}>{done ? "echo: 765 Hz, so 85 beats a second" : "echo: ? Hz"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

const BEST = 1.2 / Math.sqrt(12);
export function SwingingRods({ done }) {
  const rods = [[0.6, "at the end"], [done ? BEST : 0.45, done ? "35 cm from the middle" : "further in"], [0.14, "near the middle"]];
  return (
    <Scene label="Three equal rods that hang from different points and swing" seconds={8} height={216} done={done}>
      {(t) => rods.map(([d, words], i) => {
        const period = TAU * Math.sqrt((0.12 + d * d) / (10 * d));
        const best = done && i === 1;
        const x = 70 + i * 130;
        const y = 98 - d * 125; // All three hang with their middle at the same height
        return (
          <g key={words}>
            <Line d={`M${x - 16} ${y}H${x + 16}`} color={SOFT} w={4} />
            <g transform={`rotate(${13 * Math.cos((TAU * t) / period)} ${x} ${y})`}><Line d={`M${x} 23V173`} color={best ? GOOD : INK} w={7} /></g>
            <Dot x={x} y={y} r={4.5} color={HOT} />
            <Note x={x} y={196} size={13} color={best ? GOOD : undefined}>{done ? `${period.toFixed(2)} s` : words}</Note>
            {best && <Note x={x} y={209} size={11} color={GOOD}>{words}</Note>}
          </g>
        );
      })}
    </Scene>
  );
}
