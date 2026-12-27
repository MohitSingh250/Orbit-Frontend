import { Arrow, Block, Dot, Floor, Line, Note, Ring, Scene, Spring } from "./kit";
import { GraphRun } from "./kitGraph";
import { GOOD, HOT, INK, LINE, SOFT, TAU, areaTo, clamp, follow, part, range, soft, through, trace } from "./math";

/* A body that starts from rest and is pushed by the force of a graph. */
const pushed = (points, mass, seconds, slow) => {
  return follow(0, (x, dt) => x + ((Math.sqrt(Math.max(0, (2 * areaTo(points, x)) / mass)) + 0.25) * dt) / slow, seconds, 0.01);
};
const slider = (x, px) => <><Floor y={238} /><Block x={px(x)} y={224} w={30} h={24} color={INK} /></>;

const EVEN = [[0, 0], [4, 10], [10, 10]];
const evenAt = pushed(EVEN, 4, 5, 0.75);
export const ForceGraph = ({ done }) => (
  <GraphRun done={done} label="Force against position: from 0 to 10 N in the first 4 m, then 10 N until 10 m" points={EVEN} names={["x in m", "F in N"]} xTicks={[4, 10]} yTicks={[10]} seconds={4.6} at={evenAt} body={slider} after="Area: 80 J" />
);

const TURNS = [[0, 0], [2, 10], [5, 10], [9, -10]];
const turnsAt = pushed(TURNS, 4, 5, 1.1);
export const FastestWhere = ({ done, picture }) => (
  <GraphRun done={done} label={picture?.alt} points={TURNS} names={["x in m", "F in N"]} xTicks={[2, 5, 7, 9]} yTicks={[10, -10]} seconds={4.2} at={turnsAt} body={slider} after="Fastest at 7 m: 5 m/s" />
);

