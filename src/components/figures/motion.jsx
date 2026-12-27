import { Arrow, Dot, Floor, Line, Note, Ring, Scene } from "./kit";
import { GraphRun } from "./kitGraph";
import { BAD, GOOD, HOT, INK, LINE, SOFT, areaTo, clamp, follow, mix, part, rad, range, through, trace } from "./math";

const Bike = ({ x, y, turn, children }) => (
  <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2">
    {[-14, 14].map((w) => <g key={w} transform={`translate(${w} -10) rotate(${turn})`}><circle r="9" /><path d="M-9 0H9M0 -9V9" strokeWidth="0.8" /></g>)}
    <path d="M-14 -10L-5 -24H9L14 -10M-5 -24L0 -10L9 -24L8 -29H12M-6 -27L1 -44L10 -30M-6 -27L3 -21L0 -10" />
    <circle cx="4" cy="-51" r="5.5" fill={INK} />
    {children}
  </g>
);

export function TwoHalves({ done }) {
  return (
    <Scene label="A cyclist rides the first half of a road at 20 km/h and the second half at 30 km/h" seconds={6} height={done ? 220 : 170} done={done}>
      {(t) => {
        const [first, second] = [part(t, 0.2, 3.2), part(t, 3.2, 5.2)];
        const x = 45 + 155 * (first + second);
        return (
          <>
            <Floor y={125} />
            <Line d="M45 119v12M200 119v12M355 119v12" />
            <Note x={122} y={42} color={second ? undefined : HOT} size={16}>20 km/h</Note>
            <Note x={278} y={42} color={second ? HOT : undefined} size={16}>30 km/h</Note>
            <Note x={122} y={154}>first half</Note><Note x={278} y={154}>second half</Note>
            <Bike x={x} y={124} turn={x * 6} />
            {done && (
              <>
                <Note x={45} y={194} at="start">Time</Note>
                <rect x="90" y="183" width={first * 156} height="12" rx="4" fill={HOT} />
                <rect x={90 + 159} y="183" width={second * 104} height="12" rx="4" fill={GOOD} />
                {second === 1 && <Note x={200} y={216} color={GOOD} size={15}>3 parts at 20 and 2 parts at 30: 24 km/h</Note>}
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

const Car = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)">
    <path d="M-20 -6V-13L-11 -15L-6 -23H8L14 -15L20 -13V-6Z" /><circle cx="-11" cy="-5" r="4.5" /><circle cx="11" cy="-5" r="4.5" />
  </g>
);

const roadUnder = (points, most) => (x) => <><Floor y={238} /><Car x={55 + (areaTo(points, x) / most) * 285} y={237} /></>;

const STEADY = [[0, 0], [4, 12], [9, 12], [12, 0]];
const STEADY_ROAD = roadUnder(STEADY, 102);
export const SteadyGraph = ({ done }) => (
  <GraphRun done={done} label="Velocity against time: up to 12 m/s in 4 s, steady for 5 s, down to 0 in 3 s" points={STEADY} names={["t in s", "v in m/s"]} xTicks={[4, 9, 12]} yTicks={[12]} seconds={6.8} at={(t) => t * 2} body={STEADY_ROAD} after="Area: 102 m" />
);

const BACK = [[0, 0], [4, 8], [10, 8], [14, -8]];
const BACK_ROAD = roadUnder(BACK, 72);
export const ThereAndBack = ({ done, picture }) => (
  <GraphRun done={done} label={picture?.alt} points={BACK} names={["t in s", "v in m/s"]} xTicks={[4, 10, 12, 14]} yTicks={[8, -8]} seconds={7.8} at={(t) => t * 2} body={BACK_ROAD} after="72 m + 8 m = 80 m" />
);

/* Two throws with the same speed. REACH is how far a throw at 45° goes. */
const REACH = 330;
const throwAt = (angle, share) => [55 + REACH * Math.sin(2 * rad(angle)) * share, 196 - 2 * REACH * Math.sin(rad(angle)) ** 2 * share * (1 - share)];
const airTime = (angle) => 2.8 * Math.sin(rad(angle));

export function SameRange({ done, tried }) {
  const typed = done ? 65 : Number(tried);
  const angle = tried && typed > 0 && typed < 180 ? typed : done ? 65 : null;
  const color = done ? GOOD : BAD;
  const first = airTime(25);
  return (
    <Scene key={angle} label="A ball thrown at 25 degrees and a second throw with the same speed" seconds={first + (angle ? airTime(angle) + 0.4 : 0.3) + 0.9} height={225} done={done}>
      {(t) => {
        const one = part(t, 0, first);
        const two = angle ? part(t, first + 0.4, first + 0.4 + airTime(angle)) : 0;
        return (
          <>
            <Floor y={202} />
            <Line d={through(trace((s) => throwAt(25, s), 0, one || 0.001, 30))} color={INK} />
            <Note x={112} y={192}>25°</Note>
            <Ring x={throwAt(25, 1)[0]} y={196} r={13} dash w={1.5} color={done && two === 1 ? GOOD : LINE} />
            {angle && <Line d={through(trace((s) => throwAt(angle, s), 0, two || 0.001, 40))} color={color} w={2.5} />}
            {angle && <Note x={55 + 62 * Math.cos(rad(angle))} y={190 - 62 * Math.sin(rad(angle))} color={color} at="end">{angle}°</Note>}
            {!angle && <g transform="translate(55 196)"><g className="aim-sweep" style={{ transformOrigin: "0 0" }}><path d="M0 0H60" stroke={HOT} strokeWidth="2" strokeDasharray="5 5" /></g></g>}
            <Dot x={throwAt(25, one)[0]} y={throwAt(25, one)[1]} r={6} />
            {angle && <Dot x={throwAt(angle, two)[0]} y={throwAt(angle, two)[1]} r={6} color={color} />}
          </>
        );
      }}
    </Scene>
  );
}

const DROPS = range(90).map((i) => [(i * 137.5) % 440, (i * 71.3) % 200]);
export function Rain({ done }) {
  // In the second view the camera rides with the bicycle, so the rain comes from the front.
  const [side, down] = done ? [-64, 48] : [0, 48];
  return (
    <Scene label="Rain falls straight down at 6 m/s on a cyclist who rides at 8 m/s" seconds={5} done={done}>
      {(t) => (
        <>
          <g stroke={LINE} strokeWidth="1.6" opacity="0.75">
            {DROPS.map(([x, y], i) => {
              const [dx, dy] = [(((x + side * t * 1.6) % 440) + 440) % 440 - 20, (y + down * t * 1.6) % 200 - 5];
              return <path key={i} d={`M${dx} ${dy}l${-side / 6} ${-down / 6}`} />;
            })}
          </g>
          <rect y="195" width="400" height="40" fill="var(--stage)" />
          <Floor y={195} />
          {done && <Line d={range(6).map((i) => `M${(((i * 80 - 102 * t) % 480) + 480) % 480 - 40} 210h30`).join("")} color={SOFT} w={3} />}
          <Bike x={done ? 170 : 30 + 68 * t} y={194} turn={done ? t * 360 : (30 + 68 * t) * 6}>
            {done && (
              <g stroke={GOOD} transform="translate(8 -38) rotate(53)"><path d="M0 0V-42" /><path d="M-34 -30Q0 -62 34 -30Q0 -40 -34 -30Z" fill="var(--bg-tertiary)" /></g>
            )}
          </Bike>
          {done
            ? <><rect x="222" y="6" width="172" height="50" rx="8" fill="var(--stage)" /><Note x={385} y={26} at="end" color={GOOD}>Seen from the bicycle:</Note><Note x={385} y={46} at="end" color={GOOD}>10 m/s, 53° to the vertical</Note></>
            : <><Arrow from={[70 + 68 * t, 160]} to={[118 + 68 * t, 160]} /><Note x={94 + 68 * t} y={150} color={HOT}>8 m/s</Note><Arrow from={[22, 20]} to={[22, 56]} /><rect x="28" y="24" width="54" height="24" rx="6" fill="var(--stage)" /><Note x={34} y={41} at="start" color={HOT}>6 m/s</Note></>}
        </>
      )}
    </Scene>
  );
}

const TOWER = 180;
export function TowerStones({ done }) {
  const fall = (u, time) => 58 + ((TOWER - clamp(TOWER + u * time - 5 * time * time, 0, 999)) / TOWER) * 142;
  const stones = [["thrown up", 25, 9, 150, HOT], ["thrown down", -25, 4, 235, INK], ...(done ? [["dropped", 0, 6, 320, GOOD]] : [])];
  return (
    <Scene label="Two stones leave the top of a tower with the same speed, one upwards and one downwards" seconds={5.4} done={done}>
      {(t) => (
        <>
          <Floor y={206} />
          <path d="M40 206V58H90V206" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
          <Line d={range(4).map((i) => `M54 ${82 + i * 30}h8M69 ${82 + i * 30}h8`).join("")} color={SOFT} w={6} />
          <Line d="M90 58H380" color={SOFT} dash w={1.5} />
          {stones.map(([name, u, time, x, color]) => {
            const now = Math.min(t * 2, time);
            return (
              <g key={name}>
                <Line d={`M${x} ${fall(u, Math.min(now, u > 0 ? 2.5 : 0))}V${fall(u, now)}`} color={color} w={1.5} opacity="0.5" />
                {now < 0.7 && u !== 0 && <Arrow from={[x + 14, 58]} to={[x + 14, u > 0 ? 28 : 88]} color={color} />}
                {now < 0.7 && u !== 0 && <Note x={x + 22} y={u > 0 ? 40 : 84} at="start" color={color}>u</Note>}
                <Dot x={x} y={fall(u, now) - 6} r={6} color={color} />
                <Note x={x} y={224} color={color}>{now === time ? `${time} s` : name}</Note>
              </g>
            );
          })}
        </>
      )}
    </Scene>
  );
}

export function River({ done }) {
  const aim = done ? -Math.asin(3 / 5) : 0; // Turned against the current by so much
  const [side, across] = done ? [0, 4] : [3, 5];
  const seconds = 120 / across / 10;
  return (
    <Scene label="A swimmer crosses a river 120 m wide that flows at 3 m/s" seconds={seconds + 1} height={236} done={done}>
      {(t) => {
        const share = clamp(t / seconds);
        const [x, y] = [150 + side * (120 / across) * 1.21 * share, 186 - 145 * share];
        return (
          <>
            <rect x="10" y="41" width="380" height="145" fill="var(--bg-tertiary)" />
            <Line d="M10 41H390M10 186H390" />
            {range(12).map((i) => <Line key={i} d={`M${10 + ((i * 97 + 36 * t) % 350)} ${56 + (i % 6) * 23}q7 -5 14 0t14 0`} color={SOFT} w={2} />)}
            <Line d="M150 186V41" dash w={1.5} />
            <Dot x={150} y={41} r={4.5} color={done && share === 1 ? GOOD : LINE} />
            <Note x={150} y={28} color={done && share === 1 ? GOOD : undefined}>{done && share === 1 ? "30 s" : "goal"}</Note>
            <Arrow from={[300, 112]} to={[345, 112]} color={LINE} /><Note x={322} y={102}>3 m/s</Note>
            <Arrow from={[58, 178]} to={[58, 50]} color={LINE} w={1.4} both /><Note x={52} y={118} at="end" size={13}>120 m</Note>
            {share < 1 && <Arrow from={[x, y]} to={[x + 50 * Math.sin(aim), y - 50 * Math.cos(aim)]} />}
            {share === 0 && <Note x={x + 50 * Math.sin(aim) + 10} y={y - 44} at="start" color={HOT}>5 m/s</Note>}
            <g transform={`translate(${x} ${y}) rotate(${(aim * 180) / Math.PI})`}><path d={`M-11 ${-3 + 3 * Math.sin(t * 9)}L0 2L11 ${-3 - 3 * Math.sin(t * 9)}M0 0V11`} stroke={INK} strokeWidth="3" /><circle r="5.5" cy="-4" fill={INK} /></g>
            <Note x={150} y={212}>start</Note>
            {!done && share === 1 && <Note x={x - 34} y={28} at="start" color={HOT}>pushed down the river</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoBalls({ done }) {
  const place = (side, time) => [200 + side * 3 * time * 62, 175 - (4 * time - 5 * time * time) * 150];
  return (
    <Scene label="Two balls leave the same point, one to the left and up, one to the right and up" seconds={done ? 4.8 : 0} height={215} done={done} later>
      {(t) => {
        const time = done ? Math.min(0.8, t / 5) : 0;
        const balls = [1, -1].map((side) => place(side, time));
        const speed = [3 * 16, -(4 - 10 * time) * 16];
        return (
          <>
            <Floor y={181} />
            {done && [1, -1].map((side) => <Line key={side} d={through(trace((x) => place(side, x), 0, time || 0.001, 30))} dash w={1.6} />)}
            {done && <Line d={through(balls)} color={GOOD} />}
            {time < 0.78 && [1, -1].map((side, i) => <Arrow key={side} from={balls[i]} to={[balls[i][0] + side * speed[0], balls[i][1] + speed[1]]} />)}
            {balls.map(([x, y], i) => <Dot key={i} x={x} y={y} r={6.5} />)}
            {!done && <><Note x={256} y={112} at="start" color={HOT}>3 right, 4 up</Note><Note x={144} y={112} at="end" color={HOT}>3 left, 4 up</Note></>}
            {done && <Note x={200} y={22} color={GOOD} size={15}>{`${(6 * time).toFixed(1)} m apart, always at the same height`}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlopeThrow({ done }) {
  const place = (time) => [70 + 80 * time, 26 + 40 * time * time];
  return (
    <Scene label="A ball is thrown horizontally from a slope of 45 degrees and lands lower down on it" seconds={3} done={done}>
      {(t) => {
        const time = Math.min(2, t);
        const [x, y] = place(time);
        return (
          <>
            <path d="M46 8L238 200H46Z" fill="var(--bg-tertiary)" /><Line d="M46 8L252 214" /><Line d="M30 214H380" color={SOFT} />
            <Line d="M210 214A44 44 0 0 1 221 183" w={1.6} /><Note x={198} y={206}>45°</Note>
            <Line d={through(trace(place, 0, time || 0.001, 30))} color={HOT} />
            {time < 0.25 && <><Arrow from={[70, 26]} to={[126, 26]} /><Note x={134} y={31} at="start" color={HOT}>10 m/s</Note></>}
            {done && time === 2 && <><Arrow from={[62, 42]} to={[218, 198]} color={GOOD} both /><Note x={122} y={136} at="end" color={GOOD} size={15}>28.28 m</Note></>}
            <Dot x={x} y={y} r={6} />
          </>
        );
      }}
    </Scene>
  );
}

// The rabbit runs along the top. The dog starts 45 m below it and always runs straight at it.
const chase = follow([0, 45, 0], ([x, y, time], dt) => {
  const [dx, dy] = [4 * time - x, -y];
  const far = Math.hypot(dx, dy);
  return far < 0.06 ? [x, y, time] : [x + (5 * dx * dt) / far, y + (5 * dy * dt) / far, time + dt];
}, 25.2);
const DOG_PATH = range(126).map((i) => chase(i / 5));
export function Pursuit({ done }) {
  const seconds = done ? 5 : 2.8; // Before the question is solved only the first part is shown
  return (
    <Scene label="A rabbit runs along a straight line and a dog always runs straight at it" seconds={seconds + 0.8} height={215} done={done}>
      {(t) => {
        const time = Math.min(t, seconds) * 5;
        const at = ([x, y]) => [50 + x * 3.1, 45 + y * 3.1];
        const [dog, rabbit] = [at(chase(time)), at([4 * Math.min(time, 25), 0])];
        return (
          <>
            <Line d="M50 45H390" dash w={1.5} />
            <Line d="M50 45V184" dash w={1.5} color={SOFT} />
            <Note x={42} y={120} at="end">45 m</Note>
            <Line d={through(DOG_PATH.filter((p) => p[2] <= time).map(at))} color={HOT} w={2.4} />
            <Line d={through([dog, rabbit])} w={1.4} dash />
            <Dot x={rabbit[0]} y={rabbit[1]} r={6} /><Dot x={dog[0]} y={dog[1]} r={6.5} color={HOT} />
            <Note x={mix(rabbit[0], rabbit[0] - 24, part(rabbit[0], 330, 350))} y={30}>rabbit, 4 m/s</Note>
            <Note x={dog[0] > 300 ? dog[0] : dog[0] + 14} y={dog[1] + 20} at={dog[0] > 300 ? "end" : "start"} color={HOT}>dog, 5 m/s</Note>
            {done && time === 25 && <Note x={200} y={196} color={GOOD} size={15}>Caught after 25 s</Note>}
          </>
        );
      }}
    </Scene>
  );
}
