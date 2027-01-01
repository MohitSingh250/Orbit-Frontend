import { Glass } from "../chem";
import { Floor, Line, Note } from "../kit";
import { Angle, Bob, Clock, Rod, Size, Thermometer } from "../things";
import { Lens, Screen, Source, Thing } from "../light";
import { Circuit } from "../circuit";
import { Stack } from "../quanta";
import { Plot, Rows, Stage } from "../stage";
import { GOOD, HOT, INK, LINE, SOFT, clamp, mix, rad, range, soft, through, trace } from "../math";

const { sin, cos, asin, PI, exp, min, max } = Math;
/** A metre bridge: two resistors in the gaps, the wire of 100 cm under them and the needle at `at` cm. */
const bridge = (left, right, at, { y = 40, color = HOT, words, extra } = {}) => (
  <g>
    <Line d={`M40 ${y + 74}V${y}H360V${y + 74}`} /><Line d={`M40 ${y + 74}H360`} color={INK} w={3} />
    {[[110, left], [290, right]].map(([x, name]) => <g key={x}><rect x={x - 34} y={y - 13} width="68" height="26" rx="4" stroke={LINE} strokeWidth="2" fill="var(--bg-tertiary)" /><Note x={x} y={y + 5} color={INK} size={13}>{name}</Note></g>)}
    {range(11).map((i) => <Line key={i} d={`M${40 + i * 32} ${y + 74}v${i % 5 ? 5 : 9}`} color={LINE} w={1.4} />)}
    {at !== undefined && <><Line d={`M200 ${y}L${40 + at * 3.2} ${y + 71}`} color={color} /><circle cx={mix(200, 40 + at * 3.2, 0.42)} cy={y + 30} r="11" stroke={color} strokeWidth="2" fill="var(--stage)" /><Note x={mix(200, 40 + at * 3.2, 0.42)} y={y + 34} size={12} color={color}>G</Note><Note x={40 + at * 3.2} y={y + 98} color={color} size={13}>{words ?? `${at} cm`}</Note></>}
    {extra}
  </g>
);
/** A tube over water with a standing wave: the air column is `L` cm long, `e` cm of the wave stand outside, `n` quarter waves. */
const tube = (x, L, e, n, k, t, done, words) => {
  const top = 26;
  const deep = top + L * k;
  const bow = (y) => 15 * cos(((y - (top - e * k)) / ((L + e) * k)) * n * (PI / 2));
  return <g key={x}><rect x={x - 17} y={deep} width="34" height={190 - deep} fill={HOT} fillOpacity="0.2" /><Line d={`M${x - 18} ${top}V190H${x + 18}V${top}`} color={LINE} w={2.2} /><Line d={`M${x - 17} ${deep}H${x + 17}`} color={HOT} /><path d={`M${x - 9} 2V12M${x + 9} 2V12M${x - 9} 12Q${x} 18 ${x + 9} 12`} stroke={INK} strokeWidth="2.6" />{[1, -1].map((s) => <Line key={s} d={through(trace((y) => [x + s * bow(y) * (done ? 1 : cos(t * 7)), y], top - (done ? e * k : 0), deep, 40))} color={done ? GOOD : SOFT} w={1.6} />)}<Note x={x + 26} y={(top + deep) / 2 + 5} at="start" size={13}>{words}</Note></g>;
};
const forty = (() => { const r = Math.atan(0.8660254 / (sin(rad(60)) / sin(rad(40)) + 0.5)); return sin(rad(40)) / sin(r); })();
/** How far a prism with an angle of 60° turns light that comes in at `i` degrees. */
const turn = (i) => { const r = asin(sin(rad(i)) / forty); const out = forty * sin(rad(60) - r); return out > 1 ? NaN : i + (asin(out) * 180) / PI - 60; };