export function SpringHit({ done }) {
  const [speed, turn] = [88, 2]; // Pixels in a second, and the ω of the spring in the drawing
  const quarter = Math.PI / 2 / turn;
  return (
    <Scene label="A block slides into a spring that is fixed to a wall" seconds={done ? 3.4 : 4.4} height={165} done={done}>
      {(t) => {
        const hit = 1.6;
        const time = done ? Math.min(t, hit + quarter) : t;
        const inside = time > hit && time < hit + 2 * quarter ? (speed / turn) * Math.sin(turn * (time - hit)) : 0;
        const x = time <= hit ? 70 + speed * time : time < hit + 2 * quarter ? 70 + speed * hit + inside : 70 + speed * hit - speed * (time - hit - 2 * quarter);
        const end = 70 + speed * hit + 24;
        return (
          <>
            <Floor y={125} />
            <Line d="M360 60V125" w={4} />
            <Spring from={[360, 101]} to={[end + inside, 101]} r={10} />
            <Line d={`M${end + inside} 86V116`} w={3} />
            <Block x={x} y={101} w={48} h={44}>0.5 kg</Block>
            {time < hit && <><Arrow from={[x - 20, 64]} to={[x + 28, 64]} /><Note x={x + 4} y={54} color={HOT}>2 m/s</Note></>}
            <Note x={310} y={148} >200 N/m</Note>
            {done && time > hit && <><Line d={`M${end} 80V34M${end + inside} 80V34`} color={GOOD} dash w={1.5} /><Note x={end + 22} y={26} color={GOOD} size={15}>{time >= hit + quarter ? "10 cm" : ""}</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function Chain({ done }) {
  return (
    <Scene label="A chain lies on a table with a quarter of its length over the edge and is pulled back" seconds={3.6} height={190} done={done}>
      {(t) => {
        const s = 53 * soft(part(t, 0.5, 2.9));
        return (
          <>
            <path d="M20 84H290V96H20Z" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
            <Line d="M50 96V180M260 96V180" />
            <path d={`M${110 - s} 79H291Q297 79 297 86V${138 - s}`} stroke={INK} strokeWidth="6" strokeDasharray="1 9" />
            <path d={`M${110 - s} 79H291Q297 79 297 86V${138 - s}`} stroke={INK} strokeWidth="2" />
            <Arrow from={[104 - s, 79]} to={[62 - s, 79]} />
            <Line d="M110 58V48M288 58V48M110 53H288" color={LINE} w={1.5} /><Note x={199} y={43}>1.5 m on the table</Note>
            {s < 12 && <Note x={312} y={116} at="start">0.5 m hangs</Note>}
            {done && s === 53 && <Note x={155} y={140} color={GOOD} size={15}>2.5 J</Note>}
          </>
        );
      }}
    </Scene>
  );
}

// Round a full circle with v² = 7gl at the bottom. `state` is the angle from the bottom.
const circle = follow(0, (angle, dt) => angle + 1.7 * Math.sqrt(5 + 2 * Math.cos(angle)) * dt, 4);
const TURN_TIME = range(800).find((i) => circle(i * 0.005) >= TAU) * 0.005;
export function VerticalCircle({ done }) {
  return (
    <Scene label="A stone on a string goes round in a vertical circle" seconds={TURN_TIME * 2} height={236} done={done}>
      {(t) => {
        const angle = circle(t % TURN_TIME);
        const [x, y] = [140 + 88 * Math.sin(angle), 118 + 88 * Math.cos(angle)];
        const v = 17 * Math.sqrt(5 + 2 * Math.cos(angle));
        return (
          <>
            <Ring x={140} y={118} r={88} dash w={1.5} />
            <Line d={`M140 118L${x} ${y}`} color={INK} />
            <Dot x={140} y={118} r={3.5} color={LINE} /><Dot x={x} y={y} r={8} color={HOT} />
            <Arrow from={[x, y]} to={[x + v * Math.cos(angle), y - v * Math.sin(angle)]} />
            <Note x={(140 + x) / 2 + 12 * Math.cos(angle)} y={(118 + y) / 2 + 5 - 12 * Math.sin(angle)}>l</Note>
            {done && <><Note x={246} y={214} at="start" color={GOOD}>v² = 7gl, T = 8mg</Note><Note x={246} y={36} at="start" color={GOOD}>v² = 3gl, T = 2mg</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

// u² = gl(2 + √3). The string is slack where the sine of the angle over the horizontal is 1/√3.
const G = 5;
const SLACK = Math.PI / 2 + Math.asin(1 / Math.sqrt(3));
const swing = follow([0, 0], ([angle, time], dt) => (angle >= SLACK ? [angle, time] : [angle + Math.sqrt(G * (Math.sqrt(3) + 2 * Math.cos(angle))) * dt, time + dt]), 3);
const SLACK_TIME = swing(3)[1];
const free = (time) => {
  const v = Math.sqrt(G * Math.sin(SLACK - Math.PI / 2));
  return [Math.sin(SLACK) + v * Math.cos(SLACK) * time, -Math.cos(SLACK) + v * Math.sin(SLACK) * time - (G / 2) * time * time];
};
export function SlackString({ done }) {
  const place = (time) => (time < SLACK_TIME ? [Math.sin(swing(time)[0]), -Math.cos(swing(time)[0])] : free(time - SLACK_TIME));
  const last = done ? SLACK_TIME + Math.cos(SLACK - Math.PI / 2) / (Math.sqrt(G * Math.sin(SLACK - Math.PI / 2)) * -Math.cos(SLACK)) : range(600).find((i) => swing(i * 0.005)[0] >= Math.PI / 2) * 0.005;
  const px = ([x, y]) => [190 + 92 * x, 126 - 92 * y];
  return (
    <Scene label="A ball on a string goes up in a circle and then flies through the centre" seconds={last * 1.8 + 0.9} height={236} done={done}>
      {(t) => {
        const time = Math.min(last, t / 1.8);
        const [x, y] = px(place(time));
        const slack = time > SLACK_TIME;
        return (
          <>
            <Ring x={190} y={126} r={92} dash w={1.5} color={SOFT} />
            <Line d={through(trace((s) => px(place(s)), 0, time || 0.001, 60))} color={HOT} />
            {!slack && <Line d={`M190 126L${x} ${y}`} color={INK} />}
            {slack && time < last && <path d={`M190 126Q${(190 + x) / 2 + 24} ${(126 + y) / 2 + 40} ${x} ${y}`} stroke={LINE} strokeWidth="1.6" />}
            <Dot x={190} y={126} r={4} color={LINE} /><Dot x={x} y={y} r={7} color={done && time === last ? GOOD : HOT} />
            {time < 0.15 && <Arrow from={[190, 218]} to={[256, 218]} />}<Note x={264} y={223} at="start" color={HOT}>u</Note>
            <Note x={180} y={176} at="end">1 m</Note>
            {done && slack && <Note x={292} y={40} at="start" color={GOOD}>slack from here</Note>}
            {done && time === last && <Note x={300} y={206} at="start" color={GOOD} size={15}>u = 6.11 m/s</Note>}
            {!done && time === last && <Note x={294} y={112} at="start" color={HOT}>and then?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Neutron({ done }) {
  const hit = 1.6;
  return (
    <Scene label="A neutron flies head-on towards a nucleus at rest" seconds={done ? 3.4 : 2.2} height={150} done={done}>
      {(t) => {
        const after = Math.max(0, t - hit);
        const neutron = 40 + 110 * Math.min(t, hit) - (done ? 55 * after : 0);
        const nucleus = 254 + (done ? 55 * after : 0);
        return (
          <>
            <Line d="M20 80H380" dash color={SOFT} w={1.5} />
            <Ring x={nucleus} y={80} r={26} color={INK} fill="var(--bg-tertiary)" /><Note x={nucleus} y={85} color={INK}>3m</Note>
            <Dot x={neutron} y={80} r={12} color={HOT} /><Note x={neutron} y={52} color={HOT}>m</Note>
            {t < hit && <Arrow from={[neutron + 14, 104]} to={[neutron + 70, 104]} />}{t < hit && <Note x={neutron + 42} y={124} color={HOT}>v</Note>}
            {done && after > 0 && <><Arrow from={[neutron - 2, 104]} to={[neutron - 30, 104]} color={GOOD} /><Note x={neutron - 14} y={124} color={GOOD}>v/2</Note><Arrow from={[nucleus, 118]} to={[nucleus + 28, 118]} color={GOOD} /><Note x={nucleus + 14} y={138} color={GOOD}>v/2</Note><Note x={200} y={22} color={GOOD} size={15}>A quarter of its energy is left</Note></>}
            {!done && after > 0 && <Note x={222} y={28} color={HOT}>and then?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const FALL = Math.sqrt(1.8); // seconds from 9 m
export function Bounces({ done }) {
  const height = (time) => {
    if (time < FALL) return 9 - 5 * time * time;
    let left = time - FALL;
    for (let n = 1; n < 9; n++) {
      const up = FALL * 0.5 ** n;
      if (left < 2 * up) return 5 * left * (2 * up - left);
      left -= 2 * up;
    }
    return 0;
  };
  const place = (time) => [60 + 62 * time, 192 - height(time) * 18];
  return (
    <Scene label="A ball falls from 9 m and bounces lower each time" seconds={5} height={220} done={done}>
      {(t) => {
        const time = Math.min(t, 4.1);
        const [x, y] = place(time);
        return (
          <>
            <Floor y={200} />
            <Arrow from={[34, 194]} to={[34, 30]} color={LINE} w={1.4} both /><Note x={44} y={118} at="start">9 m</Note>
            <Line d={through(trace(place, 0, time || 0.001, 160))} color={HOT} w={1.8} opacity="0.7" />
            <Dot x={x} y={y} r={7} color={HOT} />
            <Note x={290} y={60}>e = 0.5</Note>
            {done && time > 2.02 && <Note x={place(2 * FALL)[0]} y={140} color={GOOD}>2.25 m</Note>}
            {done && t > 4.1 && <Note x={290} y={90} color={GOOD} size={15}>15 m in all</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SpringBetween({ done }) {
  const [unit, turn, hit] = [22, 3, 1.4]; // Pixels for 1 m/s, the ω of the drawing, and the moment when P meets the spring
  const half = Math.PI / turn;
  return (
    <Scene label="Block P of 2 kg moves at 3 m/s towards block Q of 1 kg, which has a spring on its side" seconds={done ? 3.2 : 2} height={160} done={done}>
      {(time) => {
        const t = done ? time : Math.min(time, hit);
        const touch = clamp(t - hit, 0, half);
        const after = Math.max(0, t - hit - half);
        const squeeze = ((3 * unit) / turn) * Math.sin(turn * touch);
        const middle = 2 * unit * touch;
        const p = 40 + 3 * unit * Math.min(t, hit) + middle + squeeze / 3 + 1 * unit * after;
        const q = 40 + 3 * unit * hit + 88 + middle - (2 * squeeze) / 3 + 4 * unit * after;
        const [vp, vq] = after ? [1, 4] : [2 + Math.cos(turn * touch), 2 - 2 * Math.cos(turn * touch)];
        const spring = q - 66 + (touch && !after ? squeeze : 0);
        return (
          <>
            <Floor y={118} />
            <Block x={p} y={95} w={40} h={42}>P</Block>
            <Spring from={[q - 18, 97]} to={[spring, 97]} r={8} coils={6} /><Line d={`M${spring} 84V110`} w={3} />
            <Block x={q} y={98} w={36} h={36} color={INK}>Q</Block>
            <Note x={p} y={146}>2 kg</Note><Note x={q} y={146}>1 kg</Note>
            {(t < hit || done) && <><Arrow from={[p - 10, 62]} to={[p - 10 + 16 * vp, 62]} /><Note x={p} y={50} color={HOT}>{`${vp.toFixed(1).replace(".0", "")} m/s`}</Note></>}
            {done && t > hit && <><Arrow from={[q - 10, 62]} to={[q - 10 + 16 * vq, 62]} color={GOOD} /><Note x={q + 8} y={50} color={GOOD}>{`${vq.toFixed(1).replace(".0", "")} m/s`}</Note></>}
            {done && t > hit && !after && <Note x={200} y={22} color={GOOD}>{squeeze > 20 ? "Shortest spring: 10 cm, both at 2 m/s" : ""}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlantingBounce({ done }) {
  const [hit, speed] = [1.4, 116];
  return (
    <Scene label="A ball hits a smooth floor at 30 degrees to the normal" seconds={done ? 3.4 : 2} height={205} done={done}>
      {(t) => {
        const before = Math.min(0, t - hit) * speed;
        const after = Math.max(0, t - hit) * speed * Math.SQRT1_2;
        const [x, y] = after && done ? [180 + after * Math.SQRT1_2, 168 - after * Math.SQRT1_2] : [180 + before * 0.5, 168 + before * 0.866];
        return (
          <>
            <Floor y={176} />
            <Line d="M180 168V24" dash w={1.5} />
            <Line d="M99 28L180 168" color={HOT} />
            <Line d="M180 110A58 58 0 0 0 151 118" w={1.6} /><Note x={160} y={104}>30°</Note>
            {done && after > 0 && <Line d={`M180 168L${x} ${y}`} color={GOOD} />}
            {done && after > 50 && <><Line d="M180 122A46 46 0 0 1 212.5 135.5" color={GOOD} w={1.6} /><Note x={204} y={114} color={GOOD}>45°</Note></>}
            {done && t > 3 && <Note x={284} y={150} at="start" color={GOOD}>half the energy</Note>}
            {!done && t > hit && <Note x={214} y={130} at="start" color={HOT}>and then?</Note>}
            <Dot x={x} y={y} r={7} color={after && done ? GOOD : HOT} />
          </>
        );
      }}
    </Scene>
  );
}
