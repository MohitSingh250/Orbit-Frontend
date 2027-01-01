import { Block, Dot, Floor, Line, Note, Spring, Wheel } from "../kit";
import { Angle, Ball, Bob, Force, Pulley, Rod, Size, Wall } from "../things";
import { Plot, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, range, through, trace } from "../math";

const { sin, cos, PI, sqrt, exp, abs, min, max, floor } = Math;
const wave = (f, from, to, n = 120) => through(trace((x) => [x, f(x)], from, to, n));
// Rubbing: half swings about ±2 cm, from 15 cm: 15 → −11 → 7 → −3 → −1
const TURNS = [15, -11, 7, -3, -1];

export default {
  "standing-up-on-the-swing": (p) => (
    <Stage {...p} label="A child sits on a swing, and then stands on it" seconds={6} live height={206} answer="The centre of mass is nearer to the bar: a shorter time">
      {(t, done) => [[110, 150, "sits"], [290, 122, "stands"]].map(([x, L, name], i) => {
        const a = 0.34 * cos(done ? t * (i ? 3.32 : 3) : t * 3);
        return <g key={name}><Wall x={x} y={14} w={110} /><g transform={`rotate(${(-a * 360) / TAU} ${x} 14)`}><Line d={`M${x - 8} 14V178M${x + 8} 14V178M${x - 16} 178H${x + 16}`} color={LINE} />{i ? <g stroke={HOT} strokeWidth="2.6"><circle cx={x} cy="106" r="7" fill={HOT} stroke="none" /><path d={`M${x} 114V146L${x - 5} 177M${x} 146L${x + 5} 177M${x - 8} 128L${x} 119L${x + 8} 128`} /></g> : <g stroke={HOT} strokeWidth="2.6"><circle cx={x} cy="134" r="7" fill={HOT} stroke="none" /><path d={`M${x} 142V174H${x + 14}V190M${x - 8} 158L${x} 148L${x + 8} 158`} /></g>}{done && <Dot x={x} y={14 + L} r={4.5} color={GOOD} />}</g><Note x={x + 62} y={196} size={13}>{name}</Note></g>;
      })}
    </Stage>
  ),
  "a-quarter-of-a-spring": (p) => (
    <Stage {...p} label="A block swings on a spring with a period of 2 s. The spring is cut into four pieces, and one of them carries the block." seconds={4} height={206} answer="A quarter is 4 times as stiff: 2 s / 2 = 1 s">
      {(t, done) => {
        const [a, b] = done ? [22 * cos(PI * t), 9 * cos(TAU * t)] : [0, 0];
        return <>{[[120, 118 + a, 12, "2 s"], [290, 50 + b, 3, done ? "1 s" : "?"]].map(([x, y, coils, words], i) => <g key={x}><Wall x={x} y={16} w={80} /><Spring from={[x, 16]} to={[x, y]} coils={coils} /><Block x={x} y={y + 17} w={40} h={34}>m</Block><Note x={x + 46} y={i ? 74 : 142} at="start" color={i && done ? GOOD : undefined}>{words}</Note></g>)}</>;
      }}
    </Stage>
  ),
  "wax-on-the-tuning-fork": (p) => (
    <Stage {...p} label="A tuning fork of 256 Hz and a second fork. Together they give 4 beats each second." seconds={4} live height={176} answer="Wax makes it lower and the beats fewer: 260 Hz">
      {(t, done) => <>{[[70, "256 Hz", 0], [150, done ? "260 Hz" : "?", 1]].map(([x, words, i]) => { const q = 2.4 * sin(t * 40); return <g key={i} stroke={i ? HOT : INK} strokeWidth="4"><path d={`M${x - 11 - q} 26V84Q${x - 11} 98 ${x} 98Q${x + 11} 98 ${x + 11} 84L${x + 11 + q} 26M${x} 98V134`} />{i === 1 && <circle cx={x + 11 + q} cy="32" r="6" fill={LINE} stroke="none" />}<g stroke="none"><Note x={x} y={158} color={i && done ? GOOD : undefined}>{words}</Note></g></g>; })}<Line d={wave((x) => 80 - 30 * cos((x - 190) / 15 - t * 5) * cos((x - 190) * 0.93 - t * 60), 190, 384, 260)} color={LINE} w={1.6} /><Note x={288} y={134} size={13}>beats</Note></>}
    </Stage>
  ),
  "two-places-two-speeds": (p) => (
    <Stage {...p} label="A body on a spring: 8 cm/s at 3 cm from the middle, 6 cm/s at 4 cm" seconds={4} height={150} answer="3² + (8/ω)² = 4² + (6/ω)²: ω = 2, A = 5 cm">
      {(t, done) => {
        const at = (cm) => 230 + cm * 26;
        const x = done ? 5 * cos(t * 2) : 0;
        return <><Wall x={30} y={62} w={60} side="left" /><Spring from={[30, 66]} to={[at(x) - 16, 66]} coils={10} /><Block x={at(x)} y={66} w={32} h={30} /><Line d="M30 82H384" color={SOFT} />{[0, 3, 4, ...(done ? [5] : [])].map((v) => <g key={v}><Line d={`M${at(v)} 82v10`} color={v === 5 ? GOOD : LINE} /><Note x={at(v) + (v === 3 ? -6 : 0)} y={108} size={13} color={v === 5 ? GOOD : undefined}>{v === 0 ? "0" : `${v}`}</Note></g>)}<Note x={at(3) - 10} y={130} size={13}>8 cm/s</Note><Note x={at(4) + 22} y={130} size={13}>6 cm/s</Note></>;
      }}
    </Stage>
  ),
  "a-pulse-climbs-the-rope": (p) => (
    <Stage {...p} label="A rope of 2.5 m hangs from the ceiling. A short pulse runs up from its lower end." seconds={3} height={206} answer="v = √(gx), so t = 2√(L/g) = 1 s">
      {(t, done) => {
        const s = done ? min(1, t / 2.7) : 0.12;
        const y0 = 194 - 178 * s * s;
        return <><Wall x={200} y={16} w={90} /><Line d={through(trace((y) => [200 + 16 * exp(-(((y - y0) / 9) ** 2)), y], 16, 194, 120))} color={HOT} w={3} /><Force at={[232, y0 + 14]} dir={90} len={20 + 30 * s} color={INK} />{done ? <Note x={262} y={y0 + 6} at="start" color={GOOD}>{s.toFixed(1)} s</Note> : <Size from={[150, 194]} to={[150, 16]} gap={-9}>2.5 m</Size>}</>;
      }}
    </Stage>
  ),
  "an-open-and-a-closed-pipe": (p) => (
    <Stage {...p} label="A pipe of 30 cm that is closed at one end, and an open pipe. Both swing in their first overtone." seconds={4} live height={176} answer="3v/(4·30) = 2v/(2L), so L = 40 cm">
      {(t, done) => {
        const c = cos(t * 6);
        const end = done ? 320 : 280;
        return <><Line d="M260 26H80V76H260" w={3} />{[1, -1].map((s) => <Line key={s} d={wave((x) => 51 + s * 20 * c * sin(((x - 80) / 180) * 1.5 * PI), 80, 260)} color={s > 0 ? HOT : SOFT} />)}<Note x={170} y={94} size={13}>30 cm, closed on the left</Note><Line d={`M80 112H${end}M80 156H${end}`} w={3} />{[1, -1].map((s) => <Line key={s} d={wave((x) => 134 + s * 17 * c * cos(((x - 80) / (end - 80)) * TAU), 80, end)} color={s > 0 ? HOT : SOFT} />)}<Note x={end + 12} y={139} at="start" color={done ? GOOD : undefined}>{done ? "40 cm" : "L = ?"}</Note></>;
      }}
    </Stage>
  ),
  "which-formula-travels": (p) => (
    <Stage {...p} label="The four functions as waves in time" seconds={5} height={196} answer="Only C runs to the right and keeps its form">
      {(t, done) => {
        const s = done ? t * 0.8 - 1.2 : 0.3;
        return [["A", (x) => sin(2 * x) * cos(4 * s)], ["B", (x) => 1 / (1 + (2 * x + 4 * s) ** 2)], ["C", (x) => exp(-((x - 2 * s) ** 2))], ["D", (x) => sin(x * x - 4 * s * s)]].map(([name, f], i) => {
          const [x0, y0] = [20 + (i % 2) * 190, 60 + (i > 1 ? 96 : 0)];
          return <g key={name}><Line d={`M${x0} ${y0}h176`} color={SOFT} /><Line d={through(trace((v) => [x0 + ((v + 4) / 8) * 176, y0 - 30 * f(v)], -4, 4, 140))} color={done && name === "C" ? GOOD : HOT} /><Note x={x0 + 4} y={y0 - 36} color={INK}>{name}</Note></g>;
        });
      }}
    </Stage>
  ),
  "meeting-halfway": (p) => (
    <Stage {...p} label="Two bodies on the same line always meet at half of the amplitude, in opposite directions" seconds={6} height={190} answer="60° before and 60° after the turning point: 120°">
      {(t, done) => {
        const a = done ? t * 1.6 : 0;
        const dots = [a + PI / 3, a - PI / 3];
        return <><circle cx="150" cy="92" r="70" stroke={SOFT} strokeWidth="1.6" /><Line d="M80 176H220" /><Line d="M185 26V182" color={SOFT} dash />{dots.map((b, i) => <g key={i}>{done && <><Line d={`M150 92L${150 + 70 * cos(b)} ${92 - 70 * sin(b)}`} color={i ? HOT : INK} w={1.6} /><Line d={`M${150 + 70 * cos(b)} ${92 - 70 * sin(b)}V176`} color={SOFT} w={1.2} /></>}<Dot x={150 + 70 * cos(b)} y={176} r={6.5} color={i ? HOT : INK} /></g>)}{done && <Angle at={[150, 92]} from={(a * 360) / TAU - 60} to={(a * 360) / TAU + 60} r={18} color={GOOD} gap={14}>120°</Angle>}<Note x={240} y={181} at="start" size={13}>A/2 is where they meet</Note></>;
      }}
    </Stage>
  ),
  "how-long-near-the-middle": (p) => (
    <Stage {...p} label="A body oscillates with a period of 12 s. The middle half of its way is marked." seconds={6} height={190} answer="4 times T/12: 4 s of each 12 s">
      {(t, done) => {
        const a = done ? (t / 6) * TAU : 0.5;
        const [x, y] = [180 + 80 * sin(a), 92 - 80 * cos(a)];
        const sector = (from, to) => `M180 92L${180 + 80 * sin(from)} ${92 - 80 * cos(from)}A80 80 0 0 1 ${180 + 80 * sin(to)} ${92 - 80 * cos(to)}Z`;
        return <><rect x="140" y="172" width="80" height="12" fill={HOT} fillOpacity="0.3" />{done && <path d={sector(-PI / 6, PI / 6) + sector(PI * 5 / 6, PI * 7 / 6)} fill={GOOD} fillOpacity="0.22" />}<circle cx="180" cy="92" r="80" stroke={SOFT} strokeWidth="1.6" /><Line d="M100 178H260" /><Line d={`M${x} ${y}V178`} color={SOFT} dash />{done && <Dot x={x} y={y} r={4} color={LINE} />}<Ball x={x} y={178} r={8} /><Note x={272} y={183} at="start" size={13}>−A … A</Note>{done && <Note x={300} y={60} color={GOOD}>{(t * 2).toFixed(0)} s</Note>}</>;
      }}
    </Stage>
  ),
  "the-box-that-must-not-slip": (p) => (
    <Stage {...p} label="A box of 1 kg on a block of 4 kg that is fixed to a spring of 100 N/m" seconds={5} height={150} answer="100·A/5 = 0.4·10, so A = 20 cm">
      {(t, done) => {
        const x = 210 + (done ? 62 * cos(t * 2.5) : 0);
        return <><Floor y={122} from={40} /><Wall x={40} y={90} w={60} side="left" /><Spring from={[40, 100]} to={[x - 50, 100]} coils={9} /><Block x={x} y={103} w={100} h={36} color={INK}>4 kg</Block><Block x={x} y={70} w={46} h={28}>1 kg</Block>{done && <><Force at={[x, 48]} dir={cos(t * 2.5) > 0 ? 180 : 0} len={abs(cos(t * 2.5)) * 40} color={GOOD} /><Line d="M148 122v9M272 122v9" color={GOOD} /></>}<Note x={330} y={60} size={13}>μ = 0.4</Note></>;
      }}
    </Stage>
  ),
  "clay-on-a-moving-block": (p) => (
    <Stage {...p} label="A block of 640 g oscillates with 10 cm. Clay of 360 g falls on it when it passes the middle." seconds={6} height={156} answer="v·0.64, but slower swing: A = 10·√0.64 = 8 cm">
      {(t, done) => {
        const hit = PI / 2 / 2.5 + TAU / 2.5;
        const late = done && t > hit;
        const x = 230 + (!done ? 80 : late ? -64 * sin((t - hit) * 2) : 80 * cos(t * 2.5));
        const y = done ? (late ? 76 : 16 + 60 * clamp((t - hit + 0.6) / 0.6) ** 2) : 16;
        return <><Floor y={126} from={40} /><Wall x={40} y={96} w={60} side="left" /><Spring from={[40, 106]} to={[x - 28, 106]} coils={9} /><Block x={x} y={106} w={56} h={38}>640 g</Block><path d={`M${(late ? x : 230) - 18} ${y + 10}q4 -14 18 -14t18 14z`} fill={LINE} />{!late && <Note x={262} y={y + 6} at="start" size={13}>360 g</Note>}<Line d={`M150 126v10M310 126v10`} color={LINE} />{late && <Line d="M166 126v10M294 126v10" color={GOOD} />}</>;
      }}
    </Stage>
  ),
  "the-pulley-on-the-spring": (p) => (
    <Stage {...p} label="A pulley hangs on a spring. A thread from the floor runs over it to a block of 1 kg." seconds={4} height={206} answer="F = kx/4 for the block: T = 2π√(4m/k) = 1.26 s">
      {(t, done) => {
        const s = done ? 9 * cos((t * TAU) / 1.26) : 0;
        return <><Wall x={200} y={12} w={90} /><Spring from={[200, 12]} to={[200, 66 + s]} coils={6} /><Pulley x={200} y={86 + s} r={20} turn={s * 4} /><Line d={`M180 ${86 + s}V196M220 ${86 + s}V${138 + 2 * s}`} color={INK} /><Block x={220} y={154 + 2 * s} w={44} h={32}>1 kg</Block><Floor y={196} from={100} to={300} /><Note x={226} y={46} at="start" size={13}>100 N/m</Note></>;
      }}
    </Stage>
  ),
  "the-best-place-for-the-axis": (p) => (
    <Stage {...p} label="A thin rod of 1 m swings about an axis that goes through it" seconds={5} live height={206} answer="d = L/√12 = 28.9 cm from the middle">
      {(t, done) => {
        const d = done ? 0.289 : 0.42;
        const a = 0.4 * cos(t * 4);
        const [x, y, L] = [200, done ? 48 : 36, 150];
        const at = (s) => [x + s * L * sin(a), y + s * L * cos(a)];
        return <><Rod from={at(d - 0.5)} to={at(d + 0.5)} color={HOT} /><Dot x={x} y={y} r={5} /><Dot x={at(d)[0]} y={at(d)[1]} r={4} color={LINE} />{done && <Size from={[250, y]} to={[250, y + d * L]} gap={9} color={GOOD}>28.9 cm</Size>}<Note x={90} y={110} size={13}>1 m</Note></>;
      }}
    </Stage>
  ),
  "a-pendulum-rolls-downhill": (p) => (
    <Stage {...p} label="A pendulum in a cart that rolls freely down a slope of 60°" seconds={5} height={206} answer="Only g·cos 60° is left: 2·√2 = 2.83 s">
      {(t, done) => {
        const s = done ? 2.7 * t * t : 0;
        const a = (0.5 * cos(t * 3.2) * 360) / TAU;
        return <><Line d="M40 8L156 206H40" w={2.4} /><Angle at={[156, 206]} from={120} to={180} r={22} gap={14}>60°</Angle><g transform={`translate(${104 + s * 0.5} ${62 + s * 0.866}) rotate(60)`}><rect x="-22" y="-74" width="92" height="62" rx="4" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><circle cx="-6" cy="-7" r="7" stroke={INK} strokeWidth="2" fill="var(--stage)" /><circle cx="54" cy="-7" r="7" stroke={INK} strokeWidth="2" fill="var(--stage)" /><g transform={`rotate(${done ? a : -60} 24 -74)`}><path d="M24 -74V-34" stroke={HOT} strokeWidth="2" /><circle cx="24" cy="-30" r="6" fill={HOT} /></g></g><Note x={270} y={60} at="start" size={13}>at rest: 2 s</Note></>;
      }}
    </Stage>
  ),
  "two-swings-in-one": (p) => (
    <Stage {...p} label="Two arrows of 3 and 5 with an angle of 60° between them turn together" seconds={5} live height={200} answer="√(9 + 25 + 2·15·½) = 7 cm">
      {(t, done) => {
        const a = t * 1.25;
        const at = (r, b, from = [130, 100]) => [from[0] + r * 12 * cos(b), from[1] - r * 12 * sin(b)];
        const [A, B] = [at(3, a), at(5, a + PI / 3)];
        const C = at(5, a + PI / 3, A);
        return <><circle cx="130" cy="100" r="84" stroke={done ? GOOD : SOFT} strokeWidth="1.4" strokeDasharray="4 5" strokeOpacity={done ? 0.6 : 1} /><Line d={through([[130, 100], A])} color={INK} w={3} /><Line d={through([[130, 100], B])} color={HOT} w={3} />{done && <><Line d={through([A, C, B])} color={SOFT} dash /><Line d={through([[130, 100], C])} color={GOOD} w={3} /><Line d={through(trace((s) => [250 + s * 18, 100 - 84 * sin(a + 0.6669 - s * 0.9)], 0, 7.4, 90))} color={GOOD} /></>}<Line d={through(trace((s) => [250 + s * 18, 100 - 36 * sin(a - s * 0.9)], 0, 7.4, 90))} color={INK} w={1.5} /><Line d={through(trace((s) => [250 + s * 18, 100 - 60 * sin(a + PI / 3 - s * 0.9)], 0, 7.4, 90))} w={1.5} color={HOT} /></>;
      }}
    </Stage>
  ),
  "what-kind-of-pipe": (p) => (
    <Stage {...p} label="The tones of a pipe on a line: 425 Hz and 595 Hz with nothing between" seconds={3} height={150} answer="Steps of 170: 85·5 and 85·7 → closed, L = 1 m">
      {(t, done) => { const at = (f) => 40 + f * 0.47; const n = done ? floor(t / 0.55) : 0; return <><Line d="M30 100H384" />{[425, 595].map((f) => <g key={f}><Line d={`M${at(f)} 100V44`} color={HOT} w={4} /><Note x={at(f)} y={34} color={INK}>{f}</Note></g>)}{done && [255, 85].slice(0, n).map((f) => <g key={f}><Line d={`M${at(f)} 100V58`} color={GOOD} w={4} /><Note x={at(f)} y={48} color={GOOD}>{f}</Note></g>)}{done && n > 2 && [170, 340, 510].map((f) => <Note key={f} x={at(f)} y={120} size={13}>{f}: no</Note>)}<Note x={376} y={140} at="end" size={13}>Hz</Note></>; }}
    </Stage>
  ),
  "a-whistle-on-a-string": (p) => (
    <Stage {...p} label="A whistle of 680 Hz goes round in a circle at 17 m/s. A listener stands far away." seconds={5} live height={206} answer="680·340/323 − 680·340/357 = 68 Hz">
      {(t, done) => {
        const w = 2.5;
        const at = (s) => [110 + 70 * cos(w * s), 104 - 70 * sin(w * s)];
        const [x, y] = at(t);
        const v = cos(w * t);
        return <><circle cx="110" cy="104" r="70" stroke={SOFT} strokeWidth="1.6" strokeDasharray="4 5" /><Line d={`M110 104L${x} ${y}`} color={INK} w={1.6} />{range(12).map((i) => { const born = t - 0.28 * i - (t % 0.28); const r = (t - born) * 95; return born > -3 && r < 300 && <circle key={i} cx={at(born)[0]} cy={at(born)[1]} r={max(0, r)} stroke={HOT} strokeWidth="1.3" strokeOpacity={max(0.05, 0.7 - r / 330)} />; })}<Dot x={x} y={y} r={7} color={HOT} /><circle cx="352" cy="96" r="8" fill={INK} /><Line d="M352 104V140M342 118H362" color={INK} />{done && <Note x={352} y={166} color={GOOD}>{(680 * 340 / (340 + 17 * v)).toFixed(0)} Hz</Note>}</>;
      }}
    </Stage>
  ),
  "the-train-goes-by": (p) => (
    <Stage {...p} label="A train whistles while it passes a person at the track" seconds={5} live height={170} answer="(340 − v)/(340 + v) = 8/9, so v = 20 m/s">
      {(t) => {
        const x = -10 + t * 84;
        return <><Line d="M10 126H390" w={2.6} />{range(9).map((i) => { const born = (floor(t / 0.35) - i) * 0.35; const r = (t - born) * 170; return born >= 0 && <circle key={i} cx={-10 + born * 84 + 34} cy="96" r={r} stroke={HOT} strokeWidth="1.3" strokeOpacity={max(0, 0.7 - r / 260)} />; })}<g transform={`translate(${x} 126)`}><path d="M-40 -8V-38H16L34 -20V-8Z" stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" /><circle cx="-26" cy="-6" r="6" stroke={INK} strokeWidth="2" fill="var(--stage)" /><circle cx="18" cy="-6" r="6" stroke={INK} strokeWidth="2" fill="var(--stage)" /></g><g><circle cx="200" cy="143" r="5" fill={INK} /><Line d="M200 148V160M194 170L200 160L206 170M192 154H208" color={INK} /></g></>;
      }}
    </Stage>
  ),
  "halfway-out": (p) => (
    <Stage {...p} label="A body halfway between the middle and its turning point" seconds={3} height={186} answer="P 3/4 · Q √3/2 · R 1/2 · S 1/12">
      {(t, done) => {
        const x = done ? min(0.5, sin(min(PI / 6, t * 0.2))) : 0.5;
        const at = (v) => 200 + v * 130;
        return <><Line d={wave((u) => 30 + 96 * ((u - 200) / 130) ** 2, 70, 330)} color={LINE} /><Line d="M70 126H330" color={SOFT} /><Ball x={at(x)} y={30 + 96 * x * x - 9} r={8} />{done && <><Line d={`M${at(x)} 126V${30 + 96 * x * x}`} color={SOFT} dash /><Note x={at(0.5) + 12} y={24} at="start" color={GOOD} size={13}>¾ of it is motion</Note></>}{[[0, "0"], [0.5, "A/2"], [1, "A"], [-1, "−A"]].map(([v, words]) => <Note key={words} x={at(v)} y={146} size={13}>{words}</Note>)}</>;
      }}
    </Stage>
  ),
  "silence-in-front-of-a-loudspeaker": (p) => (
    <Stage {...p} label="Two loudspeakers 3 m apart. A listener stands 4 m straight in front of one of them." seconds={4} height={196} answer="5 m − 4 m = λ/2, so λ = 2 m: 170 Hz">
      {(t, done) => {
        const [A, B, L] = [[72, 160], [72, 40], [232, 160]];
        const ray = ([x1, y1], [x2, y2], k) => { const n = Math.hypot(x2 - x1, y2 - y1); const [ux, uy] = [(x2 - x1) / n, (y2 - y1) / n]; return through(trace((s) => { const q = 9 * sin((s / k) * TAU - t * 5); return [x1 + ux * s - uy * q, y1 + uy * s + ux * q]; }, 0, n, 160)); };
        return <>{[A, B].map(([x, y]) => <g key={y}><path d={`M${x - 22} ${y - 9}h10l12 -9v36l-12 -9h-10z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /></g>)}{done ? <><Line d={ray(A, L, 80)} /><Line d={ray(B, L, 80)} color={HOT} /></> : <><Line d="M72 160H232" dash /><Line d="M72 40L232 160" color={HOT} dash /></>}<circle cx={L[0] + 8} cy={L[1] - 4} r="8" fill={INK} /><Size from={[26, 160]} to={[26, 40]} gap={-9}>3 m</Size><Note x={152} y={186} size={13}>4 m</Note><Note x={170} y={86} at="start" color={done ? GOOD : undefined} size={13}>{done ? "5 m = 2½ waves" : ""}</Note>{done && <Note x={256} y={161} at="start" color={GOOD} size={13}>4 m = 2 waves</Note>}</>;
      }}
    </Stage>
  ),
  "where-the-air-really-ends": (p) => (
    <Stage {...p} label="A tuning fork over a tube with water: loud at 16 cm of air and again at 50 cm" seconds={4} live height={212} answer="λ/2 = 34 cm: 17 − 16 = 1 cm">
      {(t, done) => {
        const c = cos(t * 7);
        return [[120, 16], [280, 50]].map(([x, cm]) => {
          const [top, k] = [32, 3.1];
          const low = top + cm * k;
          const L = (cm + 1) * k;
          return <g key={cm}><Line d={`M${x - 17} ${top}V204H${x + 17}V${top}`} w={2.4} /><rect x={x - 16} y={low} width="32" height={203 - low} fill={HOT} fillOpacity="0.18" /><Line d={`M${x - 16} ${low}h32`} color={HOT} />{[1, -1].map((s) => <Line key={s} d={through(trace((y) => [x + s * 12 * c * sin(((low - y) / L) * (cm < 20 ? PI / 2 : 1.5 * PI)), y], top - k, low, 50))} color={s > 0 ? INK : SOFT} w={1.6} />)}<Note x={x + 26} y={(top + low) / 2 + 5} at="start" size={13}>{cm} cm</Note>{done && <Note x={x} y={18} color={GOOD} size={13}>+1 cm</Note>}</g>;
        });
      }}
    </Stage>
  ),
  "at-the-closed-end": (p) => (
    <Stage {...p} label="The air in an organ pipe that is closed on the left" seconds={4} live height={150} answer="Both true: no motion, but the largest change of pressure">
      {(t, done) => {
        const c = cos(t * 5);
        return <><Line d="M340 40H60V104H340" w={3} />{range(38).map((i) => range(4).map((k) => { const x0 = 64 + i * 7.2; const x = x0 + 13 * c * sin(((x0 - 60) / 280) * (PI / 2)); return x < 352 && <Dot key={`${i} ${k}`} x={x} y={50 + k * 15} r={1.8} color={i < 6 && done ? GOOD : HOT} />; }))}<Note x={60} y={130} size={13}>closed end</Note><Note x={340} y={130} size={13}>open end</Note></>;
      }}
    </Stage>
  ),
  "the-lower-half-falls-off": (p) => (
    <Stage {...p} label="Two blocks of 1 kg on a spring of 100 N/m. The lower one comes loose." seconds={5} height={212} answer="All four: 10 cm up and down about the new rest place">
      {(t, done) => {
        const s = done ? 1 - cos(t * 2.8) : 0;
        const y = 116 - 26 * s;
        const fall = done ? 130 * t * t : 0;
        return <><Wall x={180} y={14} w={90} /><Spring from={[180, 14]} to={[180, y]} coils={8} /><Block x={180} y={y + 16} w={46} h={32}>1 kg</Block>{fall < 90 && <Block x={180} y={150 + fall + (done ? 0 : 14)} w={46} h={32}>1 kg</Block>}{done && <><Line d="M110 90H250" color={GOOD} dash /><Note x={260} y={95} at="start" size={13} color={GOOD}>rest place now</Note><Line d="M110 64H250M110 116H250" color={SOFT} dash /><Note x={260} y={69} at="start" size={13}>spring not stretched</Note></>}</>;
      }}
    </Stage>
  ),
  "a-wall-in-the-way": (p) => (
    <Stage {...p} label="A pendulum is let go. On the other side a wall stops it at half of the angle." seconds={5} height={200} answer="2·(T/4 + T/12) = 2T/3 = 2 s">
      {(t, done) => {
        const s = done ? min(2, t * 0.42) : 0;
        const u = s < 1 ? s : 2 - s;
        const a = 0.44 * cos((u * TAU) / 3);
        return <><Wall x={200} y={20} w={90} /><Line d="M200 20V186" color={SOFT} dash /><Wall x={200 - 150 * sin(0.22) - 10} y={150} w={64} side="left" /><Bob x={200} y={20} L={150} a={a} /><Line d={`M200 20L${200 + 150 * sin(0.44)} ${20 + 150 * cos(0.44)}`} color={SOFT} dash /><Note x={292} y={150} size={13}>θ</Note><Note x={134} y={150} at="end" size={13}>θ/2</Note>{done && <Note x={330} y={50} color={GOOD}>{s.toFixed(1)} s</Note>}</>;
      }}
    </Stage>
  ),
  "hard-on-one-side-soft-on-the-other": (p) => (
    <Stage {...p} label="A block between two springs, 25 N/m on the left and 100 N/m on the right" seconds={5} height={140} answer="π/10 + π/5 = 0.942 s">
      {(t, done) => {
        const T = 0.3 * PI;
        const u = (t * 0.45) % T;
        const x = !done ? 0 : u < PI / 10 ? 34 * sin(10 * u) : -68 * sin(5 * (u - PI / 10));
        const at = 200 + x;
        return <><Floor y={106} from={30} to={370} /><Wall x={30} y={78} w={54} side="left" /><Wall x={370} y={78} w={54} side="right" /><Spring from={[30, 86]} to={[min(180, at - 20), 86]} coils={8} color={x < 0 ? HOT : LINE} /><Spring from={[max(220, at + 20), 86]} to={[370, 86]} coils={11} color={x > 0 ? HOT : LINE} /><Block x={at} y={87} w={40} h={34}>1 kg</Block><Note x={104} y={62} size={13}>25 N/m</Note><Note x={296} y={62} size={13}>100 N/m</Note></>;
      }}
    </Stage>
  ),
  "from-the-thin-rope-to-the-thick-one": (p) => (
    <Stage {...p} label="A pulse on a thin rope runs towards the joint with a rope that is four times as heavy per metre" seconds={3.6} height={130} answer="1/9 of the energy comes back, 8/9 = 88.9 % goes on">
      {(t, done) => {
        const s = done ? t : 0.35;
        const c = 110;
        const g = (x, x0, w) => exp(-(((x - x0) / w) ** 2));
        const x0 = 20 + c * s;
        const left = (x) => 70 - 34 * g(x, x0, 14) + (34 / 3) * g(x, 400 - x0, 14);
        const right = (x) => 70 - 34 * (2 / 3) * g(x, 200 + (x0 - 200) / 2, 7);
        return <><Line d={wave(left, 16, 200)} color={HOT} w={2} /><Line d={wave(right, 200, 384)} color={HOT} w={5} /><Dot x={200} y={left(200)} r={4} /><Note x={100} y={112} size={13}>thin</Note><Note x={300} y={112} size={13}>4 times as heavy</Note>{done && t > 2.8 && <><Note x={100} y={30} color={GOOD}>1/9</Note><Note x={300} y={30} color={GOOD}>8/9</Note></>}</>;
      }}
    </Stage>
  ),
  "a-string-that-stands-and-swings": (p) => (
    <Plot {...p} label="The string y = 4 sin(πx/15) cos(96πt)" x={[0, 30]} y={[-4, 4]} names={["x (cm)", "y (cm)"]} xt={[[5, "5"], [15, "15"], [30, "30"]]} yt={[-4, 4]} box={[50, 26, 340, 150]} height={180} seconds={5} live answer="B and C: nodes 15 cm apart, up to 2√3 cm at x = 5" run={() => 0}>
      {(at, now, done) => { const c = cos((now / 30) * 20); return <><Line d={through(trace((x) => at([x, 4 * sin((PI * x) / 15) * c]), 0, 30, 90))} color={HOT} w={2.6} /><Line d={through(trace((x) => at([x, 4 * abs(sin((PI * x) / 15))]), 0, 30, 90))} color={SOFT} dash />{[5, 20].map((x) => <Dot key={x} x={at([x, 0])[0]} y={at([x, 4 * sin((PI * x) / 15) * c])[1]} r={5} color={done ? GOOD : INK} />)}<Note x={at([20, 0])[0]} y={at([20, 0])[1] + 18} size={13}>20</Note></>; }}
    </Plot>
  ),
  "the-sound-from-above": (p) => (
    <Stage {...p} label="A plane flies level at half of the speed of sound over a person on the ground" seconds={4} height={196} answer="The sound left at 60°: 600/(1 − ½·½) = 800 Hz">
      {(t, done) => {
        const [y, h] = [40, 130];
        const back = h / sqrt(3);
        const s = done ? min(1, t / 3.2) : 1;
        const x = done ? mix(200 - back, 200, s) : 200;
        return <><Line d="M20 184H380" w={2.4} />{done && <><Line d={`M${200 - back} ${y}H200`} color={SOFT} dash /><Line d={`M${200 - back} ${y}L${mix(200 - back, 200, s)} ${mix(y, y + h, s)}`} color={GOOD} /><Dot x={200 - back} y={y} r={4} color={GOOD} /><circle cx={200 - back} cy={y} r={2 * back * s} stroke={HOT} strokeWidth="1.3" strokeOpacity="0.4" /></>}<path d={`M${x + 26} ${y}L${x + 14} ${y - 6}H${x - 14}L${x - 24} ${y - 16}V${y}L${x - 14} ${y + 5}H${x + 16}ZM${x + 2} ${y}L${x - 8} ${y + 14}`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><circle cx="200" cy="153" r="5" fill={INK} /><Line d="M200 158V172M194 184L200 172L206 184M192 165H208" color={INK} />{!done && <Line d="M200 54V146" color={SOFT} dash />}{!done && <Force at={[232, 38]} dir={0} len={44}>v/2</Force>}</>;
      }}
    </Stage>
  ),
  "a-ball-in-a-bowl": (p) => (
    <Stage {...p} label="A ball with a radius of 10 cm rolls to and fro at the bottom of a bowl with a radius of 80 cm" seconds={4} live height={170} answer="T = 2π√(7·0.7/(5·10)) = 1.97 s">
      {(t) => {
        const [R, r] = [150, 19];
        const a = 0.42 * cos((t * TAU) / 1.97);
        const [x, y] = [200 + (R - r) * sin(a), 2 + (R - r) * cos(a)];
        return <><Line d={through(trace((b) => [200 + R * sin(b), 2 + R * cos(b)], -1.15, 1.15))} w={3} /><Wheel x={x} y={y} r={r} turn={((-a * (R - r)) / r) * (180 / PI)} color={HOT} fill="var(--bg-tertiary)" /><Note x={200} y={30} size={13}>R = 80 cm</Note><Dot x={200} y={2} r={3} color={LINE} /></>;
      }}
    </Stage>
  ),
  "a-crane-without-a-swing": (p) => (
    <Stage {...p} label="A load on a rope of 2.5 m hangs from the trolley of a crane, which starts to move" seconds={5} height={190} answer="One whole swing: 2π√(2.5/10) = 3.14 s">
      {(t, done) => {
        const now = done ? t * 0.9 : 0;
        const T = 3.14;
        const a = now < T ? -0.2 * (1 - cos(2 * now)) : 0;
        const x = 60 + (now < T ? 15 * now * now : 15 * T * T + 30 * T * (now - T)) * 0.86;
        return <><Line d="M20 34H384M20 26H384" w={2} /><rect x={x - 20} y="34" width="40" height="14" rx="3" stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Line d={`M${x} 48L${x + 110 * sin(a)} ${48 + 110 * cos(a)}`} color={INK} /><Block x={x + 118 * sin(a)} y={48 + 118 * cos(a)} w={34} h={26} />{done ? <Note x={60} y={180} color={GOOD}>{min(T, now).toFixed(2)} s</Note> : <><Force at={[84, 41]} dir={0} len={44} /><Note x={74} y={104} at="start" size={13}>2.5 m</Note></>}</>;
      }}
    </Stage>
  ),
  "stopped-by-friction": (p) => (
    <Stage {...p} label="A block of 1 kg on a rough floor, fixed to a spring that is stretched by 15 cm" seconds={6} height={150} answer="15 → −11 → 7 → −3 → −1: 26 + 18 + 10 + 2 = 56 cm">
      {(t, done) => {
        const s = done ? t * 0.74 : 0;
        const i = min(3, floor(s));
        const u = min(1, s - i);
        const x = s >= 4 ? -1 : mix(TURNS[i], TURNS[i + 1], (1 - cos(PI * u)) / 2);
        const at = (cm) => 230 + cm * 8;
        return <><Floor y={104} from={30} /><Wall x={30} y={74} w={60} side="left" /><Spring from={[30, 84]} to={[at(x) - 18, 84]} coils={10} /><Block x={at(x)} y={86} w={36} h={32}>1</Block>{[0, ...(done ? TURNS.slice(0, floor(s) + 1) : [15])].map((v, k) => <g key={k}><Line d={`M${at(v)} 104v8`} color={k && done ? GOOD : LINE} /><Note x={at(v) + (v === -3 ? -8 : v === -1 ? 0 : 0)} y={v === -1 ? 142 : 128} size={13} color={k && done ? GOOD : undefined}>{String(v).replace("-", "−")}</Note></g>)}<Note x={330} y={40} size={13}>μ = 0.2</Note></>;
      }}
    </Stage>
  ),
  "two-pulses-meet": (p) => (
    <Stage {...p} label="A string with a pulse upwards on the left that runs to the right, and an equal pulse downwards on the right that runs to the left" seconds={4} height={150} answer="Flat, but fastest: all of 2W is energy of motion">
      {(t, done) => {
        const s = done ? 110 - 220 * clamp(t / 3.8) : 110;
        const g = (x, x0) => exp(-(((x - x0) / 20) ** 2));
        const f = (x) => 76 - 44 * g(x, 200 - s) + 44 * g(x, 200 + s);
        const flat = abs(s) < 12;
        return <><Line d={wave(f, 16, 384, 180)} color={flat ? GOOD : HOT} w={3} />{done && abs(s) < 40 && range(9).map((i) => { const x = 160 + i * 10; const v = -((x - 200) / 20) * g(x, 200) * 60; return abs(v) > 4 && <Force key={i} at={[x, f(x)]} dir={v > 0 ? 90 : -90} len={abs(v)} color={INK} w={1.6} />; })}{!done && <><Force at={[70, 112]} dir={0} len={46} color={INK} /><Force at={[330, 40]} dir={180} len={46} color={INK} /></>}</>;
      }}
    </Stage>
  ),
};
