import { Arrow, Block, Dot, Floor, Line, Note, Spring } from "../kit";
import { Angle, Ball, Car, Force, Person, Pulley, Scale, Size, Slope, Wall, Water } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, clamp, follow, mix, onLines, onSlope, part, rad, range, soft, through, trace } from "../math";

const VALLEY = [[0, 12], [2, 4], [4, 4], [8, 12]];
/** The place in the valley: 2 kg, force 4 N on the left side, −2 N on the right side. */
const inValley = follow([1, 0], ([x, v], dt) => { const w = v + (x < 2 ? 2 : x > 4 ? -1 : 0) * dt; return [x + w * dt, w]; }, 8.2);
// A block of 1 kg slides at 6 m/s and meets a spring of 600 N/m on a block of 2 kg
const meeting = follow([-1.2, 6, 0.3, 0], ([a, u, b, v], dt) => { const f = b - a < 0.3 ? 600 * (0.3 - (b - a)) : 0; const [w, z] = [u - f * dt, v + (f / 2) * dt]; return [a + w * dt, w, b + z * dt, z]; }, 0.8, 0.0005);
// A ball on a thread, let go from the level position
const swing = follow([rad(89.9), 0], ([a, w], dt) => { const v = w - 10 * Math.sin(a) * dt * 0.35; return [a + v * dt * 0.35, v]; }, 6);
/** Two blocks and a wall at 0: 1 kg starts at 3 and rests, 3 kg comes from 6 with −1. Gives the places. */
const clicks = (() => {
  let [x, u, y, v, t] = [3, 0, 6, -1, 0];
  const list = [[0, x, y, 0]];
  for (let i = 1; i <= 5; i++) {
    const wall = u < 0 ? -x / u : Infinity;
    const pair = v < u ? (y - x) / (u - v) : Infinity;
    const dt = Math.min(wall, pair);
    [x, y, t] = [x + u * dt, y + v * dt, t + dt];
    if (dt === wall) u = -u;
    else [u, v] = [(u * (1 - 3) + 6 * v) / 4, (v * (3 - 1) + 2 * u) / 4];
    list.push([t, x, y, i]);
  }
  return [...list, [t + 4, x + u * 4, y + v * 4, 5]];
})();

