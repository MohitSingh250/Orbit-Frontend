import { Arrow, Block, Dot, Floor, Line, Note, Spring, Wheel } from "../kit";
import { Angle, Ball, Force, Person, Pulley, Scale, Size, Slope, Wall } from "../things";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, follow, onLines, onSlope, rad, range, through, trace } from "../math";

const RUB = [[0, 0], [24, 24], [24.01, 18], [40, 18]];
// A bead on a rod that turns with 2 rad/s: r = 0.5 cosh 2t
const beadAt = (t) => 0.5 * Math.cosh(2 * t);
// The lamp in a bus that starts with 3g/4, seen from inside: a pendulum about 37°
const lamp = follow([0, 0], ([a, w], dt) => { const v = w + (-Math.sin(a) * 10 + Math.cos(a) * 7.5) * dt * 2.2; return [a + v * dt * 2.2, v]; }, 6);
// A stone on a dome that is pushed with 2g/9, seen from the dome
const domeAngle = follow([0.001, 0.09], ([a, w], dt) => { const v = w + (10 * Math.sin(a) + (20 / 9) * Math.cos(a)) * dt * 0.5; return [a + v * dt * 0.5, v]; }, 6);

export default {
  "slow-pull-quick-pull": (p) => (
    <Stage {...p} label="A heavy ball hangs on a thread. A second piece of the same thread hangs from it and is pulled down, once slowly and once with a jerk." seconds={3} height={206} answer="Slow: the upper thread. Jerk: the lower thread">
      {(t, done) => [[110, "slowly"], [290, "with a jerk"]].map(([x, words], i) => {
        const cut = done && t > 1.6;
        const fall = cut && !i ? Math.min(40, 60 * (t - 1.6) ** 2 * 2) : 0;
        const hand = done ? (i ? (t > 1.4 ? 14 : 0) : Math.min(1, t / 1.6) * 5) : 0;
        return (
          <g key={words}>
            <Wall x={x} y={20} w={90} />
            <Line d={cut && !i ? `M${x} 20v22M${x} ${64 + fall}v10` : `M${x} 20V74`} color={cut && !i ? GOOD : INK} />
            <Ball x={x} y={92 + fall} r={18} />
            <Line d={cut && i ? `M${x} 110v12M${x} ${142 + hand}v18` : `M${x} ${110 + fall}V${156 + hand + fall}`} color={cut && i ? GOOD : INK} />
            <Force at={[x, 156 + Math.min(hand + fall, 14)]} dir={-90} len={i ? 34 : 22} color={INK} />
            <Note x={x + 24} y={174} at="start">{words}</Note>
          </g>
        );
      })}
    </Stage>
  ),
  "a-lift-that-stops": (p) => (
    <Stage {...p} label="A student of 60 kg stands on a scale in a lift that goes down at 3 m/s and stops within 1.5 m" seconds={2.6} height={200} answer="a = 3²/(2·1.5) = 3 m/s² up: N = 60·13 = 780 N">
      {(t, done) => {
        const s = done ? clamp(t / 2) : 0;
        const y = 24 + 44 * (2 * s - s * s);
        return (
          <>
            <Line d={`M200 0V${y}M110 0V196M290 0V196`} color={LINE} />
            <rect x="140" y={y} width="120" height="112" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" />
            <Scale x={200} y={y + 110} w={70}>{done ? "780 N" : "? N"}</Scale>
            <Person x={200} y={y + 91} h={62} />
            <Force at={[90, y + 34]} dir={-90} len={44 * (1 - s)} size={13}>{s < 0.05 ? "3 m/s" : ""}</Force>
            {done && s < 1 && <Force at={[272, y + 84]} dir={90} len={34} color={GOOD} size={13}>a</Force>}
            {!done && <Size from={[306, 136]} to={[306, 180]} gap={10}>1.5 m</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "push-at-the-back": (p) => (
    <Stage {...p} label="Three boxes of 2, 4 and 6 kg in a row on a smooth floor. A force of 24 N pushes the first one." seconds={2.6} height={146} answer="a = 24/12 = 2 m/s²; the last box needs 6·2 = 12 N">
      {(t, done) => {
        const x = 96 + (done ? 14 * t * t : 0);
        return (
          <>
            <Floor y={120} />
            <Force at={[x - 58, 96]} dir={0} len={56} size={14}>{""}</Force><Note x={x - 34} y={84} color={HOT}>24 N</Note>
            <Block x={x + 17} y={101} w={34} h={36}>2 kg</Block><Block x={x + 60} y={95} w={50} h={48}>4 kg</Block><Block x={x + 117} y={89} w={62} h={60} color={done ? GOOD : HOT}>6 kg</Block>
            {done && <Force at={[x + 86, 46]} dir={0} len={42} color={GOOD}>12 N</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "the-painter-lifts-himself": (p) => (
    <Stage {...p} label="A painter of 60 kg on a platform of 20 kg. The rope goes from the platform over a pulley into the painter's hands." seconds={3} height={216} answer="2T = 80·11 gives T = 440 N; N = 660 − 440 = 220 N">
      {(t, done) => {
        const up = done ? 5 * t * t : 0;
        return (
          <>
            <Wall x={200} y={14} w={100} /><Pulley x={200} y={40} r={18} turn={up * 3} hang={[200, 14]} />
            <Line d={`M182 40V${182 - up}`} color={INK} /><Line d={`M218 40V${146 - up}`} color={INK} />
            <rect x="150" y={182 - up} width="110" height="12" rx="2" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
            <Person x={210} y={181 - up} h={60} arms={[[0.13, -0.14], [0.13, 0.06]]} />
            <Note x={272} y={193 - up} at="start" size={13}>20 kg</Note><Note x={246} y={150 - up} at="start" size={13}>60 kg</Note>
            {!done && <Force at={[126, 192]} dir={90} len={34}>1 m/s²</Force>}
            {done && <Force at={[182, 130 - up]} dir={90} len={30} color={GOOD} dx={-32} dy={18} size={13}>440 N</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "a-push-that-grows": (p) => (
    <Stage {...p} label="A block of 4 kg on a rough floor is pushed by a force that grows with time: F = 3t" seconds={5} height={196} answer="It starts at 6.7 s; then v = area/4 = 7.5 m/s">
      {(t, done) => {
        const time = done ? Math.min(10, t * 2.2) : 0;
        const after = Math.max(0, time - 20 / 3);
        const x = 90 + 4.4 * after ** 2 + 0.9 * after ** 3;
        const at = (s, f) => [70 + s * 27, 176 - f * 2.3];
        return (
          <>
            <Floor y={76} /><Block x={x} y={58}>4 kg</Block>
            <Force at={[x - 26 - 5 - time * 3 - (done ? 0 : 20), 58]} dir={0} len={5 + time * 3 + (done ? 0 : 20)} />
            {!done && <Note x={42} y={30} at="start" color={HOT}>F = 3t</Note>}
            <Note x={376} y={30} at="end" size={13}>friction up to 20 N, then 16 N</Note>
            <Arrow from={at(0, 0)} to={at(11.2, 0)} color={LINE} w={1.5} /><Arrow from={at(0, 0)} to={at(0, 36)} color={LINE} w={1.5} />
            <Note x={at(11.2, 0)[0]} y={194} at="end" size={13}>t = 10 s</Note><Note x={80} y={100} at="start" size={13}>force</Note>
            <Line d={through([at(0, 0), at(10, 30)])} />
            {done && <><Line d={through([at(0, 0), at(20 / 3, 20), at(20 / 3, 16), at(10, 16)])} color={INK} /><path d={through([at(20 / 3, 16), at(20 / 3, 20), at(Math.max(time, 20 / 3), 3 * Math.max(time, 20 / 3)), at(Math.max(time, 20 / 3), 16)], true)} fill={GOOD} fillOpacity="0.35" /></>}
          </>
        );
      }}
    </Stage>
  ),
  "slow-on-a-steep-curve": (p) => (
    <Stage {...p} label="A car on a curve that is banked at 37°, seen from behind" height={190} answer="v² = gr·tan(37° ∓ φ): from 10 m/s to 20.8 m/s">
      {(t, done) => {
        const at = onSlope(60, 172, 37);
        const [x, y] = at(140, 16);
        return (
          <>
            <Slope x={60} y={172} w={210} angle={37} r={44}>37°</Slope>
            <g transform={`translate(${x} ${y}) rotate(-37)`}><rect x="-26" y="-14" width="52" height="18" rx="4" stroke={HOT} strokeWidth="2" fill="var(--bg-tertiary)" /><path d="M-18 -14L-13 -27H13L18 -14" stroke={HOT} strokeWidth="2" /><rect x="-24" y="4" width="10" height="11" rx="2" fill={INK} /><rect x="14" y="4" width="10" height="11" rx="2" fill={INK} /></g>
            <Force at={[x, y]} dir={-90} len={52} color={INK}>mg</Force><Force at={at(140, 30)} dir={127} len={40} color={INK}>N</Force>
            <Note x={300} y={112} at="start" size={13}>r = 30 m</Note><Note x={300} y={132} at="start" size={13}>μ = 1/3</Note>
            {done && <><Force at={at(170, 4)} dir={37} len={36} color={GOOD} size={13} dy={-8}>slow</Force><Force at={at(110, 4)} dir={217} len={36} color={GOOD} size={13} dy={-8}>fast</Force></>}
          </>
        );
      }}
    </Stage>
  ),
  "the-belt-needs-more-than-you-think": (p) => (
    <Stage {...p} label="Sand falls straight down on a belt that moves at 2 m/s, 5 kg each second" seconds={4} live height={170} answer="Force 5·2 = 10 N, power 10·2 = 20 W">
      {(t) => (
        <>
          <path d="M112 16H168L148 44H132Z" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
          {range(9).map((i) => <Dot key={i} x={140 + ((i * 7) % 9) - 4} y={46 + (((t * 1.6 + i / 9) % 1) * 62)} r={2.2} color={HOT} />)}
          {range(26).map((i) => { const x = 140 + ((t * 46 + i * 9) % 220); return x < 352 && <Dot key={i} x={x} y={107 - ((i * 5) % 7)} r={2.2} color={HOT} />; })}
          <Line d="M60 111H350A14 14 0 0 1 350 139H60A14 14 0 0 1 60 111Z" color={INK} />
          {[60, 205, 350].map((x) => <Wheel key={x} x={x} y={125} r={11} turn={t * 230} color={LINE} />)}
          <Force at={[230, 84]} dir={0} len={46}>2 m/s</Force><Note x={176} y={34} at="start">5 kg each second</Note>
        </>
      )}
    </Stage>
  ),
  "a-force-is-not-a-weight": (p) => (
    <Stage {...p} label="Case 1: 1 kg and 2 kg on a thread over a pulley. Case 2: 1 kg, and a hand pulls with 20 N." seconds={2.4} height={206} answer="g/3 = 3.3 against 10 m/s²: 3 times as large">
      {(t, done) => [110, 290].map((x, i) => {
        const s = done ? Math.min(52, (i ? 27 : 9) * t * t) : 0;
        return (
          <g key={x}>
            <Wall x={x} y={16} w={70} /><Pulley x={x} y={44} r={20} turn={-s * 3 * -1} hang={[x, 16]} />
            <Line d={`M${x - 20} 44V${132 - s}M${x + 20} 44V${100 + s}`} color={INK} />
            <Block x={x - 20} y={146 - s} w={34} h={28}>1 kg</Block>
            {i ? <Force at={[x + 20, 100 + s]} dir={-90} len={34}>20 N</Force> : <Block x={x + 20} y={116 + s} w={40} h={34}>2 kg</Block>}
            <Note x={x - 60} y={40} size={13} at="end">{i ? "2" : "1"}</Note>
          </g>
        );
      })}
    </Stage>
  ),
  "how-fast-must-the-monkey-climb": (p) => (
    <Stage {...p} label="A rope over a branch. A crate of 25 kg stands on the ground, a monkey of 20 kg climbs up the other end." seconds={3} height={206} answer="250 − 200 = 20a: a = 2.5 m/s²">
      {(t, done) => {
        const climb = done ? Math.min(66, 11 * t * t) : 0;
        return (
          <>
            <Floor y={188} from={70} to={330} />
            <Line d="M90 42Q200 26 320 40" color={LINE} w={9} /><Line d="M160 158V40Q200 20 240 40V178" color={INK} />
            <Block x={160} y={170} w={52} h={36}>25 kg</Block>
            <g transform={`translate(240 ${136 - climb})`} stroke={HOT} strokeWidth="2.4"><circle cx="10" cy="-22" r="7" fill="var(--bg-tertiary)" /><path d="M9 -15L7 4M8 -11L0 -20M8 -9L0 -4M7 4L0 0M7 4L1 14M8 2Q24 8 18 -8" /></g>
            <Note x={266} y={132 - climb} at="start">20 kg</Note>
            {done ? <Force at={[160, 146]} dir={90} len={40} color={GOOD} dx={-38} dy={16}>250 N</Force> : <Force at={[218, 134]} dir={90} len={32} color={INK} dx={-10} dy={18}>a?</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "which-surface-gives-way-first": (p) => (
    <Stage {...p} label="Block A of 2 kg on block B of 3 kg on the floor. A force pulls A." seconds={3.4} height={160} answer="B can get (8 − 5)/3 = 1 m/s², so F = 8 + 2·1 = 10 N">
      {(t, done) => {
        const f = done ? Math.min(12, t * 4) : 6;
        const slip = done ? Math.max(0, t - 2.5) : 0;
        const both = done ? 7 * Math.max(0, t - 1.25) ** 2 : 0;
        return (
          <>
            <Floor y={132} />
            <Block x={150 + both} y={114} w={120} h={36} color={INK}>B, 3 kg</Block><Block x={150 + both + 60 * slip * slip} y={81} w={64} h={30}>A, 2 kg</Block>
            <Force at={[182 + both + 60 * slip * slip, 81]} dir={0} len={f * 6}>{done ? `${f.toFixed(0)} N` : "F"}</Force>
            <Note x={32} y={102} at="start" size={13}>0.4</Note><Note x={32} y={122} at="start" size={13}>0.1</Note>
            <Line d="M58 98H84M58 128H84" color={SOFT} dash w={1.4} />
          </>
        );
      }}
    </Stage>
  ),
  "pushing-the-wedge-harder": (p) => (
    <Stage {...p} label="A block on the 37° slope of a wedge that is pushed so that its slope presses against the block" seconds={3} height={190} answer="a = g(0.75 + 0.5)/(1 − 0.75·0.5) = 2g = 20 m/s²">
      {(t, done) => {
        const s = done ? 9 * t * t : 0;
        const up = done ? Math.max(0, t - 1.6) ** 2 * 24 : 0;
        const [x, y] = onSlope(270 + s * 0.8, 164, 37, true)(110 + up, 15);
        return (
          <>
            <Floor y={164} />
            <Slope x={270 + s * 0.8} y={164} w={170} angle={37} flip r={40}>37°</Slope>
            <Block x={x} y={y} w={40} h={28} turn={37}>m</Block>
            <Force at={[50 + s * 0.8, 122]} dir={0} len={46}>a</Force>
            <Note x={330} y={60} size={13}>μ = 0.5</Note>
            {done && up > 0 && <Force at={[x - 22, y - 26]} dir={143} len={28} color={GOOD} />}
          </>
        );
      }}
    </Stage>
  ),
  "twice-as-far-half-as-much": (p) => (
    <Stage {...p} label="Block A on a table. Its string runs over a pulley at the edge, down around a movable pulley with block B, and up to the ceiling." seconds={2.6} height={216} answer="T − 5 = 2·2a and 40 − 2T = 4a: a = 2.5 m/s², T = 15 N">
      {(t, done) => {
        const s = done ? Math.min(34, 6 * t * t) : 0;
        return (
          <>
            <Line d="M30 92H216V210" w={2.4} />
            <Block x={96 + 2 * s} y={75} w={48} h={34}>A, 2</Block>
            <Line d={`M${120 + 2 * s} 74H226A14 14 0 0 1 240 88V${128 + s}`} color={INK} /><Pulley x={226} y={88} r={14} turn={s * 8} hang={[216, 100]} />
            <Wall x={280} y={20} w={60} /><Line d={`M280 20V${128 + s}`} color={INK} />
            <Pulley x={260} y={128 + s} r={20} turn={s * 3} /><Line d={`M260 ${128 + s}V${158 + s}`} color={LINE} w={2.4} />
            <Block x={260} y={172 + s * 0.6} w={52} h={30}>B, 4</Block>
            <Note x={68} y={112} size={13}>μ = 0.25</Note>
            {done && <Note x={296} y={100} at="start" color={GOOD}>T = 15 N</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "the-moment-after-the-cut": (p) => (
    <Stage {...p} label="A of 1 kg hangs on a thread, a spring joins it to B of 2 kg, and a thread joins B to C of 3 kg" height={226} answer="P and R: the spring still pulls with 50 N">
      {(t, done) => [[done ? 105 : 200, done ? "upper cut" : ""], ...(done ? [[295, "lower cut"]] : [])].map(([x, words], i) => (
        <g key={x}>
          <Wall x={x} y={16} w={70} />
          <Line d={done && !i ? `M${x} 16v8M${x} 34v8` : `M${x} 16V42`} color={INK} /><Block x={x} y={56} w={48} h={28}>A, 1</Block>
          <Spring from={[x, 70]} to={[x, 120]} coils={6} color={done ? GOOD : LINE} />
          <Block x={x} y={134} w={52} h={28}>B, 2</Block><Line d={done && i ? `M${x} 148v8M${x} 166v8` : `M${x} 148V174`} color={INK} /><Block x={x} y={190} w={56} h={32}>C, 3</Block>
          {done && !i && <><Force at={[x + 36, 40]} dir={-90} len={34} color={GOOD} /><Note x={x + 46} y={62} at="start" color={GOOD} size={13}>60 m/s²</Note><Note x={x + 40} y={164} at="start" color={GOOD} size={13}>B, C: 0</Note></>}
          {done && i && <><Force at={[x + 36, 150]} dir={90} len={32} color={GOOD} /><Note x={x + 46} y={139} at="start" color={GOOD} size={13}>15 m/s²</Note><Note x={x + 36} y={61} at="start" color={GOOD} size={13}>A: 0</Note></>}
          {done && <Note x={x - 44} y={95} size={13} at="end">{words}</Note>}
        </g>
      ))}
    </Stage>
  ),
  "a-ball-on-a-cone": (p) => (
    <Stage {...p} label="A ball lies on a smooth cone, tied to its tip. It goes round with 5 rad/s." seconds={4} live height={206} answer="T = mg·cos 60° + mω²r·sin 60° = 2 + 1.5 = 3.5 N">
      {(t, done) => {
        const [c, s] = [Math.cos(t * 3), Math.sin(t * 3)];
        const ball = [200 + 87 * c, 80 + 16 * s];
        return (
          <>
            <Line d="M52 114L200 30L348 114" color={LINE} w={2.4} /><ellipse cx="200" cy="114" rx="148" ry="28" stroke={LINE} strokeWidth="2" /><ellipse cx="200" cy="80" rx="87" ry="16" stroke={SOFT} strokeWidth="1.5" strokeDasharray="4 5" />
            <Line d="M200 30V190" color={SOFT} dash />
            <Line d={through([[200, 30], ball])} color={done ? GOOD : INK} /><Ball x={ball[0]} y={ball[1]} r={9} />
            <Angle at={[200, 30]} from={-90} to={-30} r={30}>60°</Angle>
            <Note x={64} y={60} size={13}>thread 20 cm</Note><Note x={336} y={60} size={13}>5 rad/s</Note>
            <Note x={200} y={174} size={13} clear>0.4 kg</Note>
          </>
        );
      }}
    </Stage>
  ),
  "up-fast-back-slowly": (p) => (
    <Stage {...p} label="A block goes up a slope with tan θ = 0.75 at 8 m/s and comes back at 4 m/s" seconds={4} height={176} answer="(0.75 + μ)/(0.75 − μ) = 8²/4² = 4, so μ = 0.45">
      {(t, done) => {
        const s = !done ? 0 : t < 1.2 ? 1 - (1 - t / 1.2) ** 2 : 1 - clamp((t - 1.2) / 2.4) ** 2;
        const at = onSlope(70, 160, 36.9);
        const [x, y] = at(40 + s * 150, 14);
        return (
          <>
            <Slope x={70} y={160} w={196} angle={36.9} r={36}>θ</Slope>
            <Block x={x} y={y} w={38} h={26} turn={-36.9}>m</Block>
            {!done && <><Force at={at(64, 34)} dir={36.9} len={64}>8 m/s</Force><Force at={at(118, 48)} dir={216.9} len={32} color={INK} dx={-6} dy={-8}>4 m/s</Force></>}
          </>
        );
      }}
    </Stage>
  ),
  "held-against-the-wall": (p) => (
    <Stage {...p} label="A block of 2 kg is pressed against a wall by a force that points up towards the wall at 37°" height={196} answer="0.6F ± 0.5·0.8F = 20: from 20 N to 100 N">
      {(t, done) => (
        <>
          <Wall x={260} y={100} w={176} side="right" /><Block x={237} y={96} w={44} h={44}>2 kg</Block>
          <Arrow from={[133, 157]} to={[211, 98.5]} /><Note x={126} y={172} at="end" color={HOT}>F</Note><Line d="M133 157H215" color={SOFT} dash /><Angle at={[133, 157]} from={0} to={37} r={34}>37°</Angle>
          <Force at={[237, 120]} dir={-90} len={44} color={INK}>20 N</Force><Note x={284} y={60} at="start" size={13}>μ = 0.5</Note>
          {done && <Note x={284} y={114} at="start" color={GOOD} size={13}>20 N: rubs up</Note>}
          {done && <Note x={284} y={134} at="start" color={GOOD} size={13}>100 N: down</Note>}
        </>
      )}
    </Stage>
  ),
  "coin-on-a-turntable": (p) => (
    <Stage {...p} label="A coin on a turntable, 1 m from its middle. The turntable turns faster and faster, with 3 rad/s²." seconds={3.6} height={206} answer="Total 5 m/s²: along 3, inward 4 = v²/1, so v = 2 m/s">
      {(t, done) => {
        const now = done ? Math.min(2 / 3, t / 4.6) : 0.35;
        const a = 1.5 * now * now * 2.2;
        const [x, y] = [200 + 74 * Math.cos(a), 104 - 74 * Math.sin(a)];
        const inward = 9 * now * now;
        const [tx, ty] = [-Math.sin(a) * 30 - Math.cos(a) * inward * 10, -Math.cos(a) * 30 + Math.sin(a) * inward * 10];
        return (
          <>
            <circle cx="200" cy="104" r="92" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Line d={`M200 104L${x} ${y}`} color={SOFT} /><Dot x={200} y={104} r={3} color={LINE} />
            <Line d={`M200 104L${200 + 92 * Math.cos(a + 2)} ${104 - 92 * Math.sin(a + 2)}`} color={SOFT} />
            {done && <Arrow from={[x, y]} to={[x + tx, y + ty]} color={now >= 0.66 ? GOOD : HOT} />}
            <Ball x={x} y={y} r={8} />
            <Note x={24} y={26} at="start" size={13}>3 rad/s²</Note><Note x={24} y={46} at="start" size={13}>μ = 0.5</Note>{!done && <Note x={234} y={98} size={13}>1 m</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "what-the-graph-of-friction-tells": (p) => (
    <Plot {...p} label="Friction against pull: a straight line from 0 to 24 N at a pull of 24 N, then a drop to 18 N, and constant after that" x={[0, 40]} y={[0, 26]} box={[56, 24, 340, 124]} names={["F (N)", "friction (N)"]} xt={[24, 30]} yt={[18, 24]} height={204} curves={[[RUB]]} seconds={4.6} run={(x) => onLines(RUB, x)} runs={[0, 30]} answer="(24 − 18)/6 = 1 m/s², at 30 N (30 − 18)/6 = 2 m/s²">
      {(at, now, done) => {
        const x = 110 + (done ? Math.max(0, now - 24) ** 2 * 3.4 : 0);
        const f = done ? now : 24;
        return <><Floor y={196} /><Block x={x} y={180} w={44} h={30}>6 kg</Block><Force at={[x + 22, 180]} dir={0} len={f * 1.8} size={13}>{done ? `${now.toFixed(0)} N` : "F"}</Force><Arrow from={[x - 22, 190]} to={[x - 22 - onLines(RUB, f) * 1.8, 190]} color={INK} /></>;
      }}
    </Plot>
  ),
  "four-pulls-on-a-slope": (p) => (
    <Stage {...p} label="A block of 2 kg on a slope of 37° with friction. A force P pulls it up along the slope." height={176} answer="0: 8 up · 5 N: 7 up · 12 N: none · 25 N: 8 down">
      {() => {
        const at = onSlope(60, 160, 37);
        const [x, y] = at(130, 16);
        return (
          <>
            <Slope x={60} y={160} w={210} angle={37} r={36}>37°</Slope>
            <Block x={x} y={y} w={44} h={30} turn={-37}>2 kg</Block>
            <Force at={at(154, 16)} dir={37} len={42}>P</Force>
            <Note x={300} y={100} at="start" size={13}>μ = 0.5</Note><Note x={300} y={120} at="start" size={13}>mg = 20 N</Note>
          </>
        );
      }}
    </Stage>
  ),
  "a-pulley-in-a-lift": (p) => (
    <Stage {...p} label="A pulley hangs from the ceiling of a lift that accelerates upwards at 2 m/s². Blocks of 1 kg and 2 kg hang on it." seconds={2.4} height={206} answer="g′ = 12 m/s²: T = 2·1·2·12/3 = 16 N">
      {(t, done) => {
        const up = done ? 4 * t * t : 0;
        const s = done ? Math.min(34, 8 * t * t) : 0;
        return (
          <>
            <Line d="M130 0V206M270 0V206" color={SOFT} /><rect x="140" y={36 - up} width="120" height="164" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Line d={`M200 0V${36 - up}`} />
            <Pulley x={200} y={66 - up} r={20} turn={s * 3} hang={[200, 36 - up]} />
            <Line d={`M180 ${66 - up}V${136 - s - up}M220 ${66 - up}V${112 + s - up}`} color={INK} />
            <Block x={180} y={150 - s - up} w={34} h={28}>1 kg</Block><Block x={220} y={128 + s - up} w={38} h={34}>2 kg</Block>
            <Force at={[300, 130]} dir={90} len={44}>2 m/s²</Force>
          </>
        );
      }}
    </Stage>
  ),
  "a-pulley-hangs-on-a-thread": (p) => (
    <Stage {...p} label="Block M on one side of a fixed pulley, a light second pulley with 1 kg and 3 kg on the other side" seconds={2.4} height={214} answer="T = 2·1·3·g/4 = 1.5g, so M = 2·1.5 = 3 kg">
      {(t, done) => {
        const s = done ? Math.min(24, 9 * t * t) : 0;
        return (
          <>
            <Wall x={180} y={14} w={80} /><Pulley x={174} y={46} r={32} hang={[174, 14]} />
            <Line d="M142 46V132M206 46V100" color={INK} /><Block x={142} y={148} w={40} h={32} color={done ? GOOD : HOT}>M</Block>
            <Pulley x={206} y={112} r={18} turn={s * 3} /><Line d={`M188 112V${166 - s}M224 112V${150 + s}`} color={INK} />
            <Block x={186} y={180 - s} w={30} h={26}>1</Block><Block x={226} y={166 + s} w={36} h={32}>3</Block>
            {done && <><Note x={236} y={76} at="start" color={GOOD}>2T</Note><Note x={252} y={130} at="start" color={GOOD}>T = 1.5g</Note></>}
          </>
        );
      }}
    </Stage>
  ),
  "pull-at-the-best-angle": (p) => (
    <Stage {...p} label="A box of 100 N on a floor with the friction coefficient 0.75. The pull may point in any direction." seconds={3} height={164} answer="Best at tan α = 0.75, α = 37°: F = 100·sin 37° = 60 N">
      {(t, done) => {
        const deg = done ? 70 * clamp(t / 2.4) : 25;
        const now = done && t > 2.5 ? 37 : deg;
        const f = 75 / (Math.cos(rad(now)) + 0.75 * Math.sin(rad(now)));
        return (
          <>
            <Floor y={144} /><Block x={130} y={118} w={70} h={52}>100 N</Block>
            <Line d="M165 118H290" color={SOFT} dash /><Angle at={[165, 118]} from={0} to={now} r={30}>α</Angle>
            <Force at={[165, 118]} dir={now} len={f * 1.35} color={done && t > 2.5 ? GOOD : HOT}>{done ? `${f.toFixed(0)} N` : "F"}</Force>
            <Note x={40} y={80} at="start" size={13}>μ = 0.75</Note>
          </>
        );
      }}
    </Stage>
  ),
  "a-stone-between-two-threads": (p) => (
    <Stage {...p} label="A stone on two threads of 50 cm, tied to an upright shaft 60 cm apart. The shaft turns at 10 rad/s." seconds={4} live height={206} answer="T₁ + T₂ = 50, T₁ − T₂ = 16.7: lower one 16.7 N">
      {(t, done) => {
        const c = Math.cos(t * 4);
        const [x, y] = [200 + 112 * c, 102 + 14 * Math.sin(t * 4)];
        return (
          <>
            <Line d="M200 12V196" w={5} /><ellipse cx="200" cy="102" rx="112" ry="14" stroke={SOFT} strokeWidth="1.5" strokeDasharray="4 5" />
            <Line d={`M200 18L${x} ${y}`} color={INK} /><Line d={`M200 186L${x} ${y}`} color={done ? GOOD : INK} /><Dot x={200} y={18} r={4} /><Dot x={200} y={186} r={4} />
            <Ball x={x} y={y} r={10} />
            <Size from={[52, 186]} to={[52, 18]} gap={-9}>60 cm</Size><Note x={376} y={30} at="end" size={13}>threads 50 cm</Note><Note x={376} y={50} at="end" size={13}>10 rad/s</Note>
          </>
        );
      }}
    </Stage>
  ),
  "the-sagging-rope": (p) => (
    <Stage {...p} label="A heavy rope of 40 N between two hooks at the same height, at 53° to the horizontal at the hooks" height={196} answer="2T·sin 53° = 40 N, and at the bottom T·cos 53° = 15 N">
      {(t, done) => {
        const f = (v) => [200 + v * 62, 160 - (Math.cosh(v * 0.55) - 1) * 110];
        const end = 2.0;
        return (
          <>
            <Line d={through(trace(f, -end, end))} color={INK} w={4} /><Dot x={f(-end)[0]} y={f(-end)[1]} r={5} color={LINE} /><Dot x={f(end)[0]} y={f(end)[1]} r={5} color={LINE} />
            <Wall x={76} y={f(end)[1] - 6} w={50} /><Wall x={324} y={f(end)[1] - 6} w={50} />
            <Line d={`M${f(end)[0] - 74} ${f(end)[1]}H${f(end)[0]}`} color={SOFT} dash /><Angle at={f(end)} from={180} to={233} r={26} gap={16}>53°</Angle>
            <Note x={200} y={118}>40 N in all</Note>
            {done ? <><Force at={[200, 160]} dir={0} len={42} color={GOOD}>15 N</Force><Force at={[200, 160]} dir={180} len={42} color={GOOD} /></> : <Note x={200} y={186}>T = ?</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "force-motion-and-friction": (p) => (
    <Stage {...p} label="A body that moves to the right" seconds={2.6} height={134} answer="I: true, it slows down. II: false, friction can be smaller">
      {(t, done) => {
        const s = done ? 1 - (1 - clamp(t / 2.2)) ** 2 : 0;
        return (
          <>
            <Floor y={106} /><Block x={90 + 190 * s} y={87}>m</Block>
            <Force at={[112 + 190 * s, 80]} dir={0} len={Math.max(0, 60 * (1 - s))} color={INK}>v</Force>
            <Force at={[68 + 190 * s, 96]} dir={180} len={34} color={done ? GOOD : HOT}>F</Force>
          </>
        );
      }}
    </Stage>
  ),
  "a-wedge-that-runs-away": (p) => (
    <Stage {...p} label="A small block slides down the 45° slope of a wedge of the same mass that stands on a smooth floor" seconds={3} height={190} answer="A, C, D: wedge g/3 to the left, block at arctan 2">
      {(t, done) => {
        // Accelerations in units of g: wedge 1/3 to the left, block 1/3 right and 2/3 down
        const s = done ? Math.min(58, 11 * t * t) : 0;
        const [bx, by] = [186 + s, 60 + 2 * s];
        return (
          <>
            <Floor y={176} />
            <path d={`M${160 - s} 176V46L${290 - s} 176Z`} stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={186 - s} y={160} color={INK}>m</Note><Angle at={[290 - s, 176]} from={135} to={180} r={30} gap={14}>45°</Angle>
            {done && <Line d={`M186 60L${bx} ${by}`} color={GOOD} dash />}
            <Block x={bx} y={by - 8} w={28} h={24} turn={45}>m</Block>
            {done && <Force at={[150 - s, 120]} dir={180} len={30} color={GOOD}>g/3</Force>}
          </>
        );
      }}
    </Stage>
  ),
  "bead-on-a-spinning-ring": (p) => (
    <Stage {...p} label="A smooth upright ring of radius 20 cm turns about its vertical diameter. A bead can slide on it." seconds={5} live height={214} answer="A, B, C: at rest where cos θ = g/(ω²R) = 1/2">
      {(t, done) => {
        const wide = Math.cos(t * 2.4);
        const theta = done ? rad(60 + 12 * Math.cos(t * 5) * Math.exp(-t * 0.3)) : rad(32);
        const [x, y] = [200 + 84 * Math.sin(theta) * wide, 108 + 84 * Math.cos(theta)];
        return (
          <>
            <Line d="M200 6V212" color={SOFT} dash /><ellipse cx="200" cy="108" rx={Math.max(1, Math.abs(84 * wide))} ry="84" stroke={LINE} strokeWidth="2.6" />
            <Line d={`M200 108L${x} ${y}`} color={done ? GOOD : SOFT} /><Ball x={x} y={y} r={7} />
            <Note x={310} y={40} at="start" size={13}>10 rad/s</Note><Note x={310} y={60} at="start" size={13}>R = 20 cm</Note>
            {done && <Note x={310} y={160} at="start" color={GOOD}>θ = 60°</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "a-ring-that-slides-on-the-string": (p) => (
    <Stage {...p} label="A string over a pulley. A block of 3 kg hangs on one side, a ring of 2 kg slides down along the string on the other." seconds={2.6} height={210} answer="Ring 4 m/s², string 6 m/s² against it: 12 N · 1.25 m = 15 J">
      {(t, done) => {
        const s = done ? 5 * t * t : 0;
        return (
          <>
            <Wall x={200} y={14} w={70} /><Pulley x={200} y={42} r={26} turn={-s * 2} hang={[200, 14]} />
            <Line d={`M174 42V${104 + s * 1.5}M226 42V${200 - s * 0.6}`} color={INK} />
            {range(8).map((i) => { const y = 60 + i * 22 - s * 1.5; return y > 44 && y < 198 && <Line key={i} d={`M223 ${y}h6`} color={LINE} w={1.6} />; })}
            <Block x={174} y={120 + s * 1.5} w={44} h={34}>3 kg</Block>
            <ellipse cx="226" cy={84 + s} rx="15" ry="7" stroke={HOT} strokeWidth="4" /><Note x={250} y={89 + s} at="start">2 kg</Note>
            <Note x={300} y={60} at="start" size={13}>friction 12 N</Note>
          </>
        );
      }}
    </Stage>
  ),
  "round-and-round-along-the-wall": (p) => (
    <Stage {...p} label="A puck slides along the inside of a round wall. Only the wall rubs." seconds={6} height={206} answer="Each round takes twice as long: 3 s, 6 s, 12 s">
      {(t, done) => {
        // v halves each round, so the time doubles: angle = 2π·log2(1 + t/3)
        const time = done ? (t / 5.6) * 21 : 0;
        const turns = Math.min(3, Math.log2(1 + time / 3));
        const a = -turns * TAU;
        return (
          <>
            <circle cx="130" cy="104" r="86" stroke={LINE} strokeWidth="4" /><Ball x={130 + 76 * Math.cos(a)} y={104 + 76 * Math.sin(a)} r={8} />
            {!done && <Force at={[206, 94]} dir={90} len={40} />}
            <Rows x={[250, 330]} y={62} rows={["1st", "2nd", "3rd"].map((name, i) => [`${name} round`, i ? (done && turns >= i + 1 - 0.001 ? `${3 * 2 ** i} s` : "?") : "3 s"])} on={(i) => done && i === 2 && turns >= 2.999} />
          </>
        );
      }}
    </Stage>
  ),
  "the-lamp-in-the-bus": (p) => (
    <Stage {...p} label="A lamp on a thread hangs from the ceiling of a bus that starts with 3g/4" seconds={6} height={200} answer="It swings from 0 to 74° about 37°: A and B">
      {(t, done) => {
        const a = done ? lamp(t)[0] : 0;
        return (
          <>
            <path d="M50 24H340Q356 24 356 50V160H50Z" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" /><circle cx="104" cy="166" r="17" stroke={LINE} strokeWidth="2.4" fill="var(--stage)" /><circle cx="300" cy="166" r="17" stroke={LINE} strokeWidth="2.4" fill="var(--stage)" /><Line d="M20 184H384" />
            <Line d={`M200 24V130`} color={SOFT} dash />{done && <Line d={`M200 24L${200 - 104 * Math.sin(rad(37))} ${24 + 104 * Math.cos(rad(37))}`} color={GOOD} dash />}
            <Line d={`M200 24L${200 - 92 * Math.sin(a)} ${24 + 92 * Math.cos(a)}`} color={INK} /><Ball x={200 - 92 * Math.sin(a)} y={24 + 92 * Math.cos(a)} r={10} />
            <Force at={[262, 78]} dir={0} len={48}>¾ g</Force>
            {done && <Note x={126} y={126} at="end" color={GOOD} size={13}>37°</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "pull-below-or-pull-above": (p) => (
    <Stage {...p} label="Block A of 2 kg lies on block B of 3 kg on a smooth floor. Between them the friction coefficient is 0.3." seconds={2.8} height={150} answer="A, C, D: with 20 N on B it slips, A gets only 3 m/s²">
      {(t, done) => {
        const [a, b] = done ? [3 * 2.4 * t * t, (14 / 3) * 2.4 * t * t] : [0, 0];
        return (
          <>
            <Floor y={126} /><Block x={120 + b} y={107} w={130} h={36} color={INK}>B, 3 kg</Block><Block x={120 + a} y={74} w={60} h={30}>A, 2 kg</Block>
            <Force at={[185 + b, 107]} dir={0} len={done ? 56 : 44}>{done ? "20 N" : "F?"}</Force>{!done && <Force at={[150, 74]} dir={0} len={40} color={INK}>F?</Force>}
            {done && <><Force at={[150 + a, 74]} dir={0} len={24} color={GOOD} size={13}>6 N</Force></>}
          </>
        );
      }}
    </Stage>
  ),
  "rope-round-a-post": (p) => (
    <Stage {...p} label="A rope round a post. A ship pulls one end with 1000 N, a sailor holds the other with 50 N." seconds={3.4} height={190} answer="e^(0.3φ) = 20: φ = 10 rad = 3.2 half turns, so 4">
      {(t, done) => {
        const turns = done ? Math.min(4, t * 1.4) : 1;
        const end = Math.PI * turns;
        const wrap = trace((a) => { const r = 40 + a * 1.4; return [200 + r * Math.cos(a - Math.PI / 2), 96 + r * Math.sin(a - Math.PI / 2)]; }, 0, end, 120);
        const last = wrap.at(-1);
        const way = Math.round(turns) % 2 ? -1 : 1;
        return (
          <>
            <circle cx="200" cy="96" r="38" stroke={LINE} strokeWidth="2.4" fill="var(--bg-tertiary)" /><Note x={200} y={101} size={13}>μ = 0.3</Note>
            <Line d={through([[60, 56], [200, 56], ...wrap])} color={INK} w={3} /><Force at={[70, 56]} dir={180} len={44} dy={-14} dx={54}>1000 N</Force>
            {(!done || t > 2.9) && <Force at={last} dir={way > 0 ? 0 : 180} len={70} color={INK} size={14} dx={way > 0 ? 0 : 60} dy={way > 0 ? 0 : 18}>50 N</Force>}
            {done && <Note x={330} y={150} color={GOOD}>{Math.min(4, Math.floor(turns + 0.01))} half turns</Note>}
          </>
        );
      }}
    </Stage>
  ),
  "the-boat-glides-on": (p) => (
    <Stage {...p} label="A boat whose motor is off: 10 m/s at first, 5 m/s after 50 m" seconds={5} height={130} answer="50 m for each halving: 5 → 2.5 → 1.25 m/s, 100 m more">
      {(t, done) => {
        const at = (m) => 60 + m * 1.9;
        const s = done ? Math.min(150, (50 / Math.LN2) * Math.log(1 + t * 1.45)) : 0;
        return (
          <>
            <Line d={through(trace((v) => [v, 76 + Math.sin(v / 9 + (done ? t * 3 : 0)) * 1.2], 20, 384, 90))} color={HOT} w={1.5} />
            <g transform={`translate(${at(s)} 76)`}><path d="M-26 -8H28L18 6H-18ZM-14 -8V-18H4V-8" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /></g>
            <Force at={[at(s) + 30, 52]} dir={0} len={10 * 2 ** (-s / 50) * 5} />
            {[[0, "10 m/s"], [50, "5 m/s"], ...(done ? [[100, "2.5 m/s"], [150, "1.25 m/s"]] : [])].map(([m, words]) => <g key={m}><Line d={`M${at(m)} 92v8`} color={m === 150 ? GOOD : LINE} /><Note x={at(m)} y={118} size={13} color={m === 150 ? GOOD : undefined}>{words}</Note></g>)}
          </>
        );
      }}
    </Stage>
  ),
  "off-the-moving-dome": (p) => (
    <Stage {...p} label="A stone on top of a smooth half sphere of radius 1 m that is moved sideways with 2g/9" seconds={3.4} height={190} answer="It leaves the dome 0.8 m above the floor">
      {(t, done) => {
        let a = done ? domeAngle(t)[0] : 0;
        const end = Math.acos(0.8);
        const gone = a >= end;
        a = Math.min(a, end);
        const s = done ? 5 * t * t : 0;
        const [cx, r] = [250 - s, 130];
        return (
          <>
            <Floor y={172} /><path d={`M${cx - r} 172A${r} ${r} 0 0 1 ${cx + r} 172Z`} stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" />
            <Line d={`M${cx} 172L${cx + r * Math.sin(a)} ${172 - r * Math.cos(a)}`} color={gone ? GOOD : SOFT} /><Ball x={cx + (r + 8) * Math.sin(a)} y={172 - (r + 8) * Math.cos(a)} r={8} />
            <Force at={[cx - 24, 150]} dir={180} len={44}>{done ? "" : "2g/9"}</Force>{!done && <Note x={cx + 14} y={120} at="start" size={13}>1 m</Note>}
            {gone && <Size from={[cx + r + 14, 172]} to={[cx + r + 14, 172 - r * 0.8]} gap={9} color={GOOD}>0.8 m</Size>}
          </>
        );
      }}
    </Stage>
  ),
  "bead-on-a-turning-rod": (p) => (
    <Stage {...p} label="A rod turns on a table with 2 rad/s about one end. A bead on it starts 0.5 m from the axis." seconds={3.6} height={210} answer="v = 2√(1.3² − 0.5²) = 2.4 m/s along: N = 2mωv = 4.8 N">
      {(t, done) => {
        const now = done ? Math.min(0.805, (t / 3.2) * 0.805) : 0;
        const r = beadAt(now);
        const a = 2 * now + rad(12);
        const [ox, oy] = [170, 190];
        const at = (m) => [ox + m * 112 * Math.cos(a), oy - m * 112 * Math.sin(a)];
        const [x, y] = at(r);
        return (
          <>
            <Line d={through([[ox, oy], at(1.6)])} w={5} color={LINE} /><Dot x={ox} y={oy} r={6} />
            {done && <Line d={through(trace((s) => { const b = 2 * s + rad(12); return [ox + beadAt(s) * 112 * Math.cos(b), oy - beadAt(s) * 112 * Math.sin(b)]; }, 0, now))} color={GOOD} dash />}
            <Ball x={x} y={y} r={9} />
            {now >= 0.8 && <Force at={[x, y]} dir={90 + (a * 360) / TAU} len={40} color={GOOD}>4.8 N</Force>}
            <Note x={376} y={34} at="end" size={13}>2 rad/s, bead 0.5 kg</Note>{!done && <Note x={228} y={162} size={13}>0.5 m</Note>}
          </>
        );
      }}
    </Stage>
  ),
};
