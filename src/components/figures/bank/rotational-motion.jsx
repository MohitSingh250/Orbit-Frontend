import { Arrow, Block, Dot, Floor, Line, Note, Wheel } from "../kit";
import { Angle, Ball, Force, Person, Pulley, Rod, Size, Slope, Wall } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, areaTo, clamp, follow, mix, onLines, onSlope, part, rad, range, soft, through, trace } from "../math";

const TORQUE = [[0, 0], [4, 6], [8, 6], [10, 0]];
const deg = (a) => (a * 360) / TAU;
// A rod that swings down about its end, slowly: angle from the level
const barDown = follow([0, 0], ([a, w], dt) => { const v = w + 1.5 * Math.cos(a) * dt * 1.1; return [a + v * dt * 1.1, v]; }, 5);
// A pencil on ice and a rod at a wall: angle from the vertical
const pencil = follow([0.05, 0], ([a, w], dt) => { const s = Math.sin(a); const v = w + ((6 * s - 3 * w * w * s * Math.cos(a)) / (1 + 3 * s * s)) * dt; return [a + v * dt, v]; }, 5);
const atWall = follow([0.06, 0], ([a, w], dt) => { const v = w + 1.5 * Math.sin(a) * dt * 1.3; return [a + v * dt * 1.3, v]; }, 6);