export default {
  "why-twenty-swings": (p) => (
    <Stage {...p} label="A pendulum swings beside a stopwatch" seconds={8} live height={190} answer="0.2 s of error in 20 swings: 0.01 s in one">
      {(t, done) => <><Line d="M70 20H170" /><Bob x={120} y={20} L={124} a={0.32 * cos(t * 2.8)} /><Clock x={270} y={84} r={40} t={t} round={8} /><Line d="M270 44V34M262 34H278" color={LINE} w={3} /><Note x={270} y={150} color={done ? GOOD : INK}>{done ? "0.2 s ÷ 20" : "20 swings"}</Note></>}
    </Stage>
  ),
  "length-of-the-empty-spring": (p) => (
    <Plot {...p} label="The length of the spring against the mass on it" x={[0, 300]} y={[0, 18]} names={["g", "cm"]} xt={[100, 250]} yt={p.done ? [10, 12, 15] : [12, 15]} drop={[[100, 12], [250, 15]]} dots={[[100, 12], [250, 15]]} answer="2 cm for 100 g: 12 − 2 = 10 cm" then={{ curves: [[(m) => 10 + m * 0.02, { to: 290 }]], dots: [[0, 10, "", 0, 0, "start", GOOD]] }} />
  ),
  "where-the-line-meets-the-axes": (p) => (
    <Plot {...p} label="1/v against 1/u for a lens: a straight line that meets both axes at 5 per metre" x={[0, 6.4]} y={[0, 6]} names={["1/u", "1/v"]} xt={[5]} yt={[5]} curves={[[(x) => 5 - x, { to: 5 }]]} dots={[[0, 5], [5, 0]]} answer="1/u + 1/v = 1/f = 5 per m, so f = 20 cm" then={{ dots: [[0, 5, "1/f", 12, -4, "start", GOOD], [5, 0, "1/f", 8, -10, "start", GOOD]] }} />
  ),
  "a-little-longer-than-the-tube": (p) => (
    <Stage {...p} label="A tuning fork over a tube: the two loud air columns" seconds={5} live height={200} answer="λ/2 = 34 cm, λ/4 = 17 cm: 1 cm outside">
      {(t, done) => <>{tube(110, 16, 1, 1, 2.9, t, done, "16.0 cm")}{tube(250, 50, 1, 3, 2.9, t, done, "50.0 cm")}</>}
    </Stage>
  ),
  "change-places": (p) => (
    <Stage {...p} label="A metre bridge with 6 ohm and X in its gaps" seconds={4} height={176} answer="60 cm and 40 cm: X = 6·40/60 = 4 Ω">
      {(t, done) => { const late = done && t > 2; return done ? <>{bridge(late ? "X" : "6 Ω", late ? "6 Ω" : "X", late ? mix(60, 40, soft(clamp((t - 2) / 1.4))) : 60, { color: GOOD, words: t > 3.4 ? "40 cm" : late ? "" : "60 cm" })}{late && <Line d="M232 116V126" color={SOFT} w={3} />}</> : bridge("6 Ω", "X", 56, { words: "?" }); }}
    </Stage>
  ),
  "half-the-swing-of-the-needle": (p) => (
    <Stage {...p} label="A galvanometer in series with 5000 ohm, and a shunt of 100 ohm beside it" seconds={5} height={196} answer="G = 5000·100/(5000 − 100) = 102 Ω">
      {(t, done) => { const shut = done && t > 1.6; return <Circuit t={t} wires="M50 44H230V160H50ZM230 44H330V160H230" parts={[["B|", 50, 102, ""], ["R", 140, 44, "5000 Ω"], ["M|<", 230, 102, "", { in: "G" }], ["S", 280, 44, "", { shut }], ["R|", 330, 102, "100 Ω"]]} nodes={[[230, 44, done ? (shut ? "15" : "30") : "", -2, -14, done ? GOOD : INK], [230, 160]]} flows={done ? [[[[50, 96], [50, 44], [230, 44], [230, 160], [50, 160], [50, 108]], 1.2]].concat(shut ? [[[[230, 44], [330, 44], [330, 160], [230, 160]], 1.2]] : []) : []} />; }}
    </Stage>
  ),
  "where-both-are-equal": (p) => (
    <Plot {...p} label="Image distance against object distance of a lens. The curve passes through the point where both are 30 cm" x={[0, 78]} y={[0, 64]} names={["u in cm", "v in cm"]} xt={[15, 30, 45, 60]} yt={[15, 30, 45]} curves={[[(u) => (15 * u) / (u - 15), { from: 19.8, to: 74 }]]} drop={[[30, 30]]} dots={[[30, 30]]} answer="Both are 2f: f = 15 cm" then={{ dots: [[30, 30, "2f, 2f", 12, -6, "start", GOOD]] }} />
  ),
  "forgot-half-of-the-ball": (p) => (
    <Plot {...p} label="T² against the length of the thread" x={[-12, 100]} y={[0, 4.4]} zero={[0, 0]} names={["thread", "T²"]} xt={[]} yt={[]} answer="T² = (4π²/g)(l + r): the line starts at −r" then={{ curves: [[(l) => 0.0403 * (l + 8), { from: -8, to: 94 }], [(l) => 0.0403 * l, { from: 0, to: 94, color: SOFT, dash: true }]], dots: [[-8, 0, "−r", 0, 20, "middle", GOOD]] }}>
      {(at, now, done) => !done && <><Line d="M160 36H240" /><Line d="M200 36V120" color={INK} /><circle cx="200" cy="136" r="16" stroke={HOT} strokeWidth="2" fill="var(--bg-tertiary)" /><Size from={[178, 120]} to={[178, 36]} gap={8}>thread</Size><Size from={[230, 136]} to={[230, 120]} gap={-8}>r</Size></>}
    </Plot>
  ),
  "hot-metal-cool-water": (p) => (
    <Stage {...p} label="A piece of metal of 100 °C is put into water of 20 °C" seconds={4.4} height={196} answer="160·4.2·5 = 100·c·75: c = 448 J/(kg K)">
      {(t, done) => { const drop = done ? clamp(t / 1) : 0; const s = done ? 1 - exp(-max(0, t - 1) * 1.4) : 0; const T = 20 + 5 * s; const M = 100 - 75 * s; return <><Glass x={180} y={176} w={150} h={116} level={0.62} color={LINE} deep={0.14} /><rect x="162" y={mix(12, 134, soft(drop))} width="36" height="36" rx="3" fill={HOT} fillOpacity={0.15 + 0.75 * ((M - 25) / 75)} stroke={HOT} strokeWidth="2" /><Note x={210} y={mix(35, 157, soft(drop))} at="start" color={HOT} size={13}>{Math.round(M)} °C</Note><Thermometer x={296} y={176} h={140} level={(T - 10) / 24} color={done ? GOOD : INK}>{T.toFixed(0)} °C</Thermometer><Note x={96} y={130} at="end" size={13}>150 g</Note></>; }}
    </Stage>
  ),
  "a-slope-with-a-meaning": (p) => (
    <Plot {...p} label="The extension of a wire against the load: a straight line with 0.8 mm at 4 kg" x={[0, 6]} y={[0, 1.4]} names={["kg", "mm"]} xt={[1, 2, 3, 4, 5]} yt={[0.4, 0.8]} curves={[[(m) => 0.2 * m]]} answer="40 N·2 m/(0.5 mm²·0.8 mm) = 2·10¹¹ N/m²" then={{ drop: [[4, 0.8]], dots: [[4, 0.8, "", 0, 0, "start", GOOD]] }} />
  ),
  "small-ball-large-ball": (p) => (
    <Stage {...p} label="Two steel balls sink through 20 cm of glycerine" seconds={5} height={200} answer="v ~ r²: four times as fast, 2.5 s">
      {(t, done) => { const now = done ? t * 2.1 : 0; return <>{[130, 270].map((x) => <g key={x}><rect x={x - 34} y="30" width="68" height="160" fill={HOT} fillOpacity="0.12" /><Line d={`M${x - 34} 14V190H${x + 34}V14`} w={2.4} /><Line d={`M${x - 34} 48h16M${x - 34} 168h16`} color={INK} /></g>)}<circle cx="130" cy={48 + 120 * min(1, now / 10)} r="6" fill={HOT} /><circle cx="270" cy={48 + 120 * min(1, now / 2.5)} r="12" fill={done && now >= 2.5 ? GOOD : HOT} /><Size from={[74, 168]} to={[74, 48]} gap={8}>20 cm</Size><Note x={200} y={112} color={INK}>{done ? `${min(10, now).toFixed(1)} s` : "10 s"}</Note>{done && now >= 2.5 && <Note x={324} y={172} at="start" color={GOOD}>2.5 s</Note>}</>; }}
    </Stage>
  ),
  "the-leaning-tube": (p) => (
    <Stage {...p} label="A thin tube leans by 60 degrees from the vertical, the water in it is 5.6 cm long" height={190} answer="h = 5.6·cos 60° = 2.8 cm: σ = hρgr/2 = 70 mN/m">
      {(t, done) => { const a = rad(60); const [x, y] = [120, 150]; const L = 168; const end = [x + L * sin(a), y - L * cos(a)]; const far = [x + 230 * sin(a), y - 230 * cos(a)]; return <><rect x="30" y={y} width="340" height="32" fill={HOT} fillOpacity="0.16" /><Line d={`M30 ${y}H370`} color={HOT} /><Line d={`M${x} ${y - 124}V${y}`} color={SOFT} dash /><Angle at={[x, y]} from={30} to={90} r={34}>60°</Angle><Line d={`M${x - 14} ${y + 8}L${far.join(" ")}`} color={LINE} w={13} strokeLinecap="butt" /><Line d={`M${x - 14} ${y + 8}L${far.join(" ")}`} color="var(--stage)" w={9} strokeLinecap="butt" /><Line d={`M${x - 14} ${y + 8}L${end.join(" ")}`} color={HOT} w={9} strokeLinecap="butt" opacity="0.75" /><Size from={[x, y]} to={end} gap={18}>5.6 cm</Size>{done && <Size from={[end[0] + 16, y]} to={[end[0] + 16, end[1]]} gap={-8} color={GOOD}>2.8 cm</Size>}</>; }}
    </Stage>
  ),
  "two-sharp-pictures": (p) => (
    <Stage {...p} label="A lamp and a screen 100 cm apart with a lens between them" seconds={4.4} height={176} answer="u = 30, v = 70: f = 21 cm">
      {(t, done) => { const k = 3.3; const X = (c) => 34 + c * k; const s = done ? soft(clamp((t - 1.6) / 1.6)) : 0; const u = done ? mix(30, 70, s) : 44; const sharp = done && (s === 0 || s === 1); const v = (21 * u) / (u - 21); return <><Line d={`M${X(0)} 84H${X(100)}`} color={SOFT} dash /><Source x={X(0)} y={84} /><Screen x={X(100)} y={84} h={56} /><Lens x={X(u)} y={84} h={44} w={8} />{done && [-1, 1].map((q) => <Line key={q} d={`M${X(0)} 84L${X(u)} ${84 + 36 * q}L${X(100)} ${84 + 36 * q * (1 - (100 - u) / v)}`} color={sharp ? GOOD : HOT} w={1.6} />)}{done && [30, 70].map((c) => <Line key={c} d={`M${X(c)} 132v10`} color={GOOD} />)}<Size from={[X(0), 160]} to={[X(100), 160]} gap={-3}>100 cm</Size>{done && <><Note x={X(30)} y={24} color={GOOD}>30</Note><Note x={X(70)} y={24} color={GOOD}>70</Note></>}</>; }}
    </Stage>
  ),
  "the-same-turn-twice": (p) => (
    <Plot {...p} label="How far a prism turns the light against the angle of entry" x={[30, 82]} y={[36, 48]} zero={[30, 36]} names={["entry", "turned"]} xt={p.done ? [[40, "40°"], [60, "60°"]] : [[40, "40°"]]} yt={[[40, "40°"]]} dots={[[40, 40]]} answer="It leaves at 60 + 40 − 40 = 60°: the way back" then={{ curves: [[turn, { from: 33, to: 78 }]], drop: [[60, 40], [40, 40]], dots: [[60, 40, "", 0, 0, "start", GOOD]] }} />
  ),
  "a-stone-on-a-scale": (p) => (
    <Stage {...p} label="A metre scale balances: a stone 20 cm to the left, 100 g at 30 cm to the right" seconds={4} height={196} answer="150 g in air, 90 g in water: 150/60 = 2.5">
      {(t, done) => { const s = done ? soft(clamp(t / 3)) : 0; const k = 4.6; const at = mix(30, 18, s); const y = 48; return <><Rod from={[200 - 38 * k, y]} to={[200 + 38 * k, y]} w={9} /><path d={`M200 ${y + 5}l-10 18h20Z`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)" /><Line d={`M${200 - 20 * k} ${y + 5}V108`} color={INK} /><path d={`M${200 - 20 * k - 18} 112l10 -6l18 1l9 12l-6 14l-20 2l-12 -10Z`} fill={LINE} stroke={INK} strokeWidth="1.6" />{done && <><rect x={200 - 20 * k - 38} y={mix(190, 92, s)} width="76" height={190 - mix(190, 92, s)} fill={HOT} fillOpacity="0.2" /><Line d={`M${200 - 20 * k - 38} 86V190H${200 - 20 * k + 38}V86`} color={LINE} w={2.2} /></>}<Line d={`M${200 + at * k} ${y + 5}V104`} color={INK} /><rect x={200 + at * k - 17} y="104" width="34" height="24" rx="3" fill={HOT} /><Note x={200 + at * k} y={146} color={HOT} size={13}>100 g</Note><Size from={[200 - 20 * k, 26]} to={[200, 26]}>20 cm</Size><Size from={[200, 26]} to={[200 + at * k, 26]} color={done ? GOOD : LINE}>{s === 1 ? "18 cm" : s ? "" : "30 cm"}</Size></>; }}
    </Stage>
  ),
  "four-tricks": (p) => (
    <Stage {...p} label="Four steps of experiments and the mistakes that they remove" height={176} answer="P-3, Q-1, R-4, S-2">
      {(t, done) => <Rows x={[26, 214]} y={44} step={34} size={13} rows={[["exchange the resistors", "ends of the wire"], ["turn one way only", "play in the screw"], ["two loud lengths", "wave above the tube"], ["lid and wool", "heat to the room"]].map(([a, b]) => [a, done ? b : "?"])} />}
    </Stage>
  ),
  "where-does-the-voltmeter-go": (p) => (
    <Stage {...p} label="Two ways to join an ammeter and a voltmeter to a resistor" height={186} answer="R in parallel with V: too small. R + A: too large">
      {(t, done) => <>{[[20, true], [212, false]].map(([x, near]) => <g key={x}><Circuit wires={`M${x} 104H${x + 168}M${near ? x + 78 : x + 16} 104V44H${x + 152}V104`} parts={[["M", x + 46, 104, "", { in: "A" }], ["R", x + 114, 104, ""], ["M", near ? x + 115 : x + 84, 44, "", { in: "V" }]]} nodes={[[near ? x + 78 : x + 16, 104], [x + 152, 104]]} /><Note x={x + 84} y={150} color={done ? (near ? GOOD : HOT) : INK} size={13}>{done ? (near ? "for a small R" : "for a large R") : near ? "V across R" : "V across R and A"}</Note>{done && <Note x={x + 84} y={170} size={13}>{near ? "too small" : "too large"}</Note>}</g>)}</>}
    </Stage>
  ),
  "the-voltmeter-drinks-too": (p) => (
    <Stage {...p} label="An ammeter in front of an unknown resistor with a voltmeter of 1000 ohm across it" seconds={5} height={196} answer="55 − 5 = 50 mA: 5 V/50 mA = 100 Ω">
      {(t, done) => <Circuit t={t} wires="M44 44H330V160H44ZM210 44V160" parts={[["B|", 44, 102, ""], ["M", 126, 44, "55 mA", { in: "A" }], ["R|<", 210, 102, done ? "50 mA" : "R = ?", { color: done ? GOOD : undefined }], ["M|<", 330, 102, done ? "5 mA" : "5.0 V", { in: "V" }]]} nodes={[[210, 44], [210, 160]]} flows={done ? [[[[44, 96], [44, 44], [210, 44]], 1.8], [[[210, 44], [210, 160]], 1.5], [[[210, 44], [330, 44], [330, 160], [210, 160]], 0.3], [[[210, 160], [44, 160], [44, 108]], 1.8]] : []} />}
    </Stage>
  ),
  "where-the-error-comes-from": (p) => (
    <Stage {...p} label="A wire with its diameter, its length and its resistance" height={186} answer="2·2.5 + 0.1 + 1 = 6.1%: the diameter counts twice">
      {(t, done) => done ? <><Stack x={160} y={168} w={64} k={23} parts={[[1, "resistance 1%", LINE], [0.1, "", INK], [2.5, "2.5", HOT], [2.5, "2.5", HOT]]} /><Note x={236} y={90} at="start" color={HOT}>twice the diameter</Note><Note x={236} y={140} at="start" size={13}>length 0.1%</Note></> : <><Line d="M40 92H360" color={INK} w={9} /><Size from={[40, 126]} to={[360, 126]} gap={-6}>(100.0 ± 0.1) cm</Size><Note x={200} y={62} color={HOT}>(0.40 ± 0.01) mm</Note><Note x={200} y={166}>R: ± 1%</Note></>}
    </Stage>
  ),
  "how-many-more-swings": (p) => (
    <Plot {...p} label="The amplitude of a pendulum against the number of swings" x={[0, 185]} y={[0, 11.5]} names={["swings", "cm"]} xt={p.done ? [50, 100, 150] : [50]} yt={p.done ? [5.12, 8, 10] : [5.12, 8, 10]} drop={[[50, 8]]} dots={[[0, 10], [50, 8]]} answer="10·0.8³ = 5.12: three times 50, so 100 more" then={{ curves: [[(n) => 10 * 0.8 ** (n / 50)]], drop: [[100, 6.4], [150, 5.12]], dots: [[100, 6.4, "6.4", 6, -10], [150, 5.12, "", 0, 0, "start", GOOD]] }} />
  ),
  "both-ends-are-wrong": (p) => (
    <Stage {...p} label="A metre bridge whose ends act like 1.5 cm and 2.5 cm more wire" height={186} answer="(22.5 + 1.5)/(77.5 + 2.5) = 0.3: 3 Ω">
      {(t, done) => bridge("X", "10 Ω", 22.5, { words: "22.5 cm", extra: <><Line d="M24 114H40M360 114H384" color={done ? GOOD : HOT} w={6} strokeLinecap="butt" /><Note x={22} y={146} at="start" size={13} color={done ? GOOD : HOT}>+1.5</Note><Note x={390} y={146} at="end" size={13} color={done ? GOOD : HOT}>+2.5</Note>{done && <Note x={220} y={146} color={GOOD}>24 : 80</Note>}</> })}
    </Stage>
  ),
  "what-a-tube-tells-you": (p) => (
    <Stage {...p} label="A fork of 480 Hz over a tube: the two loud air columns" seconds={5} live height={200} answer="λ/2 = 35.4 cm: 340 m/s, next 87.8 cm. A, C, D">
      {(t, done) => <>{tube(110, 17, 0.7, 1, 2.85, t, done, "17.0 cm")}{tube(250, 52.4, 0.7, 3, 2.85, t, done, "52.4 cm")}{done && <Note x={352} y={186} color={GOOD}>λ = 70.8</Note>}</>}
    </Stage>
  ),
  "the-bench-does-not-measure-from-the-glass": (p) => (
    <Stage {...p} label="An optical bench with the object pin, the lens and the image pin" height={176} answer="30.0 cm and 60.0 cm: f = 20 cm">
      {(t, done) => { const [O, L, I] = [40, 146, 358]; return <><Floor y={140} from={20} to={380} /><Line d="M20 80H380" color={SOFT} dash /><Line d={`M${O} 140V80M${L} 140V110M${I} 140V104`} /><Thing x={O} y={104} h={34} /><Lens x={L} y={80} h={34} w={7} /><Thing x={I} y={104} h={-10} color={done ? GOOD : LINE} />{done && <Line d={`M${O} 70L${I} 100`} color={HOT} w={1.4} />}<Size from={[O, 30]} to={[L, 30]} color={done ? GOOD : LINE}>{done ? "29.5 + 0.5" : "reads 29.5"}</Size><Size from={[L, 30]} to={[I, 30]} color={done ? GOOD : LINE}>{done ? "61.0 − 1.0" : "reads 61.0"}</Size></>; }}
    </Stage>
  ),
  "a-race-in-cooling": (p) => (
    <Plot {...p} label="The temperature of water and of the other liquid against the time" x={[0, 18]} y={[44, 62]} zero={[0, 44]} names={["min", "°C"]} xt={[7, 15]} yt={[50, 60]} drop={[[7, 50], [15, 50]]} dots={[[0, 60], [7, 50, "liquid", -8, 16, "end"], [15, 50, "water", 0, -12, "middle"]]} answer="(30 + 420)/15 = (30 + 80c)/7: c = 2.25" then={{ curves: [[(t) => 20 + 40 * (30 / 40) ** (t / 15), { color: INK, to: 17.5 }], [(t) => 20 + 40 * (30 / 40) ** (t / 7), { to: 11.5 }]] }} />
  ),
  "far-from-the-middle": (p) => (
    <Plot {...p} label="How much 1 millimetre changes the result, against the place of the balance point" x={[0, 100]} y={[0, 2.2]} names={["cm", "error in %"]} xt={[20, 50, 80]} yt={p.done ? [0.4, 0.625] : []} answer="0.1/20 + 0.1/80 = 0.625%; the middle is best" then={{ curves: [[(l) => 10 / l + 10 / (100 - l), { from: 5.2, to: 94.8 }]], drop: [[20, 0.625], [50, 0.4]], dots: [[20, 0.625, "", 0, 0, "start", GOOD]] }}>
      {(at, now, done) => !done && <g transform="translate(60 6) scale(0.72)">{bridge("X", "R", 20)}</g>}
    </Plot>
  ),
  "when-may-the-clock-start": (p) => (
    <Plot {...p} label="The speed of the falling ball against the time" x={[0, 0.3]} y={[0, 0.48]} names={["s", "m/s"]} xt={p.done ? [0.05, [0.23, "0.23"]] : []} yt={[[0.4, "0.40"]]} curves={[[() => 0.4, { color: SOFT, dash: true }]]} dots={[[0, 0]]} answer="0.40·(0.230 − 0.0495) m = 7.23 cm" then={{ curves: [[(t) => 0.4 * (1 - exp(-t / 0.05))]], area: [[(t) => 0.4 * (1 - exp(-t / 0.05)), 0, 0.2303, () => 0, GOOD]], dots: [[0.2303, 0.396, "99%", 0, -12, "middle", GOOD]] }} />
  ),
  "heat-that-slips-away": (p) => (
    <Plot {...p} label="The temperature of the mixture against the time: up to 44 °C after 4 minutes, then slowly down" x={[0, 13]} y={[15, 50]} zero={[0, 15]} names={["min", "°C"]} xt={[4]} yt={p.done ? [20, [45.5, "45"]] : [20, 44]} curves={[[(t) => (t < 4 ? 20 + 6 * t : 20 + 24 * exp(-(t - 4) / 48)), { from: 0, to: 4 }], [(t) => 20 + 24 * exp(-(t - 4) / 48), { from: 4 }]]} dots={[[4, 44]]} answer="0.25 °C a minute for 4 minutes: 45 °C, c = 1000" then={{ curves: [[(t) => 20 + 6.25 * t, { to: 4, color: GOOD, dash: true }], [() => 45, { from: 4, color: GOOD, dash: true }]], dots: [[4, 45, "", 0, 0, "start", GOOD]] }} />
  ),
};