export default {
  "the-road-with-a-dip": (p) => (
    <Stage {...p} label="Two smooth tracks between the same places. The second one has a dip in the middle." seconds={3.4} height={176} answer="Same speed at the end, but the dip is run through faster">
      {(t, done) => {
        const dip = (x) => (x > 100 && x < 300 ? 26 * (1 - Math.cos(((x - 100) / 200) * 2 * Math.PI)) / 2 * 1.4 : 0);
        const run = (s, deep) => { let x = 40; for (let i = 0; i < s * 60; i++) x += (deep ? Math.sqrt(1 + dip(x) / 16) * Math.cos(Math.atan((dip(x + 1) - dip(x)))) : 1) * 1.9; return Math.min(x, 356); };
        const [a, b] = done ? [run(t, false), run(t, true)] : [40, 40];
        return (
          <>
            <Line d="M24 56H376" /><Ball x={a} y={46} r={9} color={INK} />
            <Line d={through(trace((x) => [x, 116 + dip(x)], 24, 376, 120))} /><Ball x={b} y={106 + dip(b)} r={9} />
          </>
        );
      }}
    </Stage>
  ),
  "a-third-faster": (p) => (
    <Stage {...p} label="A car at 30 m/s against the wind: 27 kW" seconds={3} live height={136} answer="P grows with v³: 27·(4/3)³ = 64 kW">
      {(t, done) => (
        <>
          <Floor y={104} /><Car x={180} y={104} s={1.3} />
          {range(5).map((i) => { const x = 380 - ((t * (done ? 160 : 120) + i * 74) % 340); return <Line key={i} d={`M${x} ${40 + (i % 3) * 18}h-26`} color={SOFT} />; })}
          <Force at={[216, 86]} dir={0} len={done ? 64 : 48} color={INK}>{done ? "40 m/s" : "30 m/s"}</Force><Force at={[146, 86]} dir={180} len={done ? 71 : 40} color={HOT}>drag</Force>
          <Note x={180} y={34} color={done ? GOOD : INK} size={16}>{done ? "64 kW" : "27 kW"}</Note>
        </>
      )}
    </Stage>
  ),
  "same-momentum-different-energy": (p) => (
    <Stage {...p} label="A ball of 1 kg and a ball of 4 kg with the same momentum" seconds={2.6} height={146} answer="K = p²/2m: the light ball has 4 times as much">
      {(t, done) => (
        <>
          {[[52, 1, "1 kg", 13, 104], [112, 4, "4 kg", 21, 26]].map(([y, m, words, r, len]) => {
            const x = 70 + (done ? (74 * t) / m : 0);
            return <g key={m}><Line d={`M20 ${y + r}H380`} color={SOFT} /><Ball x={x} y={y} r={r} size={r > 15 ? 13 : 10}>{words}</Ball><Force at={[x + r + 2, y]} dir={0} len={done ? len : 44} color={INK}>{done ? "" : "p"}</Force></g>;
          })}
        </>
      )}
    </Stage>
  ),
  "full-power-from-the-start": (p) => (
    <Stage {...p} label="A car starts from rest with constant power. After 4 s it is 16 m away." seconds={4.6} height={118} answer="x grows with t^(3/2): 16·(9/4)^(3/2) = 54 m">
      {(t, done) => {
        const now = done ? Math.min(9, t * 2.1) : 4;
        const x = 2 * now ** 1.5;
        const at = (m) => 50 + m * 5.4;
        return (
          <>
            <Floor y={82} /><Car x={at(x)} y={82} />
            <Note x={at(x)} y={40} color={INK}>{now.toFixed(0)} s</Note>
            {[[0, "0"], [16, "16 m"], ...(done ? [[54, "54 m"]] : [])].map(([m, words]) => <g key={m}><Line d={`M${at(m)} 82v9`} color={m === 54 ? GOOD : LINE} /><Note x={at(m)} y={110} size={13} color={m === 54 ? GOOD : undefined}>{words}</Note></g>)}
          </>
        );
      }}
    </Stage>
  ),
  "once-round-the-rectangle": (p) => (
    <Plot {...p} label="A rectangle with the corners (0, 0), (2, 0), (2, 3) and (0, 3). The particle is led round it." x={[0, 3.4]} y={[0, 3.4]} box={[120, 20, 270, 172]} xt={[2]} yt={[3]} seconds={5} answer="0 + 12 − 6 + 0 = 6 J" curves={[[[[0, 0], [2, 0], [2, 3], [0, 3], [0, 0]], { color: LINE }]]}>
      {(at, now, done) => {
        const s = done ? clamp(now / 3.4) * 10 : 0;
        const spot = s < 2 ? [s, 0] : s < 5 ? [2, s - 2] : s < 7 ? [7 - s, 3] : [0, 10 - s];
        const [x, y] = at(spot);
        return (
          <>
            <Dot x={x} y={y} r={6} />{s < 9.99 && <Arrow from={[x, y]} to={[x + spot[1] * 12, y - spot[0] * 24]} />}
            {done && <><Note x={at([1, 0])[0]} y={at([1, 0])[1] - 6} size={13} color={GOOD}>0</Note><Note x={at([2, 1.5])[0] + 8} y={at([2, 1.5])[1]} at="start" size={13} color={GOOD}>+12 J</Note><Note x={at([1, 3])[0]} y={at([1, 3])[1] - 6} size={13} color={GOOD}>−6 J</Note><Note x={at([0, 1.5])[0] + 8} y={at([0, 1.5])[1]} at="start" size={13} color={GOOD}>0</Note></>}
            {!done && <Note x={at([1, 1.5])[0]} y={at([1, 1.5])[1] + 5} color={HOT}>F = (y, 2x)</Note>}
          </>
        );
      }}
    </Plot>
  ),
  "lowered-or-let-go": (p) => (
    <Stage {...p} label="A block on a spring: lowered slowly it rests 10 cm lower. Then it is let go from the first position." seconds={5} height={206} answer="Fastest after 10 cm: v = √(g·0.1 m) = 1 m/s">
      {(t, done) => {
        const y = done ? 66 + 46 * (1 - Math.cos(t * 3.77)) : 66;
        const v = Math.sin(t * 3.77);
        return (
          <>
            {[[110, 112], [290, y]].map(([x, low], i) => <g key={x}><Wall x={x} y={16} w={70} /><Spring from={[x, 16]} to={[x, low]} coils={7} /><Block x={x} y={low + 16} w={38} h={32}>m</Block><Note x={x} y={202} size={13}>{i ? "let go" : "lowered slowly"}</Note></g>)}
            <Line d="M60 66H340M60 112H340" color={SOFT} dash w={1.5} /><Size from={[200, 112]} to={[200, 66]} gap={9}>10 cm</Size>
            {done && Math.abs(v) > 0.05 && <Force at={[322, y + 16]} dir={v > 0 ? -90 : 90} len={Math.abs(v) * 40} color={GOOD} />}
          </>
        );
      }}
    </Stage>
  ),
  "a-growing-push": (p) => (
    <Plot {...p} label="The force F = 3x² against the place" x={[0, 2]} y={[0, 12]} names={["x (m)", "F (N)"]} xt={[1, 2]} yt={[3, 12]} box={[56, 26, 330, 160]} curves={[[(x) => 3 * x * x]]} run={(x) => 3 * x * x} sweep seconds={4} height={186} answer="Work = x³ = 8 J = v²/2, so v = 4 m/s">{() => null}</Plot>
  ),
  "the-pump-of-the-fire-brigade": (p) => (
    <Stage {...p} label="A pump lifts 600 kg of water a minute from a well 10 m deep and throws it out at 10 m/s" seconds={3} live height={206} answer="10 kg each second: 10·(100 + 50) = 1500 W">
      {(t) => (
        <>
          <Line d="M20 96H150M190 96H380" /><Line d="M150 96V196H190V96" /><Water x={151} y={170} w={38} h={25} t={t} />
          <Line d="M170 184V80H226" w={9} color={LINE} /><Line d="M170 184V80H226" w={5} color="var(--bg-tertiary)" />
          {range(10).map((i) => { const s = ((t * 0.9 + i / 10) % 1) * 160; return <Dot key={i} x={s < 104 ? 170 : 170 + s - 104} y={s < 104 ? 184 - s : 80} r={2.2} color={HOT} />; })}
          {range(14).map((i) => { const s = (t * 0.9 + i / 14) % 1; return <Dot key={`j${i}`} x={228 + s * 130} y={80 + s * s * 44 - s * 30} r={2.2} color={HOT} />; })}
          <rect x="196" y="66" width="26" height="28" rx="4" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />
          <Size from={[130, 170]} to={[130, 96]} gap={-9}>10 m</Size><Note x={300} y={50} color={HOT}>10 m/s</Note>
        </>
      )}
    </Stage>
  ),
  "the-chain-that-lets-itself-go": (p) => (
    <Stage {...p} label="A chain of 2 m lies on a table, a part of it hangs over the edge" seconds={3.2} height={200} answer="It starts at 0.4 m; energy less friction: v = 4 m/s">
      {(t, done) => {
        const h = done ? Math.min(2, 0.4 * Math.cosh(t * 0.9)) : 0.4;
        const n = 24;
        return (
          <>
            <Line d="M40 52H232V190" w={2.6} />
            {range(n).map((i) => { const s = (h - ((i + 0.5) * 2) / n) * 68; return s > 0 ? <ellipse key={i} cx={240} cy={52 + s} rx="2.6" ry="4" stroke={HOT} strokeWidth="2" /> : <ellipse key={i} cx={236 + s} cy={46} rx="4" ry="2.6" stroke={HOT} strokeWidth="2" />; })}
            <Note x={110} y={74} size={13}>μ = 0.25</Note><Note x={110} y={30} size={13}>2 m long</Note>
            {!done && <Size from={[262, 80]} to={[262, 52]} gap={-9}>how much?</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "there-and-just-back": (p) => (
    <Stage {...p} label="A block of 2 kg slides at 2 m/s over a rough floor into a light spring" seconds={4} height={130} answer="4 J = 8·2x: x = 0.25 m; then kx²/2 = 2 J: k = 64 N/m">
      {(t, done) => {
        const x = !done ? 100 : t < 0.8 ? 100 + 110 * (t / 0.8) : t < 1.7 ? 210 + 66 * Math.sin(((t - 0.8) / 0.9) * (Math.PI / 2)) : 276 - 66 * soft(part(t, 1.7, 3.6));
        return (
          <>
            <Floor y={104} /><Wall x={370} y={76} w={56} side="right" />
            <Spring from={[Math.max(232, x + 22), 84]} to={[370, 84]} coils={8} /><Line d={`M${Math.max(232, x + 22)} 70v28`} w={3} />
            <Block x={x} y={86}>2 kg</Block><Line d="M210 104v8" color={done && t > 3.6 ? GOOD : SOFT} />
            {!done && <Force at={[124, 60]} dir={0} len={44}>2 m/s</Force>}<Note x={60} y={34} size={13}>μ = 0.4</Note>
          </>
        );
      }}
    </Stage>
  ),
  "reading-the-valley": (p) => (
    <Plot {...p} label="Potential energy against x: falls from 12 J at 0 to 4 J at 2 m, stays 4 J until 4 m, rises to 12 J at 8 m" x={[0, 8]} y={[0, 12]} names={["x (m)", "U (J)"]} xt={[1, 2, 4, 6, 8]} yt={[4, 8, 12]} box={[56, 24, 330, 156]} curves={[[VALLEY]]} height={182} seconds={8.2} answer="There in 1 + 1 + 2 s and back the same: 8 s">
      {(at, now, done) => {
        const time = done ? Math.min(8, now * 1.025) : 0;
        const x = inValley(time)[0];
        const [px, py] = at([x, onLines(VALLEY, x)]);
        return <><Line d={through([at([1, 8]), at([6, 8])])} color={done ? GOOD : SOFT} dash /><Ball x={px} y={py - 8} r={8} color={INK} />{done && <Note x={200} y={18} color={GOOD}>{time.toFixed(1)} s</Note>}</>;
      }}
    </Plot>
  ),
  "the-nail-under-the-thread": (p) => (
    <Stage {...p} label="A ball on a thread of 1 m, let go at 60°. A nail is straight below the fixed end." seconds={3} height={212} answer="0.5 m of height = 5r/2: r = 20 cm, nail 80 cm below">
      {(t, done) => {
        const down = Math.min(1, t / 0.9);
        const a = done ? rad(60) * Math.cos(down * (Math.PI / 2)) : rad(60);
        const L = 150;
        const round = done && t > 0.9 ? Math.min(1, (t - 0.9) / 1.6) * 2 * Math.PI : 0;
        const nail = [180, 24 + 0.8 * L];
        const ball = round ? [nail[0] + 0.2 * L * Math.sin(round) * -1, nail[1] + 0.2 * L * Math.cos(round)] : [180 + L * Math.sin(a), 24 + L * Math.cos(a)];
        return (
          <>
            <Wall x={180} y={24} w={90} /><Line d="M180 24V190" color={SOFT} dash />
            <Line d={round ? through([[180, 24], nail, ball]) : through([[180, 24], ball])} color={INK} />
            {round > 0 && <circle cx={nail[0]} cy={nail[1]} r={0.2 * L} stroke={GOOD} strokeWidth="1.5" strokeDasharray="4 5" />}
            <Dot x={nail[0]} y={done ? nail[1] : 24 + 0.6 * L} r={4} color={HOT} />{!done && <Note x={168} y={118} at="end" size={13}>nail</Note>}
            <Ball x={ball[0]} y={ball[1]} r={9} />{!done && <><Angle at={[180, 24]} from={-90} to={-30} r={32}>60°</Angle><Note x={262} y={56} at="start" size={13}>1 m</Note></>}
            {done && <Size from={[130, 24]} to={[130, nail[1]]} gap={9} color={GOOD}>80 cm</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "higher-than-the-track": (p) => (
    <Stage {...p} label="A block slides from 2.8 m down a track into a loop of radius 1.6 m" seconds={4} height={196} answer="It leaves at 2.4 m with √8 m/s and rises to 2.7 m">
      {(t, done) => {
        // It leaves where the height is R(1 + sin 30°) = 2.4 m with v² = 8
        const k = 52;
        const [cx, cy] = [250, 176 - 1.6 * k];
        const track = [...trace((s) => [40 + 160 * s, 176 - 2.8 * k * (1 - soft(s))], 0, 1, 40), [cx, 176], ...trace((a) => [cx + 1.6 * k * Math.sin(a), cy + 1.6 * k * Math.cos(a)], 0, rad(120), 40)];
        const v = Math.sqrt(8);
        const free = (s) => [track.at(-1)[0] - v * 0.5 * s * k, track.at(-1)[1] - (v * 0.866 * s - 5 * s * s) * k];
        const s = clamp(t / 2.6);
        const spot = !done ? track[0] : s < 1 ? track[Math.floor((s ** 1.4) * (track.length - 1))] : free(Math.min(0.62, (t - 2.6) * 0.5));
        return (
          <>
            <Floor y={176} /><Line d={through(track.slice(0, 42))} w={2.6} /><circle cx={cx} cy={cy} r={1.6 * k} stroke={LINE} strokeWidth="2.6" />
            <Size from={[62, 176]} to={[62, 40]} gap={-9}>2.8 m</Size><Note x={cx} y={cy + 4} size={13}>R = 1.6 m</Note><Dot x={cx} y={cy + 14} r={2} color={LINE} />
            {done && t > 2.6 && <Line d={through(trace(free, 0, 0.62))} color={GOOD} dash />}
            <Ball x={spot[0]} y={spot[1]} r={6} />
          </>
        );
      }}
    </Stage>
  ),
  "pushing-off-the-wall": (p) => (
    <Stage {...p} label="Block B of 1 kg touches a wall, a spring joins it to block A of 3 kg. The spring is 12 cm shorter than normal." seconds={5} height={130} answer="A quarter of the energy is left for the spring: 12/2 = 6 cm">
      {(t, done) => {
        // In the first part only A moves: x = −12 cos ωt with ω² = k/3; after that both, with ω² = 4k/3 about their centre
        const w = 2;
        const t1 = Math.PI / 2 / w;
        let [a, b] = [-12 * Math.cos(w * Math.min(t, t1)), 0];
        if (done && t > t1) { const s = t - t1; const centre = 24 * 0.75 * s; const gap = 6 * Math.sin(2 * w * s) * 2; a = centre + gap / 4; b = centre - (3 * gap) / 4; }
        if (!done) a = -12;
        const [xb, xa] = [62 + b * 2.4, 190 + a * 2.4];
        return (
          <>
            <Floor y={102} from={40} /><Wall x={40} y={74} w={56} side="left" />
            <Spring from={[xb + 20, 84]} to={[xa - 24, 84]} coils={7} color={done && t > t1 ? GOOD : LINE} /><Block x={xb} y={85} w={40} h={32} color={INK}>B, 1</Block><Block x={xa} y={81} w={48} h={40}>A, 3</Block>
            {!done && <Note x={124} y={52} size={13}>12 cm shorter</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "a-floor-that-comes-to-meet-you": (p) => (
    <Stage {...p} label="A ball falls 5 m onto a heavy platform that moves up at 2 m/s" seconds={3} height={206} answer="Meets with 12, leaves with 6 relative: 8 m/s up, 3.2 m">
      {(t, done) => {
        const at = (m) => 164 - m * 26;
        const fall = Math.min(1, t);
        const ball = !done ? 5 : t < 1 ? 5 - 5 * fall * fall : Math.max(0, 8 * Math.min(0.8, t - 1) - 5 * Math.min(0.8, t - 1) ** 2);
        return (
          <>
            <Line d={`M90 ${at(0)}H310`} color={SOFT} dash /><rect x="140" y={at(done ? 2 * (Math.min(t, 1.4) - 1) * 0.8 : -0.6) + 9} width="120" height="12" rx="3" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" />
            <Force at={[290, 196]} dir={90} len={28} color={INK} size={13}>2 m/s</Force>
            <Ball x={200} y={at(ball)} r={9} />
            {!done && <Size from={[120, at(0)]} to={[120, at(5)]} gap={-9}>5 m</Size>}{done && t >= 1.8 && <Size from={[120, at(0)]} to={[120, at(3.2)]} gap={-9} color={GOOD}>3.2 m</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "the-way-back-up": (p) => (
    <Stage {...p} label="A box slides from a slope 3 m high onto the level floor and stops. Then it is pulled back slowly." seconds={5} height={170} answer="Down: 150 J rubbed away. Up: 150 + 150 = 300 J">
      {(t, done) => {
        const s = !done ? 0 : t < 1.9 ? soft(t / 1.9) : 1 - part(t, 2.4, 4.8);
        const d = s * 300;
        const at = onSlope(204, 150, 37, true);
        const [x, y, turn] = d < 180 ? [...at(180 - d, 13), 37] : [204 + d - 180, 137, 0];
        return (
          <>
            <Floor y={150} from={204} /><Slope x={204} y={150} w={150} angle={37} flip />
            <Size from={[36, 150]} to={[36, 38]} gap={-9}>3 m</Size><Block x={x} y={y} w={36} h={26} turn={turn}>5 kg</Block>
            {done && t > 2.4 && t < 4.8 && <Force at={[x - 22, y - (turn ? 12 : 0)]} dir={turn ? 143 : 180} len={36} color={GOOD} />}
          </>
        );
      }}
    </Stage>
  ),
  "four-hits-in-a-row": (p) => (
    <Stage {...p} label="A ball with the speed u hits a second ball at rest, in four cases" seconds={3} height={176} answer="P, R: it stops · Q: u/4 forwards · S: u/2 backwards">
      {(t, done) => [["P", 1, 1], ["Q", 1, 0.5], ["R", 3, 1 / 3], ["S", 3, 1]].map(([name, m, e], i) => {
        const y = 28 + i * 40;
        const s = done ? Math.max(0, t - 1) : 0;
        const [v1, v2] = [(1 - m * e) / (1 + m), (1 + e) / (1 + m)];
        const x1 = 80 + 100 * (done ? Math.min(1, t) : 0.1) + 80 * v1 * s * 0.9;
        return (
          <g key={name}><Note x={22} y={y + 5} color={INK}>{name}</Note><Line d={`M50 ${y + 14}H380`} color={SOFT} /><Ball x={x1} y={y} r={10} /><Ball x={202 + 72 * v2 * s} y={y} r={m === 3 ? 13 : 10} color={INK} size={11}>{m === 3 ? "3m" : "m"}</Ball>{!done && <><Force at={[102, y]} dir={0} len={30} size={13}>u</Force><Note x={376} y={y + 5} at="end" size={13}>e = {e === 1 ? "1" : e === 0.5 ? "1/2" : "1/3"}</Note></>}</g>
        );
      })}
    </Stage>
  ),
  "energy-that-grows-with-the-way": (p) => (
    <Stage {...p} label="A particle on a circle of radius 2 m gets faster: K = 2s²" seconds={3} height={206} answer="Along 4s = 6 N, inward 2K/r = 4.5 N: total 7.5 N">
      {(t, done) => {
        const a = done ? 0.75 * soft(clamp(t / 2.6)) : 0.4;
        const [x, y] = [180 + 86 * Math.cos(a), 104 - 86 * Math.sin(a)];
        const s = a * 2;
        const [ft, fn] = [4 * s * 9, 2 * s * s * 9];
        return (
          <>
            <circle cx="180" cy="104" r="86" stroke={LINE} strokeWidth="2" /><Line d={`M266 104H180L${x} ${y}`} color={SOFT} /><Line d={through(trace((b) => [180 + 86 * Math.cos(b), 104 - 86 * Math.sin(b)], 0, a, 20))} w={4} />
            {done && <><Arrow from={[x, y]} to={[x - Math.sin(a) * ft, y - Math.cos(a) * ft]} color={INK} /><Arrow from={[x, y]} to={[x - Math.cos(a) * fn, y + Math.sin(a) * fn]} color={INK} /><Arrow from={[x, y]} to={[x - Math.sin(a) * ft - Math.cos(a) * fn, y - Math.cos(a) * ft + Math.sin(a) * fn]} color={GOOD} /></>}
            <Ball x={x} y={y} r={8} /><Note x={226} y={122} size={13}>2 m</Note><Note x={282} y={90} at="start" color={HOT}>s</Note>
          </>
        );
      }}
    </Stage>
  ),
  "straight-through-the-block": (p) => (
    <Stage {...p} label="A bullet of 10 g flies into a hanging block of 2 kg at 400 m/s and comes out at 200 m/s" seconds={3.4} height={190} answer="The block gets 1 m/s: h = 1²/20 = 5 cm">
      {(t, done) => {
        const a = done && t > 0.8 ? 0.38 * Math.sin(Math.min(Math.PI / 2, (t - 0.8) * 1.4)) : 0;
        const [x, y] = [200 + 120 * Math.sin(a), 16 + 120 * Math.cos(a)];
        const bullet = !done ? 70 : t < 0.8 ? 70 + 130 * (t / 0.8) : 200 + (t - 0.8) * 90;
        return (
          <>
            <Wall x={200} y={16} w={120} /><Line d={`M176 16L${x - 24} ${y - 20}M224 16L${x + 24} ${y - 20}`} color={INK} />
            <Line d="M20 172H380" color={SOFT} /><Block x={x} y={y} w={62} h={40}>2 kg</Block>
            {bullet < 384 && !(bullet > 166 && bullet < 236) && <path d={`M${bullet - 9} 132h10q6 0 8 4q-2 4 -8 4h-10z`} fill={INK} />}
            {!done && <><Note x={70} y={120}>400 m/s</Note><Note x={330} y={140}>then 200 m/s</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "all-the-way-of-a-bouncing-ball": (p) => (
    <Stage {...p} label="A ball is let go from 1.8 m. At each hit its speed is halved." seconds={4} height={190} answer="1.8 + 2(0.45 + 0.1125 + …) = 1.8 + 1.2 = 3 m">
      {(t, done) => {
        const at = (h) => 160 - h * 74;
        const path = [[0, 1.8]];
        for (let i = 0, x = 0, h = 1.8; i < 6; i++) { const T = 0.6 / 2 ** i; path.push(...trace((s) => (i ? [x + s, h * (1 - (1 - (2 * s) / (2 * T)) ** 2)] : [x + s, 1.8 - 5 * s * s]), 0.001, i ? 2 * T : T, 24)); x += i ? 2 * T : T; h = 1.8 / 4 ** (i + 1); }
        const show = done ? path.slice(0, Math.ceil(clamp(t / 3.6) * path.length)) : path.slice(0, 1);
        const place = ([x, h]) => [80 + x * 145, at(h) - 7];
        const [x, y] = place(show.at(-1) ?? path[0]);
        return (
          <>
            <Floor y={160} />{done && <Line d={through(show.map(place))} color={GOOD} dash />}<Ball x={x} y={y} r={7} />
            <Size from={[56, 160]} to={[56, at(1.8)]} gap={-9}>1.8 m</Size>{!done && <Note x={240} y={100}>each hit: half of the speed</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "planks-for-a-bullet": (p) => (
    <Stage {...p} label="A bullet flies into a row of equal planks. Each one takes the same energy." seconds={4} height={130} answer="One plank takes 39/400 of the energy: 11 planks">
      {(t, done) => {
        const v = (n) => Math.sqrt(Math.max(0, 1 - (39 / 400) * n));
        const n = done ? 10.26 * (1 - (1 - clamp(t / 3.6)) ** 2) : 0;
        const x = done ? 62 + n * 28 : 40;
        return (
          <>
            {range(11).map((i) => <rect key={i} x={70 + i * 28} y="24" width="14" height="76" rx="2" stroke={done && i < n ? GOOD : LINE} strokeWidth="2" fill="var(--bg-tertiary)" />)}
            <path d={`M${x - 9} 56h12q6 0 8 5q-2 5 -8 5h-12z`} fill={HOT} />
            <Note x={200} y={122} size={13}>{done ? `speed ${(v(n) * 100).toFixed(0)} %` : "after the first plank: 95 % of the speed"}</Note>
          </>
        );
      }}
    </Stage>
  ),
  "one-pulls-one-rubs": (p) => (
    <Stage {...p} label="A block of 3 kg on a rough table, joined over a pulley to a hanging block of 2 kg" seconds={2.6} height={200} answer="20·0.8 − 7.5·0.8 = 10 J = ½·5·v²: v = 2 m/s">
      {(t, done) => {
        const s = done ? Math.min(70, 13 * t * t) : 0;
        return (
          <>
            <Line d="M40 80H252V194" w={2.6} /><Block x={120 + s} y={62} w={52} h={36}>3 kg</Block>
            <Line d={`M${146 + s} 62H264A14 14 0 0 1 278 76V${98 + s}`} color={INK} /><Pulley x={264} y={76} r={14} turn={s * 4} hang={[252, 86]} />
            <Block x={278} y={112 + s} w={44} h={32}>2 kg</Block><Note x={90} y={100} size={13}>μ = 0.25</Note>
            {!done && <Size from={[316, 182]} to={[316, 112]} gap={9}>80 cm</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "the-end-of-the-rubber-rope": (p) => (
    <Stage {...p} label="A jumper on a rubber rope of 10 m. The deepest point is 30 m below the start." seconds={4} height={212} answer="60·10·30 = ½k·20²: k = 90; (1800 − 600)/60 = 20 m/s²">
      {(t, done) => {
        const at = (m) => 24 + m * 5.6;
        const m = done ? (t < 1.4 ? 10 * (t / 1.4) ** 2 : 10 + 20 * Math.sin(Math.min(1, (t - 1.4) / 1.7) * (Math.PI / 2))) : 0;
        return (
          <>
            <Line d="M60 24H200" w={4} /><Line d={through(trace((s) => [204 + Math.sin(s * 9) * Math.max(0, 10 - m) * 1.4, mix(24, at(m), s)], 0, 1, 40))} color={HOT} />
            <Person x={204} y={at(m) + (done ? 24 : 0)} h={26} arms={[[-0.3, -0.1], [0.3, -0.1]]} />
            <Line d={`M120 ${at(10)}H290M120 ${at(30)}H290`} color={SOFT} dash /><Note x={300} y={at(10) + 5} at="start" size={13}>10 m: tight</Note><Note x={300} y={at(30) + 5} at="start" size={13}>30 m: deepest</Note>
            {done && t > 3.1 && <Force at={[176, at(30)]} dir={90} len={50} color={GOOD}>20 m/s²</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "forces-that-seem-to-do-nothing": (p) => (
    <Stage {...p} label="A person in a lift, and a box on a truck that speeds up" seconds={3} height={186} answer="I: false, think of a lift. II: true, think of a truck">
      {(t, done) => {
        const s = done ? 8 * t * t : 0;
        return (
          <>
            <Line d={`M96 0V${70 - s * 0.6}`} /><rect x="56" y={70 - s * 0.6} width="80" height="84" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Person x={96} y={153 - s * 0.6} h={56} />
            <Floor y={160} from={170} /><g transform={`translate(${220 + s} 160)`}><path d="M-46 -10V-24H30V-44H44L52 -28V-10Z" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><circle cx="-28" cy="-7" r="7" stroke={INK} strokeWidth="2" fill="var(--stage)" /><circle cx="36" cy="-7" r="7" stroke={INK} strokeWidth="2" fill="var(--stage)" /></g>
            <Block x={204 + s} y={121} w={34} h={28}>m</Block>
            {done && <><Force at={[116, 150 - s * 0.6]} dir={90} len={34} color={GOOD} size={13}>N</Force><Force at={[204 + s, 96]} dir={0} len={34} color={GOOD} size={13}>friction</Force></>}
          </>
        );
      }}
    </Stage>
  ),
  "a-meeting-with-a-spring": (p) => (
    <Stage {...p} label="Block A of 1 kg slides at 6 m/s towards block B of 2 kg, which carries a spring on the side of A" seconds={4} height={130} answer="C and D: touching for half a period, then B has 4 m/s">
      {(t, done) => {
        const [a, , b] = meeting(done ? Math.min(0.62, t * 0.17) : 0);
        const at = (m) => 160 + m * 92;
        const edge = Math.max(a, b - 0.3);
        return (
          <>
            <Floor y={100} /><Spring from={[at(edge), 82]} to={[at(b) + 14, 82]} coils={6} color={done && b - a < 0.3 ? GOOD : LINE} />
            <Block x={at(a) - 20} y={84} w={40} h={32}>A, 1</Block><Block x={at(b) + 38} y={78} w={48} h={42} color={INK}>B, 2</Block>
            {!done && <Force at={[at(a) + 4, 60]} dir={0} len={46}>6 m/s</Force>}<Note x={376} y={28} at="end" size={13}>600 N/m</Note>
          </>
        );
      }}
    </Stage>
  ),
  "up-the-ramp-and-beyond": (p) => (
    <Stage {...p} label="A block of 1 kg slides at 6 m/s onto a ramp of 2 kg that is a quarter of a circle and can move freely" seconds={4.4} height={206} answer="B and D: it leaves the ramp at 4 m/s, for 0.8 s">
      {(t, done) => {
        // Both have 2 m/s sideways while the block is off the ramp, so it falls back onto the end
        const k = 62;
        const push = done ? Math.max(0, t - 0.9) * 26 : 0;
        const up = part(t, 0.9, 1.7);
        const air = clamp((t - 1.7) / 1.8);
        const down = part(t, 3.5, 4.4);
        const R = 0.4 * k * 2;
        const [ox, oy] = [170 + push, 180];
        const deg = done ? (t > 3.5 ? 90 * (1 - down) : 90 * up) : 0;
        const spot = !done ? [70, oy] : t < 0.9 ? [70 + (ox - 70) * (t / 0.9), oy] : [ox + R * Math.sin(rad(deg)), oy - R * (1 - Math.cos(rad(deg))) - (air > 0 && air < 1 ? 0.8 * k * 1.5 * 4 * air * (1 - air) : 0)];
        return (
          <>
            <Floor y={186} /><path d={`M${ox} 186A${R} ${R} 0 0 0 ${ox + R + 4} ${oy - R}H${ox + R + 34}V186Z`} stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={ox + R + 14} y={176} color={INK} size={13}>2 kg</Note>
            <Ball x={spot[0]} y={spot[1] - 5} r={9} />{!done && <><Force at={[84, 175]} dir={0} len={44}>6 m/s</Force><Note x={70} y={156} size={13}>1 kg</Note><Note x={246} y={122} at="start" size={13}>r = 40 cm</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "the-small-ball-on-the-big-one": (p) => (
    <Stage {...p} label="A small ball of mass m on a ball of mass 3m, dropped together" seconds={3.4} height={216} answer="A: the lower ball stops, the upper one rises to 4h">
      {(t, done) => {
        const fall = Math.min(1, t);
        const h = done ? 1 - fall * fall : 1;
        const up = done && t > 1 ? Math.min(2, (t - 1) * 1) : 0;
        const at = (v) => 196 - v * 37;
        return (
          <>
            <Floor y={196} from={90} to={310} /><Ball x={200} y={at(h) - 16} r={16} color={INK} size={12}>3m</Ball><Ball x={200} y={at(h) - 40 - (up ? 37 * (4 * up - up * up) : 0) * 0.95} r={8} />
            {!done && <Size from={[150, 196]} to={[150, at(1)]} gap={-9}>h</Size>}{done && t > 2.9 && <Size from={[150, 196]} to={[150, at(4)]} gap={-9} color={GOOD}>4h</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "the-chain-comes-down": (p) => (
    <Stage {...p} label="An upright chain of 2 kg and 1 m, its lower end 25 cm above a scale" seconds={3} height={206} answer="At the end: 2λgH + weight = 50 + 20 = 70 N">
      {(t, done) => {
        const k = 118;
        const s = done ? Math.min(1.25, 0.16 * t * t * 1.1) : 0;
        const bottom = 1.25 - s;
        const pile = Math.max(0, s - 0.25);
        const force = s < 0.25 ? 0 : s >= 1.249 ? 70 : 20 * pile + 2 * 2 * 10 * s;
        return (
          <>
            {range(20).map((i) => { const y = 178 - (bottom - i * 0.05) * k + 0; return y < 176 && <ellipse key={i} cx="200" cy={y} rx="3" ry="4.4" stroke={HOT} strokeWidth="2" />; })}
            {pile > 0 && <ellipse cx="200" cy="177" rx={10 + pile * 14} ry={2 + pile * 4} stroke={HOT} strokeWidth="2" fill="var(--bg-tertiary)" />}
            <Scale x={200} y={200} w={110}>{done ? `${Math.max(0, Math.min(70, force)).toFixed(0)} N` : "0 N"}</Scale>
            {!done && <><Size from={[232, 178]} to={[232, 148]} gap={9}>25 cm</Size><Size from={[168, 148]} to={[168, 32]} gap={9}>1 m, 2 kg</Size></>}
          </>
        );
      }}
    </Stage>
  ),
  "one-against-two": (p) => (
    <Stage {...p} label="Two equal balls touch each other. A third one comes along the line between them at 10 m/s." seconds={3} height={196} answer="It comes back with 2 m/s; the two get 6.9 m/s">
      {(t, done) => {
        const r = 22;
        const hit = [214 - r * Math.sqrt(3), 98];
        const s = done ? Math.max(0, t - 1) : 0;
        const x = done ? (t < 1 ? 60 + (hit[0] - 60) * t : hit[0] - s * 22) : 60;
        const [dx, dy] = [s * 6 * 8, s * 3.464 * 8];
        return (
          <>
            <Line d="M20 98H380" color={SOFT} dash /><Ball x={x} y={98} r={r} /><Ball x={214 + dx} y={98 - r - dy} r={r} color={INK} /><Ball x={214 + dx} y={98 + r + dy} r={r} color={INK} />
            {!done && <Force at={[84, 98]} dir={0} len={46}>10 m/s</Force>}{s > 0.3 && <Force at={[x - r, 98]} dir={180} len={16} color={GOOD}>2 m/s</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "count-the-clicks": (p) => (
    <Stage {...p} label="A block of 1 kg at rest between a wall and a block of 3 kg that comes sliding" seconds={6} height={130} answer="Three hits between the blocks and two with the wall: 5">
      {(t, done) => {
        const now = done ? t * 2.1 : 0;
        const i = Math.max(1, clicks.findIndex((c) => c[0] >= now));
        const [a, b] = now >= clicks.at(-1)[0] ? [clicks.at(-1), clicks.at(-1)] : [clicks[i - 1], clicks[i]];
        const s = b[0] > a[0] ? (now - a[0]) / (b[0] - a[0]) : 1;
        const at = (m) => 54 + m * 34;
        const [x, y] = [at(mix(a[1], b[1], s)), at(mix(a[2], b[2], s))];
        return (
          <>
            <Floor y={102} from={40} /><Wall x={40} y={74} w={56} side="left" /><Block x={x} y={86} w={28} h={30}>1</Block>{y < 372 && <Block x={y + 36} y={80} w={44} h={42} color={INK}>3 kg</Block>}
            {!done && <Force at={[y + 10, 48]} dir={180} len={42} />}{done && <Note x={200} y={36} color={GOOD} size={16}>{a[3]} {a[3] === 1 ? "hit" : "hits"}</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "when-does-gravity-work-hardest": (p) => (
    <Stage {...p} label="A ball on a thread is let go from the level position and swings down" seconds={4} height={200} answer="mgv·sin θ is largest where cos²θ = 1/3: θ = 54.7°">
      {(t, done) => {
        const a = done ? Math.max(0, swing(t)[0]) : rad(89.9);
        const at = (b) => [120 + 150 * Math.sin(b), 24 + 150 * Math.cos(b)];
        const [x, y] = at(a);
        const v = Math.sqrt(Math.max(0, Math.cos(a)));
        return (
          <>
            <Wall x={120} y={24} w={70} /><Line d={through(trace(at, 0, rad(90)))} color={SOFT} dash /><Line d="M120 24V188" color={SOFT} dash />
            {done && <Line d={through([[120, 24], at(rad(54.7))])} color={GOOD} dash />}<Line d={through([[120, 24], [x, y]])} color={INK} /><Ball x={x} y={y} r={9} />
            <Force at={[x, y]} dir={-90} len={26} color={INK} size={13}>{done ? "" : "mg"}</Force>{done && v > 0.1 && <Arrow from={[x, y]} to={[x - 46 * v * Math.cos(a), y + 46 * v * Math.sin(a)]} />}
            {done && <><rect x="330" y={176 - 200 * v * Math.sin(a)} width="22" height={200 * v * Math.sin(a)} rx="3" fill={HOT} fillOpacity="0.6" /><Note x={341} y={194} size={13}>power</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "the-ring-that-jumps": (p) => (
    <Stage {...p} label="A ring of 1 kg hangs on a thread. Two beads of 2 kg each slide down from its top, one on each side." seconds={3.4} height={206} answer="4·cos θ·(2 − 3cos θ) = 1, so cos θ = 1/2: 60°">
      {(t, done) => {
        const a = done ? rad(60) * clamp(t / 2.8) ** 2 : rad(14);
        const slack = done && t > 2.8;
        return (
          <>
            <Wall x={200} y={12} w={70} /><Line d={slack ? "M200 12Q212 26 194 34Q190 40 200 44" : "M200 12V46"} color={slack ? GOOD : INK} /><circle cx="200" cy="122" r="76" stroke={LINE} strokeWidth="3" />
            {[-1, 1].map((s) => <g key={s}>{done && <Line d={`M200 122L${200 + s * 76 * Math.sin(a)} ${122 - 76 * Math.cos(a)}`} color={SOFT} />}<Ball x={200 + s * 76 * Math.sin(a)} y={122 - 76 * Math.cos(a)} r={9} /></g>)}
            {slack && <Angle at={[200, 122]} from={30} to={90} r={26} color={GOOD}>60°</Angle>}{!done && <><Note x={200} y={126}>ring 1 kg</Note><Note x={286} y={44} at="start" size={13}>2 kg each</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "the-rough-quarter-pipe": (p) => (
    <Stage {...p} label="A block at the upper end of a rough track that is a quarter of a circle" seconds={3.6} height={196} answer="v² = 2gR·0.0938 at the bottom: 90.6 % became heat">
      {(t, done) => {
        const a = done ? rad(90) * soft(clamp(t / 3.2)) : 0;
        const spot = (b, r = 140) => [260 - r * Math.cos(b), 24 + r * Math.sin(b)];
        const [x, y] = spot(a, 130);
        return (
          <>
            <Line d={through([...trace((b) => spot(b), 0, rad(90)), [350, 164]])} w={3} /><Line d={range(14).map((i) => { const [u, v] = spot(rad(4 + i * 6.4), 143); return `M${u} ${v}l-6 5`; }).join("")} color={SOFT} w={1.5} />
            <Line d="M260 24H120M260 24V164" color={SOFT} dash /><Note x={190} y={18} size={13}>R</Note><Ball x={x} y={y} r={9} /><Note x={272} y={60} at="start" size={13}>μ = 0.5</Note>
            {done && t > 3.2 && <Note x={320} y={150} color={GOOD}>9.4 % left</Note>}
          </>
        );
      }}
    </Stage>
  ),
};