export default {
  "same-pull-same-length-of-thread": (p) => (
    <Stage {...p} label="Two wheels with the same mass and radius. X has its mass at the rim, Y close to the axle. A thread is pulled off each rim." seconds={3.4} height={200} answer="Same work, same energy, but Y turns faster">
      {(t, done) => [[110, "X", 0.5], [290, "Y", 1]].map(([x, name, k]) => {
        const s = done ? Math.min(38, 14 * k * t * t) : 0;
        return (
          <g key={name}>
            <circle cx={x} cy="76" r="52" stroke={LINE} strokeWidth={k === 1 ? 2 : 11} /><circle cx={x} cy="76" r={k === 1 ? 15 : 4} fill={LINE} />
            <Wheel x={x} y={76} r={46} turn={-s * 1.2} color={LINE} w={0} spokes={3} />
            <Line d={`M${x + 52} 76V${128 + s}`} color={INK} /><Force at={[x + 52, 120 + s]} dir={-90} len={28}>F</Force><Note x={x - 66} y={30} color={INK} size={15}>{name}</Note>
          </g>
        );
      })}
    </Stage>
  ),
  "stopping-the-grindstone": (p) => (
    <Stage {...p} label="A grindstone of 8 kg and radius 25 cm turns with 40 rad/s. A knife is pressed on its rim with 20 N." seconds={4} height={190} answer="Friction 8 N brakes with 8 rad/s²: 40/8 = 5 s">
      {(t, done) => {
        const s = done ? clamp(t / 3.6) : 0;
        return (
          <>
            <circle cx="160" cy="100" r="74" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Wheel x={160} y={100} r={66} turn={-700 * (2 * s - s * s)} color={SOFT} spokes={3} /><Dot x={160} y={100} r={4} color={LINE} />
            <path d="M236 92L330 84V116L236 104Z" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Force at={[374, 100]} dir={180} len={38} dx={36} dy={-14}>20 N</Force>
            {!done && <Force at={[160, 14]} dir={180} len={34} color={INK} size={13} dx={-2}>40 rad/s</Force>}<Force at={[236, 100]} dir={-90} len={done && s < 1 ? 40 : 0} color={GOOD}>8 N</Force><Note x={300} y={150} size={13}>μ = 0.4</Note>
          </>
        );
      }}
    </Stage>
  ),
  "arms-in": (p) => (
    <Stage {...p} label="A skater turns with stretched arms at 2 rad/s and then pulls the arms in" seconds={5} live height={206} answer="4·2 = 1.6·ω, so ω = 5 rad/s">
      {(t, done) => {
        const s = done ? soft(part(t, 1.6, 2.4)) : 0;
        const a = done && t > 2 ? 2 * 2 + (t - 2) * 5 : t * 2;
        const c = Math.cos(a);
        const reach = mix(58, 14, s);
        return (
          <>
            <ellipse cx="200" cy="186" rx="80" ry="11" stroke={SOFT} strokeWidth="2" /><circle cx="200" cy="34" r="13" fill={INK} /><Line d="M200 47V112M200 112L190 184M200 112L210 184" color={INK} w={4} />
            <Line d={`M${200 - reach * c} ${mix(64, 78, s)}L200 62L${200 + reach * c} ${mix(64, 78, s)}`} color={HOT} w={4} /><Dot x={200 + reach * c} y={mix(64, 78, s)} r={4.5} color={HOT} />
            <Note x={300} y={70} at="start">{done && s > 0.5 ? "1.6 kg m²" : "4 kg m²"}</Note><Note x={300} y={92} at="start" color={done && s > 0.5 ? GOOD : INK}>{done && s > 0.5 ? "5 rad/s" : "2 rad/s"}</Note>
          </>
        );
      }}
    </Stage>
  ),
  "turning-about-the-hole": (p) => (
    <Stage {...p} label="A disc of radius R with a round hole of radius R/2 that touches the centre and the rim. The axis goes through the centre of the hole." seconds={5} live height={196} answer="3/4 − 1/32 = 23/32 of MR²">
      {(t) => (
        <g transform={`rotate(${-t * 40} 200 98)`}>
          <circle cx="164" cy="98" r="72" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" /><circle cx="200" cy="98" r="36" stroke={LINE} strokeWidth="2.4" fill="var(--stage)" />
          <Dot x={164} y={98} r={3} color={LINE} /><Dot x={200} y={98} r={5} color={HOT} /><Line d="M164 98H92" color={SOFT} dash />
          <g transform={`rotate(${t * 40} 128 98)`}><Note x={128} y={92} size={13}>R</Note></g>
        </g>
      )}
    </Stage>
  ),
  "what-does-the-pulley-weigh": (p) => (
    <Stage {...p} label="Blocks of 5 kg and 3 kg on a string over a pulley that is a disc" seconds={2.4} height={206} answer="a = 2 m/s²: 20 = 2(8 + M/2), so M = 4 kg">
      {(t, done) => {
        const s = done ? Math.min(44, 14 * t * t) : 0;
        return (
          <>
            <Wall x={200} y={14} w={90} /><Pulley x={200} y={56} r={34} turn={s * 1.7} hang={[200, 14]} color={done ? GOOD : LINE} /><Note x={262} y={52} at="start" color={done ? GOOD : HOT}>{done ? "4 kg" : "M = ?"}</Note>
            <Line d={`M166 56V${142 - s}M234 56V${106 + s}`} color={INK} /><Block x={166} y={157 - s} w={40} h={30}>3 kg</Block><Block x={234} y={124 + s} w={46} h={36}>5 kg</Block>
            {!done && <Note x={270} y={130} at="start" size={13}>1 m in 1 s</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "how-high-can-he-climb": (p) => (
    <Stage {...p} label="A ladder of 5 m at a smooth wall, its foot 3 m away. A man of 60 kg climbs it." seconds={3.6} height={206} answer="Friction ≤ 300 N = push of the wall: 2.5 m up the ladder">
      {(t, done) => {
        const s = done ? 0.5 * clamp(t / 2.8) : 0.2;
        const slip = done ? Math.max(0, t - 2.9) ** 2 * 40 : 0;
        const [foot, top] = [[264 + slip, 188], [160, 188 - Math.sqrt(173.3 ** 2 - (104 + slip) ** 2)]];
        const [x, y] = [mix(foot[0], top[0], s), mix(foot[1], top[1], s)];
        return (
          <>
            <Floor y={190} from={160} /><Wall x={158} y={100} w={176} side="left" /><Line d={through([foot, top])} color={LINE} w={4} />
            <Person x={x + 3} y={y - 1} h={42} arms={[[-0.28, -0.08], [-0.2, 0.1]]} />
            <Size from={[162, 176]} to={[256, 176]} gap={11}>3 m</Size><Note x={300} y={184} at="start" size={13}>μ = 0.375</Note><Note x={286} y={110} at="start" size={13}>5 m, 20 kg</Note>
            {done && <Note x={300} y={140} at="start" color={GOOD}>{(s * 5).toFixed(1)} m</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "the-bent-wire": (p) => (
    <Stage {...p} label="A wire bent at a right angle, with parts of 30 cm and 40 cm" seconds={2.4} height={186} answer="(80/7, 45/7) cm from the corner: 13.1 cm">
      {(t, done) => {
        const at = (x, y) => [130 + x * 4, 160 - y * 4];
        const s = soft(clamp(t / 1.8));
        const c = at(mix(20, 80 / 7, s), mix(0, 45 / 7, s));
        return (
          <>
            <Line d="M130 40V160H290" color={INK} w={4} /><Note x={118} y={104} at="end">30 cm</Note><Note x={210} y={182}>40 cm</Note>
            {done && <><Dot x={at(0, 15)[0]} y={at(0, 15)[1]} r={4} color={LINE} /><Dot x={at(20, 0)[0]} y={at(20, 0)[1]} r={4} color={LINE} /><Line d={through([at(0, 15), at(20, 0)])} color={SOFT} dash /><Line d={through([at(0, 0), c])} color={GOOD} /><Dot x={c[0]} y={c[1]} r={6} color={GOOD} />{s === 1 && <Note x={c[0] + 10} y={c[1] - 8} at="start" color={GOOD}>13.1 cm</Note>}</>}
          </>
        );
      }}
    </Stage>
  ),
  "the-great-race": (p) => (
    <Stage {...p} label="A ring, a disc, a solid ball and a sliding box at the top of the same slope" seconds={3.8} height={204} answer="Box, ball, disc, ring: less turning, more speed">
      {(t, done) => {
        return [["ring", 1 / 2, 20], ["disc", 2 / 3, 64], ["ball", 5 / 7, 108], ["box", 1, 152]].map(([name, k, y]) => {
          const s = done ? Math.min(1, k * (t / 2.5) ** 2) : 0;
          const [x, z] = [66 + s * 268, y + s * 24];
          return (
            <g key={name}>
              <Line d={`M56 ${y + 11}L346 ${y + 37}`} /><Note x={48} y={y + 8} at="end" size={13}>{name}</Note>
              {name === "box" ? <rect x={x - 9} y={z - 9} width="18" height="18" rx="3" transform={`rotate(5 ${x} ${z})`} stroke={HOT} strokeWidth="2" fill="var(--bg-tertiary)" /> : <Wheel x={x} y={z} r={10} turn={s * 1500} color={HOT} w={name === "ring" ? 4 : 2} spokes={name === "ring" ? 0 : 1} fill={name === "ring" ? undefined : "var(--bg-tertiary)"} />}
              {done && s >= 1 && <Note x={362} y={y + 40} color={GOOD}>{["box", "ball", "disc", "ring"].indexOf(name) + 1}</Note>}
            </g>
          );
        });
      }}
    </Stage>
  ),
  "higher-on-the-rough-slope": (p) => (
    <Stage {...p} label="A ball rolls at 4 m/s towards a rough slope and towards a smooth one" seconds={3.4} height={180} answer="112 cm against 80 cm: 32 cm higher">
      {(t, done) => [[20, "rough", 1.12], [210, "smooth", 0.8]].map(([x0, name, h]) => {
        const s = done ? soft(clamp((t - 0.7) / 2.2)) : 0;
        const roll = done ? Math.min(1, t / 0.7) : 0;
        const at = onSlope(x0 + 70, 154, 45);
        const [x, y] = s > 0 ? at((s * h * 92) / Math.sin(rad(45)), 10) : [x0 + 14 + roll * 52, 144];
        return (
          <g key={name}>
            <Line d={`M${x0} 154h70l98 -98`} w={2.4} />{name === "rough" && <Line d={range(9).map((i) => `M${x0 + 80 + i * 10} ${146 - i * 10}l3 5`).join("")} color={INK} w={1.6} />}
            <Wheel x={x} y={y} r={10} turn={roll * 300 + (name === "rough" ? s * 900 : t * 300)} color={HOT} fill="var(--bg-tertiary)" /><Note x={x0 + 60} y={174} size={13}>{name}</Note>
            {done && s === 1 && <Note x={x - 14} y={y - 8} at="end" color={GOOD}>{name === "rough" ? 112 : 80} cm</Note>}
          </g>
        );
      })}
    </Stage>
  ),
  "a-thread-from-below-the-core": (p) => (
    <Stage {...p} label="A spool on a rough floor. The thread leaves the core at the bottom and is pulled to the right at an angle θ." seconds={5} height={190} answer="It turns about the floor point: right as long as cos θ > 3/5">
      {(t, done) => {
        const theta = done ? (t < 2.4 ? 25 : 75) : 30;
        const s = done ? (t < 2.4 ? 9 * Math.min(2, t) ** 2 : 36 - 9 * Math.min(2, t - 2.6 > 0 ? t - 2.6 : 0) ** 2) : 0;
        const [x, y, R, r] = [150 + s, 98, 70, 42];
        const [px, py] = [x + r * Math.sin(rad(theta)), y + r * Math.cos(rad(theta))];
        return (
          <>
            <Floor y={168} /><Wheel x={x} y={y} r={R} turn={deg(s / R)} color={LINE} fill="var(--bg-tertiary)" /><circle cx={x} cy={y} r={r} stroke={INK} strokeWidth="2" /><Dot x={x} y={168} r={4} color={done ? GOOD : LINE} />
            <Line d={`M${px} ${py}H${px + 90}`} color={SOFT} dash /><Force at={[px, py]} dir={theta} len={88} />{!done && <><Angle at={[px, py]} from={0} to={theta} r={42}>θ</Angle><Note x={x} y={y + 5} size={13}>3 and 5 cm</Note></>}
            {done && <Note x={344} y={40} color={GOOD}>{theta}°: {theta < 53 ? "right" : "left"}</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "the-walk-to-the-middle": (p) => (
    <Stage {...p} label="A child of 30 kg jumps onto the rim of a merry-go-round of 120 kg and walks to its centre" seconds={5} height={206} answer="L = 240: energy 80 J on the rim, 120 J in the middle">
      {(t, done) => {
        const on = done && t > 0.8;
        const s = done ? part(t, 1.4, 4.4) : 0;
        const r = 80 * (1 - s);
        const a = on ? -(t - 0.8) * (0.9 + 0.5 * s) : 0;
        const [x, y] = done && t < 0.8 ? [280, 186 - 82 * (t / 0.8)] : on ? [200 + r * Math.cos(a), 104 + r * Math.sin(a)] : [280, 186];
        return (
          <>
            <circle cx="200" cy="104" r="86" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Wheel x={200} y={104} r={82} turn={deg(a)} color={SOFT} spokes={3} />
            <Ball x={x} y={y} r={10} size={11}>30</Ball>{!done && <Force at={[280, 174]} dir={90} len={42}>4 m/s</Force>}<Note x={60} y={30} size={13}>120 kg, 2 m</Note>
          </>
        );
      }}
    </Stage>
  ),
  "coins-on-a-falling-board": (p) => (
    <Stage {...p} label="A board of 90 cm hinged at one end, with nine coins at 10, 20, 30 and so on up to 90 cm" seconds={2.6} height={190} answer="Faster than g beyond 2L/3 = 60 cm: 3 coins come off">
      {(t, done) => {
        const drop = done ? Math.min(1, t / 2.2) ** 2 * 0.42 : 0; // For small angles: the end falls by 1.5·gt²/2
        const at = (cm, lift = 0) => [60 + cm * 3.2 * Math.cos(drop) + lift * Math.sin(drop), 60 + cm * 3.2 * Math.sin(drop) - lift * Math.cos(drop)];
        const free = (90 * 3.2 * Math.sin(drop)) / 1.5;
        return (
          <>
            <Wall x={52} y={60} w={70} side="left" /><Dot x={60} y={60} r={5} /><Line d={through([at(0), at(90)])} color={INK} w={6} />
            {range(9).map((i) => { const cm = (i + 1) * 10; const [x, y] = at(cm, 6); const off = done && cm > 60; return <ellipse key={i} cx={off ? 60 + cm * 3.2 : x} cy={off ? Math.min(y, 54 + free) : y} rx="8" ry="3.4" fill={off ? GOOD : HOT} />; })}
            {!done && <><Note x={92} y={86} size={13}>10 cm</Note><Note x={348} y={86} size={13}>90 cm</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "clay-on-a-hanging-rod": (p) => (
    <Stage {...p} label="A rod of 3 kg and 1 m hangs from a hinge. Clay of 1 kg flies into its lower end." seconds={3} height={206} answer="25 J = ω², so ω = 5; 1·v = 2·5: v = 10 m/s">
      {(t, done) => {
        const a = done ? rad(90) * Math.sin(Math.min(1, Math.max(0, t - 0.7) / 1.8) * (Math.PI / 2)) : 0;
        const end = [150 + 150 * Math.sin(a), 24 + 150 * Math.cos(a)];
        const clay = done && t > 0.7 ? end : [44 + (done ? 98 * (t / 0.7) : 0), 174];
        return (
          <>
            <Wall x={150} y={24} w={60} />{done && <Line d={`M150 24H312`} color={SOFT} dash />}<Rod from={[150, 24]} to={end} /><Dot x={150} y={24} r={4} /><Ball x={clay[0]} y={clay[1]} r={9} />
            {!done && <><Force at={[56, 174]} dir={0} len={40}>v?</Force><Note x={166} y={96} at="start" size={13}>3 kg, 1 m</Note><Note x={44} y={156} size={13}>1 kg</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "pulled-at-the-top": (p) => (
    <Stage {...p} label="A cylinder of 6 kg on a rough floor. A thread is pulled off its top with 9 N." seconds={3} height={170} answer="a = 2 m/s²: 12 N are needed, so friction helps with 3 N">
      {(t, done) => {
        const s = done ? 14 * t * t : 0;
        const x = 130 + s;
        return (
          <>
            <Floor y={146} /><Wheel x={x} y={96} r={50} turn={deg(s / 50)} color={LINE} fill="var(--bg-tertiary)" /><Line d={`M${x} 46H${x + 40}`} color={INK} /><Force at={[x + 6, 46]} dir={0} len={56}>9 N</Force><Note x={x} y={122} size={13}>6 kg</Note>
            {done && <Force at={[x, 146]} dir={0} len={36} color={GOOD} dy={-14} dx={-4}>3 N</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "the-slow-part-of-a-wheel": (p) => (
    <Stage {...p} label="A wheel that rolls without slipping" seconds={4} live height={186} answer="Slower than the axle within 60° of the floor: 1/3">
      {(t, done) => {
        const [x, r] = [90 + t * 50, 66];
        const a = (t * 50) / r;
        return (
          <>
            <Floor y={158} /><Wheel x={x} y={92} r={r} turn={deg(a)} color={LINE} spokes={3} />
            {done && <Line d={through(trace((b) => [x + r * Math.sin(b), 92 + r * Math.cos(b)], rad(-60), rad(60), 30))} color={GOOD} w={5} />}
            <Force at={[x, 92]} dir={0} len={40} color={INK} size={13}>v</Force>
            {[0, 90, 180, 270].map((k) => { const b = rad(k) + a; const [px, py] = [x + r * Math.sin(b), 92 - r * Math.cos(b)]; return <Arrow key={k} from={[px, py]} to={[px + 40 * (1 + Math.cos(b)), py + 40 * Math.sin(b)]} />; })}
          </>
        );
      }}
    </Stage>
  ),
  "at-the-side-of-the-loop": (p) => (
    <Stage {...p} label="A ball rolls from the height 2.7R down a track into a loop of radius R" seconds={3.4} height={206} answer="0.7v² = g·1.7R, so N = 0.7·10·17/7 = 17 N">
      {(t, done) => {
        const R = 62;
        const [cx, cy] = [270, 186 - R];
        const way = [...trace((s) => [60 + 160 * s, 186 - 2.7 * R * (1 - soft(s))], 0, 1, 40), [cx, 186], ...trace((a) => [cx + R * Math.sin(a), cy + R * Math.cos(a)], 0, rad(90), 20)];
        const s = done ? clamp(t / 2.8) ** 1.4 : 0;
        const [x, y] = way[Math.floor(s * (way.length - 1))];
        return (
          <>
            <Line d={through(way.slice(0, 42))} w={2.6} /><circle cx={cx} cy={cy} r={R} stroke={LINE} strokeWidth="2.6" /><Line d="M20 186H380" color={SOFT} />
            <Size from={[44, 186]} to={[44, 186 - 2.7 * R]} gap={-9}>2.7R</Size><Line d={`M${cx} ${cy}H${cx + R}`} color={SOFT} dash /><Note x={cx + 24} y={cy - 7} size={13}>R</Note>
            <Ball x={x - (s === 1 ? 7 : 0)} y={y - (s < 1 ? 7 : 0)} r={7} />{done && s === 1 && <Force at={[cx + R - 14, cy]} dir={180} len={46} color={GOOD} dy={16} dx={20}>17 N</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "reading-a-torque-graph": (p) => (
    <Plot {...p} label="Torque against time: rises in a straight line from 0 to 6 N m in the first 4 s, stays at 6 N m until 8 s, and falls in a straight line to 0 at 10 s" x={[0, 10]} y={[0, 6]} names={["t (s)", "torque (N m)"]} xt={[4, 8, 10]} yt={[6]} box={[40, 26, 250, 150]} curves={[[TORQUE]]} drop={[[4, 6], [8, 6]]} height={176} run={(x) => onLines(TORQUE, x)} sweep seconds={5} answer="Area 12 + 24 + 6 = 42 = 2ω, so ω = 21 rad/s">
      {(at, now, done) => { const turn = done ? range(40).reduce((sum, i) => sum + areaTo(TORQUE, ((i + 0.5) * now) / 40) * (now / 40), 0) * 2 : 0; return <><Wheel x={336} y={88} r={38} turn={turn} color={INK} spokes={3} /><Note x={336} y={150} size={13}>2 kg m²</Note></>; }}
    </Plot>
  ),
  "the-yo-yo-that-stays-in-place": (p) => (
    <Stage {...p} label="A hand pulls up the thread of a yo-yo. The disc turns, but it stays at the same height." seconds={2.4} height={206} answer="T = mg, rim: Tr/(mr²/2) · r = 2g = 20 m/s²">
      {(t, done) => {
        const s = done ? Math.min(78, 18 * t * t) : 0;
        return (
          <>
            <Line d="M90 146H310" color={SOFT} dash /><Line d={`M164 146V${104 - s}`} color={INK} /><Wheel x={200} y={146} r={36} turn={deg(s / 36)} color={HOT} fill="var(--bg-tertiary)" />
            <path d={`M154 ${104 - s}q0 -12 10 -12t10 12v8h-20z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Force at={[140, 118 - s * 0.5]} dir={90} len={34} color={done ? GOOD : HOT}>a</Force><Note x={250} y={152} at="start" size={13}>stays here</Note>
          </>
        );
      }}
    </Stage>
  ),
  "a-shell-bursts-at-the-top": (p) => (
    <Stage {...p} label="A shell would land 80 m away. At the highest point it bursts into two equal parts; one falls straight down." seconds={3.6} height={186} answer="The centre still lands at 80 m: 2·80 − 40 = 120 m">
      {(t, done) => {
        const at = (x, y) => [40 + x * 2.6, 160 - y * 2.6];
        const f = (x) => at(x, (x * (80 - x)) / 32);
        const s = done ? Math.min(1, t / 1.5) : 0;
        const d = done ? clamp((t - 1.6) / 1.6) : 0;
        const [x, y] = f(40 * s);
        const h = 50 * (1 - d * d);
        return (
          <>
            <Floor y={164} /><Line d={through(trace(f, 0, 80))} color={SOFT} dash /><Note x={at(80, 0)[0]} y={182} size={13} clear>80 m</Note>
            {d === 0 ? <Ball x={x} y={y} r={7} /> : <><Ball x={at(40, 0)[0]} y={at(0, h)[1]} r={5} color={INK} /><Ball x={at(40 + 80 * d, 0)[0]} y={at(0, h)[1]} r={5} /><Line d={through(trace((v) => at(40 + 80 * v, 50 * (1 - v * v)), 0, d))} color={GOOD} dash /><Dot x={at(40 + 40 * d, 0)[0]} y={at(0, h)[1]} r={3} color={LINE} /></>}
            {d === 1 && <Note x={at(120, 0)[0]} y={182} color={GOOD} clear>120 m</Note>}{!done && <Note x={at(40, 0)[0]} y={at(0, 50)[1] - 8} size={13}>bursts here</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "a-second-disc-on-top": (p) => (
    <Stage {...p} label="A disc turns at 30 rad/s. An equal disc at rest is laid on it." seconds={4} height={170} answer="Half the speed, half the energy: 90 − 45 = 45 J">
      {(t, done) => {
        const y = done ? mix(34, 92, soft(clamp(t / 1))) : 34;
        const [a, b] = done ? [t < 1 ? t * 6 : 6 + (t - 1) * 3, t < 1 ? 0 : (t - 1) * 3] : [0, 0];
        const Disc = (cy, turn, color) => <g><path d={`M110 ${cy}v14a90 20 0 0 0 180 0v-14`} stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" /><ellipse cx="200" cy={cy} rx="90" ry="20" stroke={color} strokeWidth="2" fill="var(--bg-tertiary)" /><Line d={`M200 ${cy}L${200 + 90 * Math.cos(turn)} ${cy + 20 * Math.sin(turn)}`} color={color} /></g>;
        return <><Line d="M200 126V160" w={4} />{Disc(106, a, LINE)}{Disc(y, b, HOT)}<Note x={310} y={114} at="start" size={13}>{done && t > 1 ? "15 rad/s" : "30 rad/s"}</Note>{!done && <Note x={310} y={42} at="start" size={13}>at rest</Note>}</>;
      }}
    </Stage>
  ),
  "push-high-or-push-low": (p) => (
    <Stage {...p} label="A box 40 cm wide and 100 cm high on a floor with friction 0.5" seconds={4} height={196} answer="mg/2 · h = mg · 20 cm, so h = 40 cm">
      {(t, done) => {
        const high = done ? mix(20, 60, clamp(t / 3.4)) : 70;
        const tip = done ? Math.max(0, high - 40) * 0.5 : 0;
        const x = 180 + (done ? Math.min(t, 1.7) * 14 : 0);
        return (
          <>
            <Floor y={176} /><g transform={`rotate(${tip} ${x + 32} 176)`}><rect x={x - 32} y="16" width="64" height="160" rx="3" stroke={HOT} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Dot x={x} y={96} r={4} /></g>
            <Force at={[x - 88, 176 - high * 1.6]} dir={0} len={54 + tip * 0.6} color={INK}>{""}</Force>{done ? <Size from={[x - 60, 176]} to={[x - 60, 112]} gap={-9} color={GOOD}>40 cm</Size> : <Size from={[x - 60, 176]} to={[x - 60, 64]} gap={-9}>h?</Size>}
            {!done && <><Size from={[232, 176]} to={[232, 16]} gap={9}>100 cm</Size><Note x={180} y={12} size={13}>40 cm</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "rolling-needs-a-grip": (p) => (
    <Stage {...p} label="A solid ball rolls down a slope of 37°" seconds={2.8} height={176} answer="μ ≥ (2/7)·tan 37° = 0.214">
      {(t, done) => {
        const at = onSlope(330, 160, 37, true);
        const s = done ? Math.max(40, 190 - 20 * t * t) : 150;
        const [x, y] = at(s, 20);
        return (
          <>
            <Slope x={330} y={160} w={190} angle={37} flip>37°</Slope><Wheel x={x} y={y} r={20} turn={deg((190 - s) / 20)} color={HOT} fill="var(--bg-tertiary)" />
            <Force at={[x, y]} dir={-90} len={42} color={INK} size={13}>mg</Force><Force at={at(s, 0)} dir={143} len={34} color={done ? GOOD : HOT} size={13} dy={-8}>friction</Force>
          </>
        );
      }}
    </Stage>
  ),
  "hit-it-a-little-higher": (p) => (
    <Stage {...p} label="A billiard ball with a radius of 3 cm is hit by a level push above its centre" seconds={3} height={180} answer="h = 2r/5 = 1.2 cm above the centre">
      {(t, done) => {
        const s = done ? Math.max(0, t - 0.7) * 60 : 0;
        const y = done ? 78 - 24 : 78 - 40;
        const cue = done ? (t < 0.7 ? -30 + 30 * (t / 0.7) : -10) : -26;
        return (
          <>
            <Floor y={138} /><Wheel x={150 + s} y={78} r={60} turn={deg(s / 60)} color={HOT} fill="var(--bg-tertiary)" /><Line d={`M60 78H330`} color={SOFT} dash />
            <Line d={`M20 ${y}H${150 - Math.sqrt(3600 - (78 - y) ** 2) + cue}`} color={INK} w={5} />
            {done ? <Size from={[330, 78]} to={[330, 54]} gap={9} color={GOOD}>1.2 cm</Size> : <><Size from={[230, 78]} to={[230, 38]} gap={9}>h?</Size><Note x={150} y={122} size={13}>r = 3 cm</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "two-balls-on-a-slope": (p) => (
    <Stage {...p} label="A solid and a hollow ball at the top of the same slope" seconds={3} height={170} answer="Both true: 5/7 against 3/5 of the energy goes forward">
      {(t, done) => [["solid", 5 / 7, 24], ["hollow", 3 / 5, 92]].map(([name, k, y]) => {
        const s = done ? Math.min(1, k * (t / 2.2) ** 2) : 0;
        const [x, z] = [80 + s * 250, y + s * 40];
        return <g key={name}><Line d={`M66 ${y + 15}L352 ${y + 60}`} /><Note x={56} y={y + 10} at="end" size={13}>{name}</Note>{name === "solid" ? <Wheel x={x} y={z} r={14} turn={s * 1100} color={HOT} fill="var(--bg-tertiary)" spokes={1} /> : <><Wheel x={x} y={z} r={14} turn={s * 1100} color={HOT} w={3} spokes={0} /><circle cx={x + 8 * Math.cos(s * 19)} cy={z + 8 * Math.sin(s * 19)} r="2" fill={HOT} /></>}</g>;
      })}
    </Stage>
  ),
  "two-discs-one-thread": (p) => (
    <Stage {...p} label="A thread is wound around a fixed disc and around a second, equal disc that falls" seconds={2.8} height={212} answer="A: equal spin; the lower disc falls with 4g/5">
      {(t, done) => {
        const s = done ? Math.min(84, 14 * t * t) : 0;
        return (
          <>
            <Wall x={170} y={12} w={60} /><Pulley x={170} y={46} r={30} turn={deg(s / 60)} hang={[170, 12]} /><Line d={`M200 46V${102 + s}`} color={INK} /><Wheel x={230} y={102 + s} r={30} turn={-deg(s / 60)} color={HOT} fill="var(--bg-tertiary)" />
            {done ? <Force at={[276, 90 + s * 0.6]} dir={-90} len={40} color={GOOD}>4g/5</Force> : <Note x={276} y={106} at="start" size={13}>let go</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "a-hit-beside-the-middle": (p) => (
    <Stage {...p} label="A rod on a smooth table gets a short hit at the distance L/6 from its middle, seen from above" seconds={4.4} height={200} answer="A, B, C: ωL/2 = v at the far end">
      {(t, done) => {
        // v = J/m and ω = 2J/(mL): the middle moves πL in one turn
        const a = done ? Math.max(0, t - 0.5) * 1.05 : 0;
        const L = 120;
        const [x, y] = [90 + (a * L) / 2, 98];
        const tip = (k) => [x - Math.sin(a) * L * k * -1, y - Math.cos(a) * L * k];
        return (
          <>
            {done && <Line d={through(trace((b) => [90 + (b * L) / 2 - Math.sin(b) * L * 0.5, 98 + Math.cos(b) * L * 0.5], 0, a, 40))} color={GOOD} dash w={1.5} />}
            <Rod from={tip(0.5)} to={tip(-0.5)} /><Dot x={x} y={y} r={4} color={HOT} />
            {(!done || t < 0.5) && <Force at={[36, 98 - 20]} dir={0} len={done ? 30 + 24 * (t / 0.5) : 46} dx={-20} dy={-14}>J</Force>}
            {!done && <><Size from={[112, 98]} to={[112, 78]} gap={9}>L/6</Size><Size from={[156, 158]} to={[156, 38]} gap={9}>L</Size></>}
          </>
        );
      }}
    </Stage>
  ),
  "the-ball-that-comes-back": (p) => (
    <Stage {...p} label="A solid ball is thrown along the floor at 4 m/s with backspin: its rim moves with 17 m/s relative to its centre" seconds={4.8} height={136} answer="Slides 3 s to v = −2 m/s, then 1.5 s back at 2 m/s: 4.5 s">
      {(t, done) => {
        const now = done ? Math.min(4.5, t) : 0;
        const x = now < 3 ? 4 * now - now * now : 3 - 2 * (now - 3);
        const turn = now < 3 ? -(17 * now - 2.5 * now * now) : -(28.5 + 2 * (now - 3));
        const px = 70 + x * 60;
        return (
          <>
            <Floor y={112} /><Wheel x={px} y={88} r={24} turn={turn * 26} color={HOT} fill="var(--bg-tertiary)" />
            <path d={`M${px + 20} 58A34 34 0 0 0 ${px - 20} 58`} stroke={INK} strokeWidth="2" /><path d={`M${px - 24} 66l-1 -12l10 6z`} fill={INK} />
            {!done && <><Force at={[px + 30, 88]} dir={0} len={42}>4 m/s</Force><Note x={px} y={40} size={13} color={INK}>17 m/s</Note></>}{done && <><Line d="M70 112v10" color={GOOD} /><Note x={360} y={40} at="end" color={GOOD}>{now.toFixed(1)} s</Note></>}<Note x={300} y={96} size={13} at="start">μ = 0.2</Note>
          </>
        );
      }}
    </Stage>
  ),
  "the-crate-meets-an-edge": (p) => (
    <Stage {...p} label="A crate, 0.6 m wide and 0.8 m high, slides over a smooth floor against a small fixed step" seconds={3.4} height={186} answer="Centre must rise from 0.4 to 0.5 m: v = 2.04 m/s">
      {(t, done) => {
        const x = done ? Math.min(120, 30 + t * 112) : 30;
        const a = done && t > 0.8 ? 37 * soft(clamp((t - 0.8) / 2)) + Math.max(0, t - 2.8) ** 2 * 90 : 0;
        return (
          <>
            <Floor y={160} /><path d="M222 160V146H238V160Z" fill={LINE} /><g transform={`rotate(${a} ${x + 102} 160)`}><rect x={x + 12} y="40" width="90" height="120" rx="3" stroke={HOT} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Dot x={x + 57} y={100} r={4} /><Line d={`M${x + 57} 100L${x + 102} 160`} color={done ? GOOD : SOFT} dash /></g>
            {!done && <><Force at={[136, 100]} dir={0} len={46}>v?</Force><Note x={87} y={34} size={13}>0.6 m</Note><Note x={36} y={104} at="end" size={13}>0.8 m</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "a-pencil-on-ice": (p) => (
    <Stage {...p} label="A thin rod stands upright on smooth ice and falls over" seconds={3} height={190} answer="A and B: no force sideways on the ice">
      {(t, done) => {
        const a = done ? Math.min(rad(90), pencil(t * 1.25)[0]) : 0.05;
        const y = 164 - 70 * Math.cos(a);
        return (
          <>
            <Line d="M30 166H370" /><Line d="M60 172H340" color={SOFT} /><Line d="M200 20V164" color={SOFT} dash /><Rod from={[200 - 70 * Math.sin(a), 164]} to={[200 + 70 * Math.sin(a), 164 - 140 * Math.cos(a)]} color={HOT} /><Dot x={200} y={y} r={5} color={done ? GOOD : INK} />
            {!done && <Size from={[232, 164]} to={[232, 24]} gap={9}>L</Size>}<Note x={60} y={156} size={13}>ice</Note>
          </>
        );
      }}
    </Stage>
  ),
  "a-cylinder-on-a-moving-plank": (p) => (
    <Stage {...p} label="A cylinder of 3 kg on a plank of 2 kg that is pulled with 9 N. It lies 1 m from the rear end." seconds={3} height={140} answer="Plank 3 m/s², cylinder 1 m/s²: 1 m apart after 1 s">
      {(t, done) => {
        const now = done ? Math.min(1, t / 2.6) : 0;
        const [plank, cyl] = [1.5 * now * now, 0.5 * now * now];
        const at = (m) => 24 + m * 84;
        return (
          <>
            <Floor y={118} /><rect x={at(plank)} y="100" width="210" height="16" rx="2" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Wheel x={at(1 + cyl)} y={76} r={24} turn={-deg((2 * (plank - cyl) * 84) / 48)} color={HOT} fill="var(--bg-tertiary)" />
            <Force at={[at(plank) + 212, 108]} dir={0} len={36} dy={-14} dx={-36}>9 N</Force>{!done && <><Size from={[42, 90]} to={[at(1), 90]} gap={11}>1 m</Size><Note x={at(1)} y={42} size={13}>3 kg</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "the-falling-bar": (p) => (
    <Stage {...p} label="A rod that can turn about one end is let go from the level position" seconds={3} height={204} answer="B: ω² = 3g/L; the hinge carries mg/4 first, 5mg/2 below">
      {(t, done) => {
        const a = done ? Math.min(rad(90), barDown(t)[0]) : 0;
        const end = [140 + 160 * Math.cos(a), 26 + 160 * Math.sin(a)];
        return (
          <>
            <Wall x={140} y={18} w={50} />{done && <Line d={through(trace((b) => [140 + 160 * Math.cos(b), 26 + 160 * Math.sin(b)], 0, a))} color={GOOD} dash />}<Rod from={[140, 26]} to={end} /><Dot x={140} y={26} r={5} />
            <Force at={[(140 + end[0]) / 2, (26 + end[1]) / 2]} dir={-90} len={a > 1.4 ? 24 : 40} color={INK} size={13}>{done ? "" : "mg"}</Force>{!done && <Note x={290} y={50}>L</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "a-carpet-that-rolls-out": (p) => (
    <Stage {...p} label="A carpet rolled up to a cylinder with a radius of 28 cm rolls out on the floor" seconds={4} height={170} answer="¾·(M/4)·v² = Mg·R·(7/8): v = 3.58 m/s">
      {(t, done) => {
        // The rest of the roll has the share (r/R)² of the mass, so the length on the floor grows with 1 − (r/R)²
        const s = done ? clamp(t / 3.6) ** 2.2 : 0;
        const r = 62 * Math.sqrt(1 - 0.75 * s);
        const x = 96 + s * 230;
        return (
          <>
            <Line d="M20 152H384" color={SOFT} /><Line d={`M96 149H${x}`} color={HOT} w={5} /><Line d={through(trace((a) => { const q = r * (1 - a / 28); return [x + q * Math.sin(a + (x - 96) / 30), 150 - r - q * Math.cos(a + (x - 96) / 30) * -1]; }, 0, 24, 160))} color={HOT} w={2} />
            {!done && <Note x={176} y={92} at="start">R = 28 cm</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "when-the-rod-leaves-the-wall": (p) => (
    <Stage {...p} label="A rod of 1.5 m stands at a smooth wall on a smooth floor. Its foot slides away." seconds={3.4} height={200} answer="It leaves the wall at 2/3 of its length: 1 m">
      {(t, done) => {
        const end = Math.acos(2 / 3);
        const a = done ? Math.min(end, atWall(t)[0]) : 0.2;
        const [foot, top] = [[140 + 165 * Math.sin(a), 184], [140, 184 - 165 * Math.cos(a)]];
        return (
          <>
            <Floor y={186} from={136} /><Wall x={134} y={100} w={170} side="left" /><Rod from={foot} to={top} color={HOT} /><Note x={(foot[0] + top[0]) / 2 + 14} y={(foot[1] + top[1]) / 2 - 4} at="start" size={13}>1.5 m</Note>
            {done && a >= end && <Size from={[112, 184]} to={[112, top[1]]} gap={-9} color={GOOD}>1 m</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "a-ball-in-a-gutter": (p) => (
    <Stage {...p} label="A gutter with two walls at a right angle goes downhill. A ball in it touches both walls." seconds={3} height={190} answer="It turns about r/√2: 0.9v² = 14.4, so v = 4 m/s">
      {(t, done) => {
        const s = done ? Math.min(1, (t / 2.7) ** 2) : 0;
        const [x, y] = [206 + s * 130, 44 + s * 90];
        return (
          <>
            <Line d="M30 100L88 158L146 100" w={3} /><Ball x={88} y={114} r={31} /><Dot x={88} y={114} r={3} /><Line d="M66 136H110" color={done ? GOOD : SOFT} dash /><Note x={88} y={182} size={13}>from the front</Note>
            <Line d="M190 56L364 176" w={3} /><Line d="M190 38L364 158" color={SOFT} /><Ball x={x} y={y} r={13} /><Size from={[330, 176]} to={[330, 50]} gap={9}>1.44 m</Size>
          </>
        );
      }}
    </Stage>
  ),
};


