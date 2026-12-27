import { Arrow, Axes, Dot, Line, Note, Ring, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, part, rad, range, through, trace } from "./math";

/** A ray that grows along its path. `share` is how much of it is there. */
function Ray({ on, share = 1, color = HOT, w = 2.2 }) {
  const lengths = on.slice(1).map(([x, y], i) => Math.hypot(x - on[i][0], y - on[i][1]));
  let left = share * lengths.reduce((a, b) => a + b, 0);
  const points = [on[0]];
  for (let i = 0; i < lengths.length && left > 0; i++) {
    const k = Math.min(1, left / lengths[i]);
    points.push([mix(on[i][0], on[i + 1][0], k), mix(on[i][1], on[i + 1][1], k)]);
    left -= lengths[i];
  }
  if (points.length < 2) return null;
  return <><Line d={through(points.slice(0, -1))} color={color} w={w} /><Line d={through(points.slice(-2))} color={color} w={w} />{share < 1 ? <Dot x={points.at(-1)[0]} y={points.at(-1)[1]} r={3.5} color={color} /> : <Arrow from={points.at(-2)} to={points.at(-1)} color={color} w={w} />}</>;
}

export function Mirror({ done }) {
  const [pole, unit] = [350, 5]; // The mirror is at x = 350 and 1 cm is 5 pixels
  const object = [pole - 30 * unit, 100 - 34];
  const image = [pole - 60 * unit, 100 + 68];
  return (
    <Scene label="An object 30 cm in front of a concave mirror with a radius of curvature of 40 cm" seconds={3.6} height={210} done={done}>
      {(t) => {
        const share = part(t, 0.2, 2.8);
        const hits = [[pole, object[1]], [pole, image[1]]];
        return (
          <>
            <Line d="M20 100H386" dash w={1.5} />
            <path d="M334 14Q366 100 334 186" stroke={INK} strokeWidth="3.5" /><Line d={range(9).map((i) => `M${339 + 14 * Math.sin((i + 0.5) * 0.35)} ${22 + i * 19}l9 5`).join("")} color={SOFT} />
            {[[20, "F"], [40, "C"]].map(([d, name]) => <g key={name}><Dot x={pole - d * unit} y={100} r={3.5} color={LINE} /><Note x={pole - d * unit} y={d === 20 ? 120 : 92}>{name}</Note></g>)}
            <Arrow from={[object[0], 100]} to={object} color={INK} w={3} /><Note x={object[0]} y={54}>30 cm</Note>
            {done
              ? hits.map((hit, i) => <Ray key={i} on={[object, hit, image]} share={share} />)
              : hits.map((hit, i) => <Ray key={i} on={[object, hit]} share={share} />)}
            {done && share === 1 && <><Arrow from={[image[0], 100]} to={image} color={GOOD} w={3} /><Note x={image[0] + 6} y={190} at="start" color={GOOD}>60 cm from the mirror, twice as tall</Note></>}
            {!done && share === 1 && <Note x={180} y={150} color={HOT}>Where do they meet?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function GlassToAir({ done }) {
  const critical = Math.asin(1 / 1.5);
  return (
    <Scene label="A ray in glass meets the border to air" seconds={done ? 6 : 0} height={226} done={done} later>
      {(t) => {
        const i = done ? rad(12 + 58 * (0.5 - 0.5 * Math.cos((TAU * t) / 6))) : rad(25);
        const far = Math.min(98 / Math.cos(i), 170); // So the ray stays in the picture
        const from = [200 - far * Math.sin(i), 110 + far * Math.cos(i)];
        const total = i > critical;
        const out = total ? 0 : Math.asin(1.5 * Math.sin(i));
        return (
          <>
            <rect x="10" y="110" width="380" height="108" fill="var(--bg-hover)" /><Line d="M10 110H390" /><Line d="M200 20V206" dash w={1.4} />
            <Note x={24} y={98} at="start">air</Note><Note x={24} y={130} at="start">glass, n = 1.5</Note>
            <Ray on={[from, [200, 110]]} />
            {done && !total && <Ray on={[[200, 110], [200 + 96 * Math.sin(out), 110 - 96 * Math.cos(out)]]} />}
            {done && <g opacity={total ? 1 : 0.35}><Ray on={[[200, 110], [400 - from[0], from[1]]]} color={total ? GOOD : HOT} /></g>}
            {done && <Note x={388} y={30} at="end" color={total ? GOOD : undefined} size={15}>{total ? "all of it stays in the glass" : `${Math.round((i * 180) / Math.PI)}° in the glass`}</Note>}
            {!done && <Note x={216} y={70} at="start" color={HOT}>Can it stay inside?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** A ray through a prism of 60° with the index `n`, drawn with the real angles. */
function prismRay(degrees, n) {
  const side = 170;
  const [left, top] = [[200 - side / 2, 190], [200, 190 - side * 0.866]];
  const enter = [mix(left[0], top[0], 0.5), mix(left[1], top[1], 0.5)];
  const i = rad(degrees);
  const r = Math.asin(Math.sin(i) / n);
  const out = rad(60) - r;
  const e = Math.asin(clamp(n * Math.sin(out), -1, 1));
  // Directions are measured from the x-axis, upwards. The normal of the left face points to 150°, that of the right face to 30°.
  const [first, middle, last] = [i - rad(30), r - rad(30), rad(30) - e];
  const go = ([x, y], angle, far) => [x + far * Math.cos(angle), y - far * Math.sin(angle)];
  let leave = enter;
  for (let far = 0; far < side && 190 - leave[1] < (285 - leave[0]) * 1.732; far += 0.5) leave = go(enter, middle, far);
  return { enter, leave, from: go(enter, first + Math.PI, 95), to: go(leave, last, 105), turn: degrees + (e * 180) / Math.PI - 60, straight: go(leave, first, 90) };
}
const Prism = () => <path d="M115 190H285L200 42.8Z" fill="var(--bg-hover)" stroke={LINE} strokeWidth="2" />;

export function BestAngle({ done }) {
  return (
    <Scene label="A ray goes through a prism of 60 degrees while the angle at which it enters changes" seconds={8} height={210} done={done}>
      {(t) => {
        const degrees = 58 - 18 * Math.cos((TAU * t) / 8) + (done ? 0 : 4);
        const { enter, leave, from, to, turn, straight } = prismRay(degrees, Math.SQRT2);
        const best = done && Math.abs(degrees - 45) < 2.5;
        return (
          <>
            <Prism /><Note x={200} y={82} size={13}>60°</Note><Note x={200} y={182} size={13}>n = √2</Note>
            <Line d={through([leave, straight])} dash w={1.4} /><Ray on={[from, enter, leave, to]} color={best ? GOOD : HOT} />
            <Note x={388} y={24} at="end" color={best ? GOOD : undefined} size={15}>{done ? `turned by ${turn.toFixed(0)}°` : "turned by ?"}</Note>
            {best && <Note x={388} y={44} at="end" color={GOOD}>the smallest</Note>}
            <Note x={12} y={24} at="start">{`enters at ${degrees.toFixed(0)}°`}</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function DeviationCurve({ done }) {
  const at = (degrees) => [48 + (degrees - 30) * 5.2, 196 - (prismRay(degrees, 1.5).turn - 34) * 9];
  return (
    <Scene label="The angle of deviation of a prism against the angle of incidence" seconds={7} height={226} done={done}>
      {(t) => {
        const degrees = 33 + 52 * (0.5 - 0.5 * Math.cos((TAU * t) / 7));
        const [x, y] = at(degrees);
        const low = at(48.6);
        return (
          <>
            <Axes x={48} y={196} right={332} up={182} low xName="angle of incidence i" yName="deviation" />
            <Line d={through(trace(at, 32.5, 86, 80))} color={HOT} w={2.6} />
            <Dot x={x} y={y} r={6} />
            <Line d={`M${low[0]} ${low[1]}V196`} dash w={1.5} color={done ? GOOD : LINE} />
            {done ? <><Note x={low[0] + 16} y={186} at="start" color={GOOD}>i = e, the ray is symmetric</Note><Note x={low[0]} y={215} color={GOOD}>i</Note></> : <Note x={low[0] + 14} y={186} at="start" color={HOT}>What is true here?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoPlaces({ done }) {
  const [lamp, unit] = [40, 3.2]; // 1 cm is 3.2 pixels
  return (
    <Scene label="A lens moves between a lamp and a screen that are 100 cm apart" seconds={8} height={200} done={done}>
      {(t) => {
        const u = 50 - 24 * Math.cos((TAU * t) / 8);
        const v = 1 / (1 / 24 - 1 / u); // The lens has f = 24 cm
        const lens = lamp + u * unit;
        const spread = 40 * (1 - (100 - u) / v);
        const blur = Math.min(46, Math.abs(spread));
        const sharp = blur < 3;
        return (
          <>
            <Line d="M20 96H380" dash w={1.4} />
            <path d={`M${lamp} 96L${lens} 56L${lamp + 320} ${96 - spread}M${lamp} 96L${lens} 136L${lamp + 320} ${96 + spread}`} stroke={HOT} strokeWidth="1.8" opacity="0.8" clipPath="url(#lens-stage)" />
            <clipPath id="lens-stage"><path d="M0 20H362V172H0Z" /></clipPath>
            <Dot x={lamp} y={96} r={7} color={HOT} /><Note x={lamp} y={126}>lamp</Note>
            <path d={`M${lens} 50Q${lens + 13} 96 ${lens} 142Q${lens - 13} 96 ${lens} 50Z`} fill="var(--bg-hover)" stroke={INK} strokeWidth="2" />
            <Line d="M362 40V152" color={INK} w={3} /><path d={`M366 ${96 - Math.max(2.5, blur)}V${96 + Math.max(2.5, blur)}`} stroke={sharp ? GOOD : HOT} strokeWidth="6" strokeLinecap="butt" opacity={sharp ? 1 : 0.4} />
            <Note x={394} y={34} at="end" color={sharp ? GOOD : undefined}>{sharp ? "sharp" : "screen"}</Note>
            {[40, 60].map((place) => <Line key={place} d={`M${lamp + place * unit} 158v10`} color={HOT} />)}<Note x={lamp + 50 * unit} y={186} color={HOT}>20 cm apart</Note>
            {done && <Note x={lamp} y={186} at="start" color={GOOD}>f = 24 cm</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function DropOnGlass({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={3.4} height={232} done={done}>
      {(t) => (
        <g transform="translate(0 -26)">
          <path d="M110 40V220H290Z" fill="var(--bg-hover)" stroke={LINE} strokeWidth="2" /><Line d="M110 204H126V220" w={1.4} />
          <path d="M176 106A34 34 0 0 1 224 154Z" stroke={HOT} strokeWidth="1.8" fill={HOT} fillOpacity="0.18" /><Note x={238} y={112} at="start" color={HOT}>liquid</Note>
          <Line d="M200 130L158 172" dash w={1.4} /><Note x={102} y={60} at="end" size={13}>45°</Note><Note x={254} y={212} size={13}>45°</Note><Note x={134} y={194} at="start" size={13}>n = 1.6</Note>
          <Ray on={[[30, 130], [200, 130], [200, 252]]} share={part(t, 0, 2.6)} />
          {done && <><Note x={390} y={64} at="end" color={GOOD}>1.6 · sin 45° = 1.13</Note><Note x={390} y={84} at="end" color={GOOD}>is the limit</Note></>}
        </g>
      )}
    </Scene>
  );
}

export function GlassBall({ done }) {
  const [cx, r, n] = [150, 84, 1.5];
  const rays = [-24, -12, 12, 24].map((h) => {
    const enter = [cx - Math.sqrt(r * r - h * h), 108 + h];
    const inner = Math.asin(h / r) - Math.asin(h / r / n);
    // Goes on inside with a small slope to the axis until it meets the back of the ball
    const slope = -Math.tan(inner);
    const [dx, dy] = [enter[0] - cx, h];
    const b = dx + slope * dy;
    const far = (-b + Math.sqrt(b * b - (1 + slope * slope) * (dx * dx + dy * dy - r * r))) / (1 + slope * slope);
    const leave = [enter[0] + far, enter[1] + slope * far];
    const back = -Math.tan(2 * inner);
    return [[14, 108 + h], enter, leave, done ? [386, leave[1] + back * (386 - leave[0])] : leave];
  });
  return (
    <Scene label="Parallel rays fall on a glass ball of radius 12 cm" seconds={3.2} height={215} done={done}>
      {(t) => (
        <>
          <Ring x={cx} y={108} r={r} fill="var(--bg-hover)" /><Line d="M14 108H386" dash w={1.4} /><Note x={cx} y={40}>n = 1.5</Note>
          <Line d={`M${cx} 108L${cx - 40} ${108 + 73.8}`} w={1.4} /><Note x={cx - 14} y={166} at="start" size={13}>12 cm</Note>
          {rays.map((ray, i) => <Ray key={i} on={ray} share={part(t, 0, 2.6)} />)}
          {done && t > 2.6 && <><Dot x={cx + r + 42} y={108} r={5} color={GOOD} /><Arrow from={[cx + r, 144]} to={[cx + r + 42, 144]} color={GOOD} both w={1.8} /><Note x={cx + r + 21} y={166} color={GOOD}>6 cm</Note></>}
          {!done && t > 2.6 && <Note x={262} y={60} at="start" color={HOT}>and behind the ball?</Note>}
        </>
      )}
    </Scene>
  );
}

export function TwoSlits({ done }) {
  const [wave, gap] = [15, 44];
  const line = (356 - 96) * (wave / gap) * 0.62; // The distance between two bright lines on the screen
  return (
    <Scene label="Light passes two slits and makes bright lines on a screen" seconds={6} height={220} done={done}>
      {(t) => {
        const rings = range(18).map((i) => (i + ((t * 2) % 1)) * wave);
        return (
          <>
            <clipPath id="behind-the-slits"><path d="M96 8H354V212H96Z" /></clipPath>
            {range(6).map((i) => <Line key={i} d={`M${6 + (i + ((t * 2) % 1)) * wave} 30V190`} color={HOT} w={1.6} opacity="0.6" />)}
            <g clipPath="url(#behind-the-slits)">{[-1, 1].map((side) => rings.map((r, i) => <circle key={`${side}${i}`} cx="96" cy={110 + (side * gap) / 2} r={r} stroke={HOT} strokeWidth="1.3" opacity={Math.max(0, 0.6 - r / 520)} />))}</g>
            <path d={`M96 8V${110 - gap / 2 - 5}M96 ${110 - gap / 2 + 5}V${110 + gap / 2 - 5}M96 ${110 + gap / 2 + 5}V212`} stroke={INK} strokeWidth="5" strokeLinecap="butt" />
            <Line d="M356 8V212" color={INK} w={2} />
            {range(100).map((i) => <rect key={i} x="360" y={10 + i * 2} width="20" height="2.1" fill={HOT} opacity={Math.cos((Math.PI * (10 + i * 2 - 109)) / line) ** 2} />)}
            {done && <><path d={`M350 ${110 - line}V110`} stroke={GOOD} strokeWidth="3" /><rect x="272" y={98 - line / 2} width="70" height="24" rx="6" fill="var(--stage)" /><Note x={307} y={115 - line / 2} color={GOOD}>1.2 mm</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function Vernier({ done, picture }) {
  const mm = 26;
  const x = (tenths) => 30 + (tenths - 20) * mm; // Place of a line of the main scale, in mm from 0
  const reading = 23.6;
  return (
    <Scene label={picture?.alt} seconds={3.4} height={done ? 166 : 145} done={done}>
      {(t) => {
        const zero = mix(20, reading, 1 - (1 - part(t, 0.2, 2.4)) ** 3); // The vernier slides to the ball and stops
        return (
          <g transform="translate(6 14) scale(0.8 0.94)">
            <Note x={478} y={16} at="end" size={14}>main scale in cm</Note><Line d="M20 80H490" />
            {range(18).map((i) => <Line key={i} d={`M${x(20 + i)} 80V${i % 10 === 0 ? 54 : i % 5 === 0 ? 60 : 67}`} w={1.7} />)}
            {[20, 25, 30, 35].map((v) => <Note key={v} x={x(v)} y={46} size={16}>{(v / 10).toFixed(1)}</Note>)}
            <path d={`M${x(zero) - 8} 80V128H${x(zero) + 9 * mm + 12}V80`} stroke={HOT} strokeWidth="1.8" />
            {range(11).map((i) => <Line key={i} d={`M${x(zero + i * 0.9)} 80V${i % 5 === 0 ? 102 : 93}`} color={done && i === 6 && t > 2.4 ? GOOD : HOT} w={done && i === 6 && t > 2.4 ? 4 : 1.7} />)}
            {[0, 5, 10].map((i) => <Note key={i} x={x(zero + i * 0.9)} y={120} color={HOT} size={16}>{i}</Note>)}
            {done && t > 2.4 && <Note x={250} y={150} color={GOOD} size={16}>2.3 + 0.06 − 0.02 = 2.34 cm</Note>}
          </g>
        );
      }}
    </Scene>
  );
}
