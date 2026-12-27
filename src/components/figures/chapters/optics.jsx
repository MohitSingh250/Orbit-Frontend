import { Arrow, Axes, Dot, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, rad, range, soft, through, trace } from "../math";
import { Ray } from "./kit-physics-b";

const Eye = ({ x, y }) => <><path d={`M${x - 17} ${y}Q${x} ${y - 15} ${x + 17} ${y}Q${x} ${y + 15} ${x - 17} ${y}Z`} stroke={INK} strokeWidth="2" fill="var(--stage)" /><Dot x={x} y={y} r={4.5} /></>;

export function Pool({ done }) {
  const [x, top, deep] = [150, 78, 112]; // 2 m of water
  const rays = [-11, 11].map((degrees) => {
    const inside = rad(degrees);
    const outside = Math.asin((4 / 3) * Math.sin(inside));
    const exit = x + deep * Math.tan(inside);
    return { exit, on: [[x, top + deep], [exit, top], [exit + 62 * Math.tan(outside), top - 62]] };
  });
  return (
    <Scene label="A coin on the ground of a pool that is 2 m deep, seen from straight above" seconds={done ? 4 : 2.4} height={208} done={done}>
      {(t) => {
        const share = part(t, 0.2, 2);
        const back = part(t, 2, 3);
        return (
          <>
            <rect x="30" y={top} width="240" height={deep + 6} fill="var(--bg-hover)" /><Line d={`M30 ${top}H270M30 ${top - 14}V${top + deep + 6}H270V${top - 14}`} w={2} />
            <Eye x={x} y={14 + 10} />{rays.map((ray) => <g key={ray.exit}><Ray on={done ? ray.on : ray.on.slice(0, 2)} share={share} />{done && back > 0 && <Line d={`M${ray.exit} ${top}L${mix(ray.exit, x, back)} ${top + deep * 0.75 * back}`} color={GOOD} dash w={1.8} />}</g>)}
            <path d={`M${x - 13} ${top + deep}h26`} stroke={INK} strokeWidth="6" />{done && back === 1 && <path d={`M${x - 13} ${top + deep * 0.75}h26`} stroke={GOOD} strokeWidth="6" />}
            <Arrow from={[232, top]} to={[232, top + deep]} color={LINE} both w={1.5} /><Note x={242} y={top + 62} at="start" clear>2 m</Note><Note x={40} y={top + deep - 4} at="start" size={13}>n = 4/3</Note>
            {done ? back === 1 && <><Arrow from={[290, top]} to={[290, top + deep * 0.75]} color={GOOD} both w={1.8} /><Note x={300} y={top + 47} at="start" color={GOOD} size={15}>1.5 m</Note><Note x={286} y={top + deep * 0.75 + 20} at="start" color={GOOD}>it seems here</Note></> : <Note x={286} y={110} at="start" color={HOT}>How deep</Note>}{!done && <Note x={286} y={128} at="start" color={HOT}>does it look?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function LensInWater({ done }) {
  const cm = 3.9;
  const lens = 60;
  const lane = (y, focus, water) => ({ y, focus, water });
  return (
    <Scene label="The same glass lens in air and in water, with parallel light" seconds={3.6} height={216} done={done}>
      {(t) => {
        const share = part(t, 0.2, 3);
        return (
          <>
            <rect x="8" y="112" width="384" height="96" rx="6" fill="var(--bg-hover)" />
            {[lane(56, 20), lane(160, 80, true)].map(({ y, focus, water }) => {
              const shown = done || !water;
              const f = lens + focus * cm;
              return (
                <g key={y}>
                  <Line d={`M14 ${y}H388`} dash w={1.3} /><path d={`M${lens} ${y - 36}Q${lens + 14} ${y} ${lens} ${y + 36}Q${lens - 14} ${y} ${lens} ${y - 36}Z`} fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2" />
                  {[-26, -13, 13, 26].map((h) => <Ray key={h} on={shown ? [[14, y + h], [lens, y + h], [f, y], [Math.min(386, f + 34), y - (h * Math.min(34, 386 - f)) / (f - lens)]] : [[14, y + h], [lens, y + h]]} share={share} w={1.9} />)}
                  {shown && share === 1 && <><Dot x={f} y={y} r={5} color={water ? GOOD : INK} /><Note x={water ? f - 14 : f + 44} y={y - 12} at={water ? "end" : "start"} color={water ? GOOD : INK} size={15}>{water ? "80 cm" : "20 cm"}</Note></>}
                </g>
              );
            })}
            <Note x={386} y={24} at="end" size={13}>air</Note><Note x={386} y={201} at="end" size={13}>water, n = 4/3</Note>{!done && <Note x={210} y={150} color={HOT}>Where do they meet now?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* Two arrows as waves: their sum gives the brightness. */
const add = (a, b, phase) => [a + b * Math.cos(phase), b * Math.sin(phase)];
export function TwoBrightness({ done }) {
  return (
    <Scene label="Two slits. One of them sends four times as much light as the other." seconds={done ? 6 : 0} height={210} done={done} later>
      {(t) => {
        const phase = 0.86 * TAU * part(t, 0.3, 5.4);
        const unit = 40;
        const [x, y] = add(2, 1, phase);
        const [px, py] = [50, 112];
        const at = (f, light) => [224 + (f / TAU) * 156, 176 - light * 15.5];
        const light = (f) => 5 + 4 * Math.cos(f);
        return done ? (
          <>
            <Ring x={px + 2 * unit} y={py} r={unit} dash w={1.3} /><Arrow from={[px, py]} to={[px + 2 * unit, py]} color={INK} w={3} /><Arrow from={[px + 2 * unit, py]} to={[px + x * unit, py - y * unit]} color={HOT} w={3} /><Arrow from={[px, py + 1]} to={[px + x * unit, py - y * unit]} color={GOOD} w={2.4} />
            <Note x={px + 8} y={py + 20} color={INK}>2</Note><Note x={px + 2 * unit + (unit + 14) * Math.cos(phase)} y={py + 5 - (unit + 14) * Math.sin(phase)} color={HOT}>1</Note><Note x={90} y={200} size={13}>amplitudes 2 and 1</Note>
            <Axes x={224} y={176} right={164} up={158} low xName="" yName="intensity" yTicks={[[at(0, 9)[1], "9"], [at(0, 1)[1], "1"]]} />
            <Line d={through(trace((f) => at(f, light(f)), 0, phase || 0.01, 60))} color={HOT} w={2.6} /><Dot x={at(phase, 0)[0]} y={at(0, light(phase))[1]} r={5} />
            {t > 5.4 && <Note x={302} y={200} color={GOOD} size={15}>(2 + 1)² : (2 − 1)² = 9 : 1</Note>}
          </>
        ) : (
          <>
            <path d="M120 14V58M120 76V126M120 144V188" stroke={INK} strokeWidth="5" strokeLinecap="butt" />
            {[[67, 9], [135, 2.6]].map(([sy, w]) => <g key={sy}><Line d={`M24 ${sy}H112`} color={HOT} w={w} opacity="0.7" /><Line d={range(5).map((i) => { const a = rad(-28 + i * 14); return `M${128} ${sy}l${70 * Math.cos(a)} ${70 * Math.sin(a)}`; }).join("")} color={HOT} w={w / 2.6} opacity="0.5" /></g>)}
            <Note x={24} y={50} at="start">4 × light</Note><Note x={24} y={158} at="start">1 × light</Note><Line d="M250 14V188" color={INK} w={3} />
            <Note x={264} y={92} at="start" color={HOT}>bright lines and</Note><Note x={264} y={110} at="start" color={HOT}>dark lines:</Note><Note x={264} y={134} at="start" color={HOT}>ratio = ?</Note>
          </>
        );
      }}
    </Scene>
  );
}

const bright = (u) => (Math.abs(u) < 1e-6 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2);
export function OneSlit({ done }) {
  const [slit, screen, half, y] = [104, 280, 44, 104];
  return (
    <Scene label="Light of 600 nm passes a slit 0.2 mm wide and falls on a screen 1.5 m away" seconds={5} height={212} done={done}>
      {(t) => {
        const shift = (t * 1.2) % 1;
        return (
          <>
            {range(6).map((i) => <Line key={i} d={`M${20 + (i + shift) * 13} 42V166`} color={HOT} w={1.6} opacity="0.6" />)}
            <path d={`M${slit} 14V${y - 8}M${slit} ${y + 8}V194M${screen} 14V194`} stroke={INK} strokeWidth="4.5" strokeLinecap="butt" />
            {done && <>
              {range(12).map((i) => { const r = 8 + (i + shift) * 13; const open = Math.atan(half / (screen - slit)); return r < screen - slit - 3 && <Line key={i} d={through(trace((a) => [slit + r * Math.cos(a), y + r * Math.sin(a)], -open, open, 14))} color={HOT} w={1.5} opacity={0.7 - i * 0.04} />; })}
              <Line d={`M${slit} ${y}L${screen} ${y - half}M${slit} ${y}L${screen} ${y + half}`} dash w={1.4} />
              {range(88).map((i) => <rect key={i} x={screen + 5} y={16 + i * 2} width="18" height="2.1" fill={HOT} opacity={bright((17 + i * 2 - y) / half) ** 0.6} />)}
              <Line d={through(trace((u) => [screen + 32 + 58 * bright(u), y + u * half], -2, 2, 100))} color={HOT} w={2.2} />
              <Line d={`M${screen + 4} ${y - half}h42M${screen + 4} ${y + half}h42`} color={GOOD} w={1.8} />{t > 1 && <Note x={390} y={208} at="end" color={GOOD} size={15}>9 mm = 2 × 4.5 mm</Note>}
            </>}
            <Note x={56} y={30} size={13}>600 nm</Note><Note x={slit} y={208} size={13}>0.2 mm</Note><Note x={192} y={186} size={13}>1.5 m</Note>{!done && <Note x={296} y={y + 5} at="start" color={HOT}>How wide?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function ThirdPolariser({ done }) {
  const [y, places] = [100, [96, 204, 312]];
  const angles = [0, 30, 90];
  const light = [1, 1 / 2, 3 / 8, 3 / 32];
  const names = ["I₀", "I₀/2", "3I₀/8", "3I₀/32"];
  const ends = [14, ...places, 390];
  return (
    <Scene label="Light passes three polarisers whose axes are at 0, 30 and 90 degrees" seconds={done ? 5 : 0} height={204} done={done} later>
      {(t) => {
        const front = done ? mix(14, 390, part(t, 0.2, 4)) : 14;
        return (
          <>
            {range(4).map((i) => {
              const [from, to] = [ends[i], Math.min(front, ends[i + 1])];
              return to > from && <rect key={i} x={from} y={y - 26 * light[i]} width={to - from} height={52 * light[i]} fill={HOT} opacity="0.45" />;
            })}
            {!done && <rect x="14" y={y - 26} width="82" height="52" fill={HOT} opacity="0.45" />}
            {places.map((x, i) => {
              const a = rad(angles[i]);
              const tip = [16 * Math.sin(a), 42 * Math.cos(a)]; // The discs are seen from the side
              return <g key={x}><ellipse cx={x} cy={y} rx="20" ry="52" fill="var(--bg-hover)" fillOpacity="0.8" stroke={i === 1 ? HOT : INK} strokeWidth="2.2" /><Line d={`M${x - tip[0]} ${y + tip[1]}L${x + tip[0]} ${y - tip[1]}`} color={i === 1 ? HOT : INK} w={3.4} /><Note x={x} y={y + 74}>{angles[i]}°</Note></g>;
            })}
            {range(4).map((i) => (done ? front >= ends[i + 1] - 1 : i === 0) && <Note key={i} x={[46, 150, 258, 361][i]} y={36} color={i === 3 ? GOOD : undefined} size={i === 3 ? 16 : 14}>{names[i]}</Note>)}
            {done ? front === 390 && <Note x={200} y={196} color={GOOD}>× ½, then × cos² 30°, then × cos² 60°</Note> : <><Note x={360} y={y + 5} color={HOT} size={16}>?</Note><Note x={200} y={196} color={HOT}>How much comes out at the end?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SheetOnSlit({ done }) {
  const y = 100;
  return (
    <Scene label="Two slits, the upper one covered with a thin sheet, and the pattern on the screen in air and in water" seconds={done ? 5 : 0} height={212} done={done} later>
      {(t) => {
        const push = done ? soft(part(t, 0.6, 3)) : 0;
        return (
          <>
            <path d={`M96 14V68M96 80V${y + 20}M96 132V186`} stroke={INK} strokeWidth="5" strokeLinecap="butt" /><rect x="101" y="60" width="9" height="28" fill={HOT} fillOpacity="0.5" stroke={HOT} strokeWidth="1.8" /><Note x={118} y={66} at="start" color={HOT} size={13}>sheet</Note>
            {[74, 126].map((s) => <Line key={s} d={`M16 ${s}H90`} color={HOT} w={2} />)}<Line d={`M112 74L236 ${y - 44 * push}M98 126L236 ${y - 44 * push}`} color={HOT} w={1.6} opacity={done ? 0.8 : 0.35} />
            {[[240, 24, 44, "in air"], [320, 18, 11, "in water"]].map(([x, gap, shift, name], i) => (
              <g key={name}>
                <rect x={x} y="14" width="44" height="172" fill="var(--bg-hover)" />
                {(done || !i) && range(86).map((k) => <rect key={k} x={x} y={14 + k * 2} width="44" height="2.1" fill={HOT} opacity={Math.cos((Math.PI * (15 + k * 2 - y + shift * push)) / gap) ** 2 * 0.85} />)}
                <Line d={`M${x - 5} ${y}H${x + 49}`} dash w={1.6} color={INK} />{done && <path d={`M${x + 48} ${y - shift * push}l9 -5v10Z`} fill={GOOD} />}{!done && i === 1 && <Note x={x + 22} y={y - 14} color={HOT} size={16}>?</Note>}<Note x={x + 22} y={205}>{name}</Note>
              </g>
            ))}
            {done ? push === 1 && <><Note x={14} y={205} at="start" color={GOOD} size={13}>water: ¾ gap, ¼ shift</Note></> : <Note x={14} y={205} at="start" color={HOT} size={13}>Which way does it move?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const STOPS = [["λ/6", "¾ I₀"], ["λ/4", "½ I₀"], ["λ/3", "¼ I₀"], ["λ/2", "0"]];
const PLACES = [1 / 6, 1 / 4, 1 / 3, 1 / 2];
export function AwayFromCentre({ done }) {
  return (
    <Scene label="Two equal waves as arrows with a phase between them, and the brightness against the path difference" seconds={done ? 7 : 0} height={214} done={done} later>
      {(t) => {
        // It waits a moment at each of the four path differences
        const n = Math.min(3, Math.floor(t / 1.6));
        const path = done ? mix(n ? PLACES[n - 1] : 0, PLACES[n], soft(part(t - n * 1.6, 0, 0.9))) : 0.2;
        const phase = TAU * path;
        const unit = 56;
        const [px, py] = [40, 128];
        const [x, y] = add(1, 1, phase);
        const at = (s) => [216 + s * 320, 168 - 130 * Math.cos(Math.PI * s) ** 2];
        return (
          <>
            <Arrow from={[px, py]} to={[px + unit, py]} color={INK} w={3} /><Arrow from={[px + unit, py]} to={[px + x * unit, py - y * unit]} color={HOT} w={3} />{done && <Arrow from={[px, py]} to={[px + x * unit, py - y * unit]} color={GOOD} w={2.4} />}
            <Line d={`M${px + unit} ${py}h34`} dash w={1.3} /><Line d={through(trace((a) => [px + unit + 22 * Math.cos(a), py - 22 * Math.sin(a)], 0, phase, 16))} w={1.5} />
            <Note x={px + 34} y={py + 28}>{done ? `phase ${Math.round(path * 360)}°` : "two equal waves"}</Note>
            <Axes x={216} y={168} right={172} up={150} low xName="" yName="brightness" xTicks={PLACES.map((s, i) => [at(s)[0], STOPS[i][0]])} yTicks={[[38, "I₀"]]} />
            {done ? (
              <>
                <Line d={through(trace(at, 0, path || 0.001, 60))} color={HOT} w={2.6} /><Dot x={at(path)[0]} y={at(path)[1]} r={5} />
                {PLACES.map((s, i) => path >= s - 0.0001 && <g key={s}><Dot x={at(s)[0]} y={at(s)[1]} r={5} color={GOOD} /><Note x={at(s)[0] + 9} y={at(s)[1] - (i === 3 ? 12 : 4)} at={i === 3 ? "middle" : "start"} color={GOOD} size={13}>{STOPS[i][1]}</Note></g>)}
              </>
            ) : <><Dot x={216} y={38} r={5} /><Note x={302} y={104} color={HOT}>How does it fall?</Note></>}
            <Note x={300} y={206} size={13}>path difference</Note>
          </>
        );
      }}
    </Scene>
  );
}

/* A ray through a double convex lens with a silvered back, step by step. 1 cm is 20 pixels, both radii are 20 cm. */
const [LENS, AXIS, RADIUS] = [290, 104, 400];
const HALF = RADIUS - Math.sqrt(RADIUS ** 2 - 72 ** 2); // Half of its thickness
function throughMirrorLens(h) {
  const front = LENS - HALF + RADIUS; // Centre of the front surface
  const back = LENS + HALF - RADIUS;
  const bend = ([dx, dy], [nx, ny], ratio) => { const c = -(dx * nx + dy * ny); const k = ratio * c - Math.sqrt(1 - ratio * ratio * (1 - c * c)); return [ratio * dx + k * nx, ratio * dy + k * ny]; };
  const meet = ([x, y], [dx, dy], cx, side) => { const [ox, oy] = [x - cx, y - AXIS]; const b = ox * dx + oy * dy; const s = -b + side * Math.sqrt(b * b - (ox * ox + oy * oy - RADIUS ** 2)); return [x + s * dx, y + s * dy]; };
  const normal = ([x, y], cx) => [(x - cx) / RADIUS, (y - AXIS) / RADIUS];
  const start = [20, AXIS + h];
  const enter = meet(start, [1, 0], front, -1);
  const first = bend([1, 0], normal(enter, front), 1 / 1.5);
  const mirror = meet(enter, first, back, 1);
  const [mx, my] = normal(mirror, back);
  const dot = first[0] * mx + first[1] * my;
  const home = [first[0] - 2 * dot * mx, first[1] - 2 * dot * my];
  const leave = meet(mirror, home, front, 1);
  const out = bend(home, normal(leave, front).map((v) => -v), 1.5);
  const far = 190 / -out[0];
  return [start, enter, mirror, leave, [leave[0] + far * out[0], leave[1] + far * out[1]]];
}
const SILVER = [-28, -14, 14, 28].map(throughMirrorLens);
export function SilveredLens({ done }) {
  return (
    <Scene label="Parallel light falls on a double convex lens whose back is silvered" seconds={done ? 4 : 2} height={210} done={done}>
      {(t) => (
        <>
          <Line d={`M16 ${AXIS}H384`} dash w={1.4} />
          <path d={`M${LENS} ${AXIS - 72}A${RADIUS} ${RADIUS} 0 0 0 ${LENS} ${AXIS + 72}A${RADIUS} ${RADIUS} 0 0 0 ${LENS} ${AXIS - 72}Z`} fill="var(--bg-hover)" stroke={LINE} strokeWidth="1.8" /><path d={`M${LENS} ${AXIS - 72}A${RADIUS} ${RADIUS} 0 0 1 ${LENS} ${AXIS + 72}`} stroke={INK} strokeWidth="4.5" />
          {SILVER.map((ray, i) => <Ray key={i} on={done ? ray : ray.slice(0, 2)} share={part(t, 0.1, done ? 3 : 1.7)} w={1.9} />)}
          <Note x={LENS + 18} y={48} at="start" size={13}>silvered</Note><Note x={LENS - 18} y={196} size={13}>n = 1.5, both radii 20 cm</Note>
          {done ? t > 3 && <><Dot x={LENS - 100} y={AXIS} r={5.5} color={GOOD} /><Line d={`M${LENS - 100} 42V96`} color={GOOD} dash w={1.4} /><Arrow from={[LENS - 100, 40]} to={[LENS, 40]} color={GOOD} both w={1.8} /><Note x={LENS - 50} y={30} color={GOOD} size={15}>5 cm</Note><Note x={LENS + 18} y={92} at="start" color={GOOD} size={13}>lens, mirror,</Note><Note x={LENS + 18} y={124} at="start" color={GOOD} size={13}>lens again</Note></> : <Note x={LENS + 18} y={92} at="start" color={HOT}>and back?</Note>}
        </>
      )}
    </Scene>
  );
}

export function BendingRay({ done }) {
  const at = (x) => [30 + x * 560, 52 + (x * x * 560) / 4]; // In metres, both ways in the same scale
  return (
    <Scene label="A ray enters a tank of sugar solution just below its surface in the horizontal direction" seconds={done ? 4 : 0} height={206} done={done} later>
      {(t) => {
        const x = done ? 0.6 * part(t, 0.3, 3.2) : 0;
        return (
          <>
            {range(8).map((i) => <rect key={i} x="30" y={46 + i * 16} width="340" height="16.4" fill={INK} opacity={0.03 + i * 0.022} />)}<Line d="M30 30V174H370V30" color={INK} w={2.4} /><Line d="M30 46H370" />
            <Note x={360} y={66} at="end" size={13}>n₀</Note><Note x={360} y={166} at="end" size={13}>n grows with the depth</Note>
            <Line d="M30 52H366" dash w={1.4} /><Line d="M8 52H30" color={HOT} w={2.6} />
            {done ? <><Line d={through(trace(at, 0, x || 0.001, 60))} color={HOT} w={2.8} /><Dot x={at(x)[0]} y={at(x)[1]} r={5} color={x === 0.6 ? GOOD : HOT} /></> : <Arrow from={[30, 52]} to={[92, 52]} w={2.6} />}
            {done && x === 0.6 && <><Arrow from={at(0.6).map((v, i) => (i ? 52 : v))} to={[at(0.6)[0], at(0.6)[1] - 5]} color={GOOD} w={2} /><Note x={356} y={86} at="end" color={GOOD} size={15}>9 cm</Note><Note x={150} y={118} color={GOOD}>slope = √(y/h): y = x²/4h</Note></>}
            {!done && <Note x={190} y={110} color={HOT}>Does it go straight on?</Note>}<Arrow from={[30, 188]} to={[366, 188]} color={LINE} both w={1.5} /><Note x={198} y={202} clear>0.6 m</Note>
          </>
        );
      }}
    </Scene>
  );
}
