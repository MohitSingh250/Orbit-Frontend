import { Arrow, Dot, Floor, Line, Note, Wheel } from "../kit";
import { Angle, Balloon, Ball, Bike, Boat, Car, Force, Person, Size, Slope, Tower, Tree, Wall, Water } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, areaTo, clamp, follow, mix, onLines, part, rad, range, soft, through, trace } from "../math";

const SPEED = [[0, 10], [4, -10], [6, -10]];
const PUSH = [[0, 6], [6, -6]];
const PLACES = [[0, 5], [8, 5], [12, 0]];
/** The path of a throw: the place after `t`, from [x, y] with the velocity [u, w]. */
const thrown = ([x, y], [u, w], g = 10) => (t) => [x + u * t, y + w * t - (g / 2) * t * t];

const swimmer = follow([0, 60], ([x, y], dt) => {
  const r = Math.hypot(x, y) || 1;
  return r < 0.3 ? [0, 0] : [x + (1 - (2 * x) / r) * dt, y - ((2 * y) / r) * dt];
}, 41, 0.02);

export default {
  "half-the-way-or-half-the-time": (p) => (
    <Stage {...p} label="Two cars at the start of the same road. Car X changes its speed at half of the way, car Y at half of its time." seconds={5.2} height={176} answer="Y is there after 4.8 h, X needs 5 h">
      {(t, done) => {
        const now = Math.min(5, t);
        const x = now < 3 ? now * 40 : 120 + (now - 3) * 60;
        const y = Math.min(240, now < 2.4 ? now * 40 : 96 + (now - 2.4) * 60);
        const at = (s) => 60 + (s / 240) * 280;
        return (
          <>
            {[[62, x, "X"], [142, y, "Y"]].map(([ground, s, name]) => (
              <g key={name}>
                <Line d={`M35 ${ground}H365M340 ${ground - 34}V${ground}`} />
                <Note x={22} y={ground - 8} color={INK} size={15}>{name}</Note>
                <Car x={at(s)} y={ground} color={name === "X" ? INK : HOT} />
                {done && <Line d={`M${at(name === "X" ? 120 : 96)} ${ground - 5}v10`} color={GOOD} w={2.4} />}
              </g>
            ))}
            <Note x={200} y={82} size={13}>half of the way at 40, half at 60 km/h</Note>
            <Note x={200} y={162} size={13}>half of the time at 40, half at 60 km/h</Note>
          </>
        );
      }}
    </Stage>
  ),
  "half-a-second-too-late": (p) => (
    <Stage {...p} label="A car at 20 m/s, 50 m in front of a tree on the road" seconds={5.2} height={130} answer="10 m to react, 40 m to stop: a = 20²/80 = 5 m/s²">
      {(t, done) => {
        const s = t < 0.5 ? 20 * t : 10 + 20 * Math.min(4, t - 0.5) - 2.5 * Math.min(4, t - 0.5) ** 2;
        const at = (m) => 50 + m * 5.8;
        return (
          <>
            <Floor y={92} />
            <Tree x={at(50) + 18} y={92} h={56} />
            <Car x={at(s) - 28} y={92} />
            <Force at={[at(s), 80]} dir={0} len={(20 - Math.max(0, Math.min(4, t - 0.5)) * 5) * 2.4} color={INK}>{t ? "" : "20 m/s"}</Force>
            <Size from={[at(0), 118]} to={[at(50), 118]} gap={-1}>50 m</Size>
            {done && <Note x={120} y={36} color={t < 0.5 ? HOT : GOOD} size={13}>{t < 0.5 ? "still at 20 m/s" : "the brakes work"}</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "the-last-second": (p) => (
    <Stage {...p} label="A stone at the top of a tower. In the last second it falls 35 m." seconds={4.6} height={214} answer="35 m in the 4th second: h = 5·4² = 80 m">
      {(t, done) => {
        const at = (m) => 24 + m * 2.1;
        const now = Math.min(4, t);
        return (
          <>
            <Floor y={202} from={90} to={330} />
            <Tower x={130} y={202} w={50} h={178} />
            {done && range(Math.floor(now) + 1).map((k) => <g key={k}><Dot x={200} y={at(5 * k * k) - 6} r={3} color={LINE} /><Note x={214} y={at(5 * k * k) + [-3, 1, 2, 2, 2][k]} at="start" size={13}>{k} s</Note></g>)}
            <Ball x={200} y={at(5 * now * now) - 6} r={7} />
            {(!done || t > 4) && <Size from={[264, at(80) - 2]} to={[264, at(45)]} gap={-10}>last second: 35 m</Size>}
            {!done && <Size from={[112, 202]} to={[112, 24]} gap={12}>h = ?</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "speed-that-depends-on-the-place": (p) => (
    <Stage {...p} label="A body on the x axis with a speed that grows with the root of the place" seconds={2.6} height={120} answer="√x = 2t, so x = 4t²: 16 m after 2 s">
      {(t, done) => {
        const now = Math.min(2, t);
        const at = (x) => 50 + x * 18;
        const x = done ? 4 * now * now : 4;
        return (
          <>
            <Arrow from={[30, 80]} to={[376, 80]} color={LINE} w={1.5} />
            {[0, 4, 8, 12, 16].map((v) => <g key={v}><Line d={`M${at(v)} 76v8`} w={1.5} /><Note x={at(v)} y={100} size={13}>{v}{v === 16 ? " m" : ""}</Note></g>)}
            <Force at={[at(x), 68]} dir={0} len={Math.sqrt(x) * 12} />
            <Ball x={at(x)} y={68} r={9} />
            <Note x={at(x)} y={44} color={INK}>v = 4√x</Note>
            {done && <Note x={376} y={24} at="end" color={GOOD}>{now.toFixed(1)} s</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "rain-from-ahead": (p) => (
    <Stage {...p} label="The rain as the woman sees it: straight down when she walks at 3 m/s, from ahead when she walks at 6 m/s" seconds={3} live height={196} answer="The rain has 3 m/s sideways and 4 m/s down: 5 m/s">
      {(t, done) => [[105, 0, "3 m/s", 36], [290, 3, "6 m/s", 72]].map(([x, side, words, len]) => (
        <g key={words}>
          <Floor y={150} from={x - 80} to={x + 80} />
          {range(12).map((i) => {
            const fall = ((t * 0.7 + i * 0.37) % 1) * 120;
            const [dx, dy] = [-side * 5, 20];
            const top = [x - 66 + ((i * 37) % 132) + (side ? 34 : 0) - (fall * side) / 4, 24 + fall];
            return top[1] < 132 && top[0] > x - 82 && <Line key={i} d={`M${top[0]} ${top[1]}l${dx} ${dy}`} color={SOFT} w={1.8} />;
          })}
          <Person x={x} y={150} h={52} step={0.1 + 0.06 * Math.sin(t * 9)} />
          <Force at={[x + 14, 122]} dir={0} len={len * 0.58} color={INK} size={13}>{words}</Force>
          {done && <><Arrow from={[x - 44, 40]} to={[x - 8, 88]} color={GOOD} w={2.6} /></>}
          <Note x={x} y={182} size={13}>{side ? "from ahead, tan θ = 3/4" : "straight down"}</Note>
        </g>
      ))}
    </Stage>
  ),
  "there-and-back-again": (p) => (
    <Plot {...p} label="Velocity against time: falls evenly from 10 m/s at 0 to −10 m/s at 4 s, then stays −10 m/s until 6 s" x={[0, 6]} y={[-10, 10]} box={[50, 22, 340, 150]} names={["t (s)", "v (m/s)"]} xt={[4, 6].map((v) => [v, ""])} yt={[-10, 10]} height={208} curves={[[SPEED]]} dots={[]} seconds={5} run={(x) => onLines(SPEED, x)} sweep answer="Way 10 + 10 + 20 = 40 m, but only 20 m from the start">
      {(at, now, done) => (
        <>
          {[2, 4].map((v) => <Note key={v} x={at([v, 0])[0] + (v === 2 ? 10 : 0)} y={at([v, 0])[1] - 9} size={13}>{v}</Note>)}
          <Line d={`M60 194H340M200 189v10`} w={1.5} />
          <Note x={226} y={184} at="start" size={13}>start</Note>
          <Bike x={200 + (done ? areaTo(SPEED, now) : 0) * 6.4} y={194} color={done ? GOOD : INK} />
        </>
      )}
    </Plot>
  ),
  "the-sandbag-and-the-balloon": (p) => (
    <Stage {...p} label="A balloon rises at 10 m/s. At 75 m a sandbag comes loose." seconds={5.4} height={226} answer="The bag needs 5 s: the balloon is at 75 + 50 = 125 m">
      {(t, done) => {
        const now = Math.min(5, t);
        const at = (h) => 212 - h * 1.12;
        const bag = 75 + 10 * now - 5 * now * now;
        return (
          <>
            <Floor y={212} from={90} to={310} />
            <Line d={`M120 ${at(75)}H280`} color={SOFT} dash w={1.5} />
            <Size from={[120, 212]} to={[120, at(75)]} gap={-9}>75 m</Size>
            <Balloon x={200} y={at(75 + 10 * now)} r={15} />
            <rect x={193} y={Math.min(at(bag), 206) - 1} width="14" height="12" rx="3" fill={INK} />
            <Force at={[232, at(75 + 10 * now) - 22]} dir={90} len={26} size={13}>10 m/s</Force>
            {done && t > 5 && <Size from={[290, 212]} to={[290, at(125)]} gap={9} color={GOOD}>125 m</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "at-the-top-of-the-flight": (p) => (
    <Stage {...p} label="The flight of a ball thrown at an angle, with its highest point" seconds={3} height={186} answer="At the top: a = g and v = u cos θ, neither is zero">
      {(t, done) => {
        const at = (s) => [50 + 300 * s, 166 - 480 * s * (1 - s)];
        const now = done ? Math.min(0.5, t / 4) : 0.5;
        return (
          <>
            <Floor y={172} />
            <Line d={through(trace(at, 0, 1))} color={SOFT} dash />
            {done && <><Force at={at(now)} dir={0} len={54} color={GOOD}>v</Force><Force at={at(now)} dir={-90} len={44} color={GOOD}>g</Force></>}
            <Ball x={at(now)[0]} y={at(now)[1]} r={8} />
            {!done && <Note x={200} y={26} size={13}>the highest point</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "before-the-police-catch-up": (p) => (
    <Stage {...p} label="A car passes at 16 m/s. The motorcycle starts 2 s later with 5 m/s²." seconds={5.8} height={128} answer="Same speed after 3.2 s: gap 32 + 25.6 = 57.6 m">
      {(t, done) => {
        const now = Math.min(5.2, t);
        const [car, bike] = [16 * now, 2.5 * Math.max(0, now - 2) ** 2];
        const at = (m) => 40 + m * 3.6;
        return (
          <>
            <Floor y={88} />
            <Bike x={at(bike)} y={88} />
            <Car x={at(car) + (done ? 0 : 60)} y={88} />
            {!done && <Force at={[at(0) + 90, 72]} dir={0} len={40}>16 m/s</Force>}
            {done && now > 0.6 && <Size from={[at(bike), 112]} to={[at(car), 112]} gap={-1} color={t > 5 ? GOOD : LINE}>{(car - bike).toFixed(1)} m</Size>}
            {!done && <Note x={at(0)} y={30} size={13} at="start">starts 2 s later, a = 5 m/s²</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "measuring-gravity-with-two-light-gates": (p) => (
    <Stage {...p} label="A ball goes up and down past two marks, 10 m apart. Between its two passes are 5 s at the lower mark and 3 s at the upper one." seconds={5.4} height={210} answer="g(2.5² − 1.5²)/2 = 10 m gives g = 5 m/s²">
      {(t, done) => {
        // Measured from the highest point, with 5 m/s²: the marks are 5.625 m and 15.625 m below it
        const at = (below) => 24 + below * 9.4;
        const s = Math.min(5, t) - 2.5;
        const x = 200 + (s < 0 ? -9 : 9);
        return (
          <>
            {[[5.625, "3 s apart", 1.5], [15.625, "5 s apart", 2.5]].map(([m, words, when]) => <g key={words}><Line d={`M120 ${at(m)}H280`} color={done && Math.abs(Math.abs(s) - when) < 0.12 ? GOOD : LINE} dash /><Note x={290} y={at(m) + 5} at="start">{words}</Note></g>)}
            <Size from={[120, at(15.625)]} to={[120, at(5.625)]} gap={-10}>10 m</Size>
            <Line d={through(trace((v) => [200 + v * 0.01 + (v < 0 ? -9 : 9), at(2.5 * v * v)], -2.7, 2.7))} color={SOFT} w={1.5} />
            <Ball x={x} y={at(2.5 * s * s)} r={7} />
            <Floor y={198} from={120} to={280} />
          </>
        );
      }}
    </Stage>
  ),
  "just-over-two-walls": (p) => (
    <Stage {...p} label="Two walls, both 15 m high, 10 m and 30 m from the place of the throw" seconds={3} height={186} answer="Middle at 20 m: y = x(40 − x)/20, so H = 20 m">
      {(t, done) => {
        const at = ([x, y]) => [50 + x * 7.4, 160 - y * 6.4];
        const x = 40 * clamp(t / 2.6);
        const f = (v) => [v, (v * (40 - v)) / 20];
        return (
          <>
            <Floor y={160} />
            {[10, 30].map((v) => <g key={v}><Tower x={at([v, 0])[0] - 5} y={160} w={10} h={96} /><Note x={at([v, 0])[0]} y={181} size={13} clear>{v} m</Note></g>)}
            <Size from={[at([10, 0])[0] + 18, 160]} to={[at([10, 0])[0] + 18, 64]} gap={9}>15 m</Size>
            {done && <Line d={through(trace(f, 0, x).map(at))} color={GOOD} />}
            {done && x > 20 && <Line d={`M${at([20, 0])[0]} 160V${at([20, 20])[1]}`} color={GOOD} dash w={1.5} />}
            <Ball x={at(f(x))[0]} y={at(f(x))[1] - 4} r={6} />
          </>
        );
      }}
    </Stage>
  ),
  "at-right-angles-to-the-start": (p) => (
    <Stage {...p} label="A throw at 40 m/s with sin θ = 0.8" seconds={5.6} height={206} answer="When g·t·sin θ = u: t = 40/8 = 5 s">
      {(t, done) => {
        const now = Math.min(5, t);
        const f = thrown([0, 0], [24, 32]);
        const at = ([x, y]) => [60 + x * 1.75, 182 - y * 2.7];
        const [x, y] = at(f(now));
        const [vx, vy] = [24, 32 - 10 * now];
        return (
          <>
            <Floor y={190} />
            <Force at={at([0, 0])} dir={53.1} len={60} color={INK}>40 m/s</Force>
            <Angle at={at([0, 0])} from={0} to={53.1} r={22}>θ</Angle>
            {done && <><Line d={through(trace(f, 0, now).map(at))} color={HOT} dash /><Arrow from={[x, y]} to={[x + vx * 1.5, y - vy * 1.5]} color={t > 5 ? GOOD : HOT} />{t > 5 && <Arrow from={[x, y]} to={[x + 36, y - 48]} color={SOFT} />}</>}
            <Ball x={x} y={y} r={7} />
          </>
        );
      }}
    </Stage>
  ),
  "straight-into-the-slope": (p) => (
    <Stage {...p} label="A ball is thrown from the foot of a slope of 45° and hits it at right angles after 2 s" seconds={2.8} height={196} answer="It arrives at x = y = 10 m, so 10 m above the foot">
      {(t, done) => {
        const f = thrown([0, 0], [5, 15]);
        const at = ([x, y]) => [110 + x * 14, 180 - y * 14];
        const now = Math.min(2, t);
        const [x, y] = at(f(now));
        return (
          <>
            <Slope x={110} y={180} w={165} angle={45}>45°</Slope>
            {done ? <Line d={through(trace(f, 0, now).map(at))} color={GOOD} dash /> : <Force at={[104, 172]} dir={71.6} len={50} />}
            <Ball x={x - 5} y={y - 5} r={6} />
            {t >= 2 && <><Line d={`M${x} ${y}l-8 -8l8 -8l8 8`} color={GOOD} w={1.6} /><Size from={[296, 180]} to={[296, y]} gap={9} color={GOOD}>10 m</Size></>}
          </>
        );
      }}
    </Stage>
  ),
  "the-slow-swimmer": (p) => (
    <Stage {...p} label="A river 90 m wide that flows at 5 m/s, and a swimmer who can swim at 3 m/s" seconds={4} height={196} answer="Aim 37° upstream: carried 90·4/3 = 120 m">
      {(t, done) => {
        // Best way: swim at right angles to the path. Across 2.4 m/s, downstream 5 − 1.8 = 3.2 m/s
        const s = clamp(t / 3.4);
        const [x, y] = [90 + 240 * 0.92 * s, 166 - 138 * s];
        return (
          <>
            <path d="M20 28H380V166H20Z" fill={HOT} fillOpacity="0.1" />
            <Line d="M20 28H380M20 166H380" w={2.6} />
            {range(3).map((i) => <Arrow key={i} from={[290 + ((i * 13) % 20), 60 + i * 38]} to={[340 + ((i * 13) % 20), 60 + i * 38]} color={SOFT} />)}
            <Note x={345} y={52}>5 m/s</Note>
            <Size from={[44, 166]} to={[44, 28]} gap={-9}>90 m</Size>
            {done && <><Line d={`M90 166L${x} ${y}`} color={GOOD} dash />{s < 1 && <Force at={[x, y]} dir={126.9} len={34} color={INK} size={13}>3</Force>}<Line d="M90 166V28" color={SOFT} dash />{s === 1 && <Size from={[90, 14]} to={[x, 14]} gap={0} color={GOOD}>120 m</Size>}</>}
            <Ball x={x} y={y} r={7} color={INK} />
            {!done && <Note x={104} y={158} at="start">3 m/s in still water</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "two-ships-in-the-fog": (p) => (
    <Stage {...p} label="Ship A sails north at 6 m/s. Ship B, 100 m east of it, sails west at 8 m/s." seconds={4.5} height={196} answer="After 8 s they are nearest: √(48² + 36²) = 60 m">
      {(t, done) => {
        const now = Math.min(8, t * 2.2);
        const at = ([x, y]) => [80 + x * 2.3, 172 - y * 2.3];
        const [a, b] = [at([0, 6 * now]), at([100 - 8 * now, 0])];
        return (
          <>
            <Line d={`M80 172V20M80 172H340`} color={SOFT} dash />
            {done ? <Line d={through([a, b])} color={t > 3.7 ? GOOD : LINE} w={1.8} /> : <Size from={[96, 186]} to={[322, 186]} gap={0}>100 m</Size>}
            <Boat x={a[0]} y={a[1]} turn={90} color={INK} /><Boat x={b[0]} y={b[1]} turn={180} />
            <Note x={56} y={a[1] + 5} at="end" color={INK}>A</Note><Note x={b[0]} y={b[1] - 18} color={HOT}>B</Note>
            <Note x={104} y={34} at="start" size={13}>A: 6 m/s north</Note><Note x={376} y={34} at="end" size={13}>B: 8 m/s west</Note>
            {done && t > 3.7 && <Note x={(a[0] + b[0]) / 2 + 12} y={(a[1] + b[1]) / 2 - 8} at="start" color={GOOD}>60 m</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "until-it-stops-again": (p) => (
    <Plot {...p} label="Acceleration against time: falls evenly from 6 m/s² at 0 to −6 m/s² at 6 s" x={[0, 6]} y={[-6, 6]} box={[50, 24, 340, 146]} names={["t (s)", "a (m/s²)"]} xt={[[3, ""], [6, ""]]} yt={[-6, 6]} height={204} curves={[[PUSH]]} seconds={5} run={(x) => onLines(PUSH, x)} sweep answer="v = 6t − t² is zero again at 6 s, x = 3t² − t³/3 = 36 m">
      {(at, now, done) => (
        <>
          <Note x={at([3, 0])[0] + 11} y={at([3, 0])[1] - 9} size={13}>3</Note><Note x={at([6, 0])[0]} y={at([6, 0])[1] - 9} size={13}>6</Note>
          <Line d="M50 192H350" w={1.5} />
          <Car x={66 + (done ? 3 * now * now - now ** 3 / 3 : 0) * 7.4} y={192} s={0.8} color={done ? GOOD : INK} />
        </>
      )}
    </Plot>
  ),
  "pushed-over-twelve-metres": (p) => (
    <Plot {...p} label="Acceleration against place: 5 m/s² from 0 to 8 m, then falling evenly to 0 at 12 m" x={[0, 12]} y={[0, 5]} box={[50, 28, 340, 138]} names={["x (m)", "a (m/s²)"]} xt={[4, 8, 12]} yt={[5]} height={206} curves={[[PLACES]]} drop={[[8, 5]]} seconds={4} run={(x) => onLines(PLACES, x)} sweep answer="v²/2 = area = 40 + 10 = 50, so v = 10 m/s">
      {(at, now, done) => (
        <>
          <Line d="M36 194H372" w={1.5} />
          <Line d={`M${at([done ? now : 0, 0])[0] - 18} 193h36q6 0 6 -6M${at([done ? now : 0, 0])[0] - 10} 193v-10h20v10`} color={done ? GOOD : INK} w={2.2} />
          {done && <Force at={[at([now, 0])[0] + 26, 184]} dir={0} len={3 * Math.sqrt(2 * areaTo(PLACES, now))} color={GOOD} />}
        </>
      )}
    </Plot>
  ),
  "four-throws-four-angles": (p) => (
    <Stage {...p} label="The flights of balls thrown with the same speed at different angles" seconds={3.4} height={186} answer="P 45°, Q 30°, R 60°, S about 76°">
      {(t, done) => {
        const s = done ? clamp(t / 3) : 1;
        const way = (deg) => (v) => { const T = 2 * Math.sin(rad(deg)) * v; return [44 + 300 * Math.cos(rad(deg)) * T, 164 - 300 * (Math.sin(rad(deg)) * T - T * T / 2)]; };
        return (
          <>
            <Floor y={164} />
            {[[30, "Q"], [45, "P"], [60, "R"], [76, "S"]].map(([deg, name]) => (
              <g key={deg}>
                <Line d={through(trace(way(deg), 0, s))} color={done ? HOT : SOFT} />
                {done && <Dot x={way(deg)(s)[0]} y={way(deg)(s)[1]} r={5} />}
                {done && <Note x={way(deg)(0.5)[0]} y={way(deg)(0.5)[1] - 7} color={GOOD} size={13}>{name} {deg}°</Note>}
              </g>
            ))}
            {!done && <Angle at={[44, 164]} from={0} to={60} r={34}>θ</Angle>}
          </>
        );
      }}
    </Stage>
  ),
  "nothing-given-but-an-angle": (p) => (
    <Stage {...p} label="A body starts from rest on a circle and becomes faster at a constant rate" seconds={3.4} height={210} answer="v²/r = a and v² = 2aφr, so φ = 0.5 rad">
      {(t, done) => {
        const phi = done ? 0.5 * clamp(t / 2.8) ** 2 : 0.2;
        const [x, y] = [200 + 84 * Math.cos(phi), 108 - 84 * Math.sin(phi)];
        const deg = (phi * 360) / TAU;
        const inward = 2 * phi * 46;
        const [ax, ay] = [-Math.sin(phi) * 46 - Math.cos(phi) * inward, -Math.cos(phi) * 46 + Math.sin(phi) * inward];
        return (
          <>
            <circle cx="200" cy="108" r="84" stroke={LINE} strokeWidth="2" />
            <Line d={`M284 108H200L${x} ${y}`} color={SOFT} w={1.6} />
            {done && <><Force at={[x, y]} dir={90 + deg} len={46} color={INK} size={13}>v</Force><Arrow from={[x, y]} to={[x + ax, y + ay]} color={t > 2.8 ? GOOD : HOT} />{t > 2.8 && <Note x={x + ax - 8} y={y + ay - 4} at="end" color={GOOD}>45°</Note>}</>}
            <Ball x={x} y={y} r={8} />
            <Angle at={[200, 108]} from={0} to={deg} r={40}>{done && deg < 12 ? "" : "φ"}</Angle>
            {!done && <Note x={296} y={112} at="start" size={13}>start</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "a-bolt-falls-in-a-lift": (p) => (
    <Stage {...p} label="A lift that accelerates upwards. A bolt comes loose from its ceiling, 2.16 m above the floor." seconds={3.4} height={212} answer="0.6 s of fall: 2.5·0.6 − 5·0.6² = −0.3 m">
      {(t, done) => {
        const now = Math.min(0.6, t / 5);
        const lift = 2.5 * now + now * now;
        const bolt = 2.5 * now - 5 * now * now;
        const at = (m) => 72 - m * 32;
        return (
          <>
            <Line d={`M200 0V${at(lift)}`} w={2.4} />
            <rect x="150" y={at(lift)} width="100" height={2.16 * 32} stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" />
            <Line d={`M96 ${at(0)}H304`} color={SOFT} dash w={1.5} />
            <rect x="196" y={at(bolt)} width="8" height="12" rx="2" fill={HOT} />
            {!done && <><Size from={[266, at(-2.16)]} to={[266, at(0)]} gap={9}>2.16 m</Size><Force at={[130, 116]} dir={90} len={40}>2 m/s²</Force></>}
            {done && t > 3 && <Size from={[290, at(0)]} to={[290, at(-0.3) + 12]} gap={10} color={GOOD}>0.3 m</Size>}
            <Note x={200} y={196} size={13}>seen from the building</Note>
          </>
        );
      }}
    </Stage>
  ),
  "the-weakest-throw-that-arrives": (p) => (
    <Stage {...p} label="A target 40 m above the ground, 30 m away along the ground" seconds={3.4} height={208} answer="u² = g(h + √(h² + d²)) = 10·90, so u = 30 m/s">
      {(t, done) => {
        // The weakest throw starts half-way between the line to the target and the vertical: tan α = 3
        const f = thrown([0, 0], [30 / Math.sqrt(10), 90 / Math.sqrt(10)]);
        const at = ([x, y]) => [120 + x * 4, 188 - y * 4];
        const s = clamp(t / 3) * Math.sqrt(10);
        const [x, y] = at(f(s));
        return (
          <>
            <Floor y={192} from={80} to={320} />
            <Line d="M240 188V28" color={SOFT} dash /><Size from={[262, 188]} to={[262, 28]} gap={9}>40 m</Size>
            <Note x={180} y={184} size={13}>30 m</Note>
            {[14, 9, 4].map((r) => <circle key={r} cx="240" cy="28" r={r} stroke={HOT} strokeWidth="2" />)}
            {done && <Line d={through(trace(f, 0, s).map(at))} color={GOOD} dash />}
            <Ball x={x} y={y - 4} r={6} color={INK} />
          </>
        );
      }}
    </Stage>
  ),
  "the-engine-stops": (p) => (
    <Stage {...p} label="A boat at 8 m/s when the engine stops. After 20 m it still has 4 m/s." seconds={5} height={130} answer="Equal ways take equal bits of speed: 20 m more">
      {(t, done) => {
        // v falls by the same amount for every metre: v = 8 − x/5
        const s = done ? 40 * (1 - Math.exp(-t * 0.95)) : 0;
        const at = (m) => 60 + m * 6.6;
        return (
          <>
            <Water x={20} y={74} w={360} h={26} t={done ? t : 0} />
            <g transform={`translate(${at(s)} 76)`}><path d="M-26 -8H28L18 6H-18ZM-14 -8V-18H4V-8" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /></g>
            <Force at={[at(s) + 32, 58]} dir={0} len={(8 - s / 5) * 5} size={13}>{s < 0.5 ? "8 m/s" : ""}</Force>
            {[[0, "8 m/s"], [20, "4 m/s"], ...(done ? [[40, "0"]] : [])].map(([m, words]) => <g key={m}><Line d={`M${at(m)} 100v8`} color={m === 40 ? GOOD : LINE} /><Note x={at(m)} y={124} size={13} color={m === 40 ? GOOD : undefined}>{words}</Note></g>)}
            <Size from={[at(0) + 26, 118]} to={[at(20) - 26, 118]} gap={0}>20 m</Size>
          </>
        );
      }}
    </Stage>
  ),
  "six-dogs": (p) => (
    <Stage {...p} label="Six dogs at the corners of a regular hexagon. Each runs towards the next one." seconds={5.4} height={210} answer="They close in with 4 − 2 = 2 m/s: 10/2 = 5 s">
      {(t, done) => {
        // The hexagon turns and shrinks: side 10 − 2t, and every dog moves at 60° to the line to the middle
        const spot = (k, s) => { const side = Math.max(0.02, 1 - s / 5); const turn = rad(60 * k) - Math.log(side) * Math.tan(rad(60)); return [200 + 92 * side * Math.cos(turn), 104 - 92 * side * Math.sin(turn)]; };
        const now = Math.min(5, t);
        const dogs = range(6).map((k) => spot(k, now));
        return (
          <>
            <Line d={through(range(6).map((k) => spot(k, 0)), true)} color={SOFT} dash />
            {done && range(6).map((k) => <Line key={k} d={through(trace((s) => spot(k, s), 0, now, 80))} color={HOT} w={1.6} />)}
            <Line d={through(dogs, true)} color={LINE} w={1.4} />
            {dogs.map(([x, y], k) => <Dot key={k} x={x} y={y} r={7} color={k ? INK : HOT} />)}
            {!done && dogs.map(([x, y], k) => { const [a, b] = dogs[(k + 1) % 6]; return <Arrow key={k} from={[x, y]} to={[mix(x, a, 0.42), mix(y, b, 0.42)]} />; })}
            {!done && <Note x={200} y={108}>side 10 m, 4 m/s</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "a-throw-in-a-side-wind": (p) => (
    <Stage {...p} label="A ball is thrown straight up at 20 m/s while the wind pushes it sideways" seconds={4.6} height={206} answer="It lands 40 m away; its smallest speed is 4√5 m/s">
      {(t, done) => {
        const f = (s) => [2.5 * s * s, 20 * s - 5 * s * s];
        const at = ([x, y]) => [90 + x * 6, 184 - y * 7.6];
        const now = Math.min(4, t);
        const [x, y] = at(f(now));
        return (
          <>
            <Floor y={190} />
            {range(3).map((i) => <Arrow key={i} from={[24, 40 + i * 40]} to={[62, 40 + i * 40]} color={SOFT} />)}
            <Note x={24} y={24} at="start" size={13}>wind: 5 m/s² sideways</Note>
            {done ? <Line d={through(trace(f, 0, now).map(at))} color={GOOD} dash /> : <Force at={[90, 176]} dir={90} len={56} color={INK}>20 m/s</Force>}
            {done && now >= 1.6 && <><Dot x={at(f(1.6))[0]} y={at(f(1.6))[1]} r={4} color={GOOD} /><Note x={at(f(1.6))[0] + 8} y={at(f(1.6))[1] + 18} at="start" color={GOOD} size={13}>slowest here</Note></>}
            {done && now === 4 && <Note x={310} y={182} at="end" color={GOOD}>40 m</Note>}
            <Ball x={x} y={y} r={7} />
          </>
        );
      }}
    </Stage>
  ),
  "two-stones-in-the-air": (p) => (
    <Stage {...p} label="Two stones, 50 m apart, thrown at the same moment towards each other" seconds={3.2} height={190} answer="Relative speed 20 and 15: nearest after 1.6 s, 30 m">
      {(t, done) => {
        const now = Math.min(2, t * 0.75);
        const at = ([x, y]) => [70 + x * 5.2, 164 - y * 4.4];
        const [a, b] = [thrown([0, 0], [10, 25]), thrown([50, 0], [-10, 10])];
        const [p1, p2] = [at(a(now)), at(b(now))];
        const near = Math.abs(now - 1.6) < 0.05;
        return (
          <>
            <Floor y={170} />
            {done ? <><Line d={through(trace(a, 0, now).map(at))} color={INK} dash w={1.5} /><Line d={through(trace(b, 0, now).map(at))} dash w={1.5} color={HOT} />{now >= 1.6 ? <><Line d={through([at(a(1.6)), at(b(1.6))])} color={GOOD} w={2} /><Note x={212} y={100} color={GOOD}>30 m</Note></> : <Line d={through([p1, p2])} color={near ? GOOD : SOFT} />}</> : (
              <>
                <Arrow from={p1} to={[p1[0] + 30, p1[1] - 75]} color={INK} /><Arrow from={p2} to={[p2[0] - 30, p2[1] - 30]} />
                <Note x={112} y={84} at="start" size={13}>(10, 25) m/s</Note><Note x={330} y={118} size={13}>(−10, 10) m/s</Note><Size from={[82, 184]} to={[318, 184]} gap={0}>50 m</Size>
              </>
            )}
            <Ball x={p1[0]} y={p1[1]} r={7} color={INK} /><Ball x={p2[0]} y={p2[1]} r={7} />
          </>
        );
      }}
    </Stage>
  ),
  "a-wall-that-swallows-speed": (p) => (
    <Stage {...p} label="A ball is thrown at an upright wall, 30 m away. The wall gives back half of the speed at right angles to it." seconds={4} height={190} answer="90/u₁ = 2u₂/g, so u₁u₂ = 450: least u = 30 m/s">
      {(t, done) => {
        const u = 30 / Math.SQRT2;
        const hit = 30 / u;
        const f = (s) => [s < hit ? u * s : 30 - (u / 2) * (s - hit), u * s - 5 * s * s];
        const at = ([x, y]) => [70 + x * 8.4, 164 - y * 5.4];
        const now = clamp(t / 3.6) * 3 * hit;
        const [x, y] = at(f(now));
        return (
          <>
            <Floor y={170} /><Wall x={328} y={96} w={148} side="right" />
            {done ? <Line d={through(trace(f, 0, now, 90).map(at))} color={GOOD} dash /> : <Force at={at([0, 0])} dir={45} len={54} color={INK} />}
            <Size from={[90, 184]} to={[322, 184]} gap={0}>30 m</Size>
            <Ball x={Math.min(x, 319)} y={y} r={7} />
          </>
        );
      }}
    </Stage>
  ),
  "over-the-garden-shed": (p) => (
    <Stage {...p} label="A shed with a flat roof, 2 m wide and 4 m high" seconds={3.2} height={196} answer="u² = g(2·4 + 2) = 100, so u = 10 m/s">
      {(t, done) => {
        // At the edge of the roof the ball needs the weakest throw over 2 m: v² = g·2 at 45°
        const v = Math.sqrt(10);
        const f = (s) => [-1 + v * (s + 0), 4 + v * s - 5 * s * s];
        const start = (v - Math.sqrt(10 + 80)) / 10;
        const end = (v + Math.sqrt(10 + 80)) / 10;
        const at = ([x, y]) => [200 + x * 32, 172 - y * 30];
        const now = mix(start, end, clamp(t / 2.8));
        const [x, y] = done ? at(f(now)) : at(f(start));
        return (
          <>
            <Floor y={172} />
            <Tower x={168} y={172} w={64} h={120} />
            <Size from={[168, 66]} to={[232, 66]} gap={-12}>2 m</Size><Size from={[248, 172]} to={[248, 52]} gap={9}>4 m</Size>
            {done && <Line d={through(trace(f, start, now).map(at))} color={GOOD} dash />}
            <Ball x={x} y={y - 5} r={6} />
          </>
        );
      }}
    </Stage>
  ),
  "the-sliding-ladder": (p) => (
    <Stage {...p} label="A ladder of 5 m leans against a wall. Its lower end is 3 m from the wall and moves away at 4 m/s." seconds={3} height={204} answer="Top 3 m/s down, middle 2.5 m/s, 1 rad/s: all four hold">
      {(t, done) => {
        const foot = done ? mix(1.6, 3, soft(part(t, 0, 2.4))) : 3;
        const top = Math.sqrt(25 - foot * foot);
        const at = ([x, y]) => [130 + x * 34, 184 - y * 34];
        const [a, b] = [at([foot, 0]), at([0, top])];
        const end = done && t > 2.4;
        return (
          <>
            <Floor y={186} from={130} to={340} /><Wall x={128} y={100} w={172} side="left" />
            <Line d={through([a, b])} color={INK} w={4} />
            <Force at={a} dir={0} len={64} size={13} dx={-34} dy={-14}>4 m/s</Force>
            {end && <><Force at={[b[0] + 4, b[1]]} dir={-90} len={48} color={GOOD} size={13} dx={-32} dy={-20}>3 m/s</Force><Force at={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]} dir={-37} len={40} color={GOOD} size={13}>2.5 m/s</Force></>}
            <Note x={(a[0] + b[0]) / 2 + 12} y={(a[1] + b[1]) / 2 - 8} at="start">5 m</Note>
            {!done && <Size from={[130, 172]} to={[a[0] - 6, 172]} gap={11}>3 m</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "mud-from-a-wheel": (p) => (
    <Stage {...p} label="A wheel with a radius of 40 cm rolls at 4 m/s over wet ground. Drops fly off its rim." seconds={5.3} live height={206} answer="R + v²/2g + gR²/2v² = 0.4 + 0.8 + 0.05 = 1.25 m">
      {(t, done) => {
        // The highest drop leaves where sin β = gR/v² = 1/4 above the axle, on the side that goes up
        const [R, v] = [0.4, 4];
        const at = ([x, y]) => [x, 188 - y * 118];
        const wheel = 90 + t * 42;
        const drops = range(9).map((i) => {
          const born = i * 0.32;
          const age = (t - born) * 0.089;
          if (age < 0) return null;
          const beta = done && i === 3 ? Math.asin(0.25) : rad(20 + ((i * 47) % 130));
          const x0 = 90 + born * 42 - R * 118 * Math.cos(beta);
          const [ux, uy] = [v * (1 + Math.sin(beta)), v * Math.cos(beta)];
          const [x, y] = [x0 + ux * age * 118, R + R * Math.sin(beta) + uy * age - 5 * age * age];
          return y > 0 && x < 390 && <Dot key={i} x={x} y={at([0, y])[1]} r={done && i === 3 ? 4.5 : 3} color={done && i === 3 ? GOOD : HOT} />;
        });
        return (
          <>
            <Floor y={188} />
            {drops}
            <Wheel x={wheel} y={188 - R * 118} r={R * 118} turn={(t * 42) / (R * 118) * (180 / Math.PI)} spokes={3} />
            {t < 0.4 && <Force at={[wheel, 188 - R * 118]} dir={0} len={62} color={INK}>4 m/s</Force>}
            {done && <><Line d={`M20 ${at([0, 1.25])[1]}H380`} color={GOOD} dash w={1.5} /><Note x={376} y={at([0, 1.25])[1] - 6} at="end" color={GOOD} size={13}>1.25 m</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "always-aiming-at-the-tree": (p) => (
    <Stage {...p} label="A river 60 m wide that flows at 1 m/s. Ravi swims at 2 m/s, always towards a tree on the other bank." seconds={5} height={200} answer="t = 60·2/(2² − 1²) = 40 s">
      {(t, done) => {
        const at = ([x, y]) => [150 + x * 2.2, 40 + y * 2.2];
        const s = clamp(t / 4.6) * 40;
        const [x, y] = at(swimmer(s));
        return (
          <>
            <path d="M20 40H380V172H20Z" fill={HOT} fillOpacity="0.1" /><Line d="M20 40H380M20 172H380" w={2.6} />
            <Tree x={150} y={38} h={34} color={INK} />
            {[70, 106, 142].map((v, i) => <Arrow key={v} from={[290 + i * 9, v]} to={[334 + i * 9, v]} color={SOFT} />)}
            <Note x={326} y={58} size={13}>1 m/s</Note>
            <Size from={[60, 172]} to={[60, 40]} gap={-9}>60 m</Size>
            {done && <Line d={through(trace(swimmer, 0, s, 80).map(at))} color={GOOD} dash />}
            <Line d={through([[x, y], at([0, 0])])} color={SOFT} w={1.5} />
            {s < 38 && <Force at={[x, y]} dir={(Math.atan2(y - 40, 150 - x) * 180) / Math.PI} len={34} color={INK} size={13}>{s ? "" : "2 m/s"}</Force>}
            <Ball x={x} y={y} r={7} />
            {done && <Note x={376} y={192} at="end" color={GOOD} size={13}>{s.toFixed(0)} s</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "always-farther-away": (p) => (
    <Stage {...p} label="The distance between a ball in flight and the place of its throw" seconds={3.6} height={208} answer="sin²θ ≤ 8/9, so up to θ = 70.5°">
      {(t, done) => {
        const deg = done ? 70.5 : 60;
        const f = (s) => [2 * Math.sin(rad(deg)) * s * Math.cos(rad(deg)), 2 * Math.sin(rad(deg)) * s * (Math.sin(rad(deg)) - Math.sin(rad(deg)) * s)];
        const at = ([x, y]) => [110 + x * 270, 186 - y * 350];
        const s = done ? clamp(t / 3.2) : 0.6;
        const [x, y] = at(f(s));
        return (
          <>
            <Floor y={190} />
            <Line d={through(trace(f, 0, 1).map(at))} color={SOFT} dash />
            <Line d={through([at([0, 0]), [x, y]])} color={done ? GOOD : HOT} w={2} />
            <Angle at={at([0, 0])} from={0} to={done ? 70.5 : 62} r={24}>θ</Angle>
            <Ball x={x} y={y} r={7} />
            {!done && <Note x={x + 14} y={y + 4} at="start" size={13}>how far away?</Note>}
          </>
        );
      }}
    </Stage>
  ),
};
