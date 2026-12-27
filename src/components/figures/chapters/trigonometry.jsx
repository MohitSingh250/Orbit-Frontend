import { Arrow, Dot, Line, Note, Ring, Scene } from "../kit";
import { Cross, Mark } from "../kitPlane";
import { GOOD, HOT, INK, LINE, SOFT, TAU, TEXT, grid, mix, part, rad, range, soft, through, trace } from "../math";
import { Arc } from "./kit-maths-a";

export function TwoSineSquares({ done }) {
  const [x, y, r] = [70, 192, 170];
  const end = (a) => [x + r * Math.cos(a), y - r * Math.sin(a)];
  const [low, high] = [rad(10), rad(80)];
  return (
    <Scene label="Rays at 10° and 80° in a circle of radius 1 with their sines as heights" seconds={done ? 4.5 : 3} height={214} done={done}>
      {(t) => {
        const open = done ? 1 : mix(0.4, 1, soft(part(t, 0.1, 2.2)));
        const [a, b] = [low * open, high * open];
        // The tall height lies down. It fits the bottom side of the flat triangle.
        const fall = done ? soft(part(t, 0.6, 2.6)) : 0;
        const foot = mix(end(high)[0], x, fall);
        const tilt = (1 - fall) * (Math.PI / 2);
        const top = [foot + r * Math.sin(high) * Math.cos(tilt), y - r * Math.sin(high) * Math.sin(tilt)];
        const flat = fall === 1;
        return (
          <>
            <Arc x={x} y={y} r={r} to={Math.PI / 2} color={SOFT} /><Line d={`M${x - 14} ${y}H${x + r + 24}`} w={1.6} />
            <Line d={through([[x, y], end(b)])} color={flat ? SOFT : INK} w={2.2} /><Line d={through([[x, y], end(a)])} color={INK} w={2.4} />
            {!done && <Line d={through([end(b), [end(b)[0], y]])} color={HOT} w={3} />}
            {done && <Line d={through([[foot, y], top])} color={flat ? GOOD : HOT} w={3} />}
            <Line d={through([end(a), [end(a)[0], y]])} color={HOT} w={3} />
            {open === 1 && <><Note x={end(low)[0] + 10} y={y - 12} at="start" color={HOT}>sin 10°</Note><Note x={x + 60} y={y - 14} size={13} clear>10°</Note></>}
            {open === 1 && fall < 0.1 && <><Note x={110} y={y - 80} at="start" color={HOT} clear>sin 80°</Note><Note x={end(high)[0] + 6} y={end(high)[1] - 6} at="start" size={13}>80°</Note></>}
            {flat && <><Note x={x + 100} y={y + 18} color={GOOD}>sin 80° = cos 10°</Note><Note x={x + 92} y={y - 30} color={INK}>1</Note></>}
            {done && t > 3 && <Note x={196} y={50} at="start" color={GOOD} size={16}>sin² 10° + cos² 10° = 1</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SineAndCosine({ done }) {
  const [x, y, r] = [96, 112, 82];
  return (
    <Scene label="A ray turns in a circle of radius 1. Its two sides are cos x and sin x." seconds={done ? 5 : 6} height={222} done={done}>
      {(t) => {
        const a = rad(done ? (t < 2.4 ? 5 + 80 * soft(t / 2.4) : 85 - 40 * soft(part(t, 2.4, 4))) : 45 - 38 * Math.cos((TAU * t) / 6));
        const [c, s] = [r * Math.cos(a), r * Math.sin(a)];
        const best = done && t > 4;
        return (
          <>
            <Ring x={x} y={y} r={r} color={SOFT} /><Line d={`M${x - r - 10} ${y}H${x + r + 10}M${x} ${y - r - 10}V${y + r + 10}`} w={1.4} color={SOFT} />
            <Arc x={x} y={y} r={24} to={a} color={LINE} w={1.6} /><Line d={through([[x, y], [x + c, y - s]])} color={INK} w={2.2} />
            <Line d={`M${x} ${y}H${x + c}`} color={INK} w={4} /><Line d={`M${x + c} ${y}V${y - s}`} color={HOT} w={4} />
            <Note x={x + c / 2} y={y + 18} color={INK}>cos x</Note><Note x={x + c + 8} y={y - s / 2 + 5} at="start" color={HOT} clear>sin x</Note>
            {!done && <Note x={300} y={100}>{"How long can both"}</Note>}{!done && <Note x={300} y={120}>be together?</Note>}
            {done && (
              <>
                <Line d={`M224 118H${224 + c}`} color={best ? GOOD : INK} w={7} strokeLinecap="butt" /><Line d={`M${224 + c} 118H${224 + c + s}`} color={best ? GOOD : HOT} w={7} strokeLinecap="butt" />
                {[[0, "0"], [1, "1"], [Math.SQRT2, "√2"], [2, "2"]].map(([v, words]) => <g key={words}><Line d={`M${224 + v * r} 128v7`} color={best && words === "√2" ? GOOD : LINE} w={1.6} /><Note x={224 + v * r} y={151} color={best && words === "√2" ? GOOD : TEXT} size={words === "√2" ? 15 : 13}>{words}</Note></g>)}
                <Note x={224} y={98} at="start">cos x + sin x</Note>{best && <Note x={224} y={186} at="start" color={GOOD} size={15}>longest at x = 45°</Note>}
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

export function SineInTwoTurns({ done }) {
  const at = grid(34, 104, 27, 66);
  const hits = [1, 5, 13, 17].map((k) => (k * Math.PI) / 6);
  return (
    <Scene label="The curve y = sin x from 0 to 4π" seconds={5} height={200} done={done}>
      {(t) => {
        const x = 4 * Math.PI * part(t, 0.2, 4.4);
        return (
          <>
            <Cross at={at} box={[-0.7, 13.4, -1.2, 1.38]} />
            {[1, 2, 3, 4].map((k) => <g key={k}><Line d={`M${at([k * Math.PI, 0])[0]} 100v8`} w={1.6} /><Note x={at([k * Math.PI, 0])[0] + [0, 12, 14, 14, -8][k]} y={k === 2 ? 121 : 93} size={13}>{k === 1 ? "π" : `${k}π`}</Note></g>)}
            <Line d={through(trace((s) => at([s, Math.sin(s)]), 0, 4 * Math.PI, 160))} color={INK} w={2.4} />
            {done && <><Line d={through([at([0, 0.5]), at([x, 0.5])])} color={HOT} w={2.2} /><Note x={26} y={at([0, 0.5])[1] + 5} at="end" color={HOT} size={15}>½</Note></>}
            {!done && <Dot x={at([x, 0])[0]} y={at([0, Math.sin(x)])[1]} r={6} color={HOT} />}
            {done && hits.map((h, i) => x >= h && <g key={h}><Dot x={at([h, 0])[0]} y={at([0, 0.5])[1]} r={6} color={GOOD} /><Note x={at([h, 0])[0] + (i % 2 ? 13 : -9)} y={at([0, 0.5])[1] - 9} color={GOOD}>{i + 1}</Note></g>)}
            {done && t > 4.4 ? <Note x={200} y={194} color={GOOD}>sin x = ½ two times in each turn</Note> : <Note x={200} y={194}>{done ? "2 sin x = 1, so sin x = ½" : "y = sin x, two full turns"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SineOfFive({ done }) {
  const [x, y, r] = [112, 112, 84];
  const p = [x + r * Math.cos(5), y - r * Math.sin(5)];
  return (
    <Scene label="An angle of 5 radians in a circle of radius 1" seconds={done ? 4.5 : 3.5} height={222} done={done}>
      {(t) => {
        const a = done ? 5 : 5 * soft(part(t, 0.1, 2.8));
        const b = done ? (5 - TAU) * soft(part(t, 1.2, 3)) : 0;
        const now = [x + r * Math.cos(a), y - r * Math.sin(a)];
        return (
          <>
            {done && <Arc x={x} y={y} r={r} from={-Math.PI / 2} to={Math.PI / 2} color={GOOD} fill={0.12} w={3} />}
            <Ring x={x} y={y} r={r} color={done ? SOFT : LINE} /><Line d={`M${x - r - 10} ${y}H${x + r + 12}M${x} ${y - r - 10}V${y + r + 10}`} w={1.4} color={SOFT} />
            {done && <Arc x={x} y={y} r={r} from={-Math.PI / 2} to={Math.PI / 2} color={GOOD} w={2.6} />}
            <Arc x={x} y={y} r={34} to={a} color={HOT} w={2.4} head /><Line d={through([[x, y], now])} color={INK} w={2.4} /><Dot x={now[0]} y={now[1]} r={6} color={HOT} />
            {a === 5 && <><Note x={x - 40} y={y - 26} at="end" color={HOT} size={15} clear>5</Note><Line d={`M${p[0]} ${p[1]}V${y}`} color={HOT} dash w={1.8} /></>}
            {done && <Arc x={x} y={y} r={58} to={b} color={GOOD} w={2.6} head />}
            {done ? <><Note x={214} y={52} at="start" color={INK}>sin⁻¹ gives only angles</Note><Note x={214} y={71} at="start" color={INK}>from −π/2 to π/2</Note>{t > 3 && <><Note x={214} y={146} at="start" color={GOOD} size={16}>5 − 2π = −1.28</Note><Note x={214} y={168} at="start">same place, same sine</Note></>}</> : <><Note x={232} y={88} at="start">an angle of 5 radians</Note><Note x={232} y={122} at="start" color={HOT}>Which angle does</Note><Note x={232} y={141} at="start" color={HOT}>sin⁻¹ give back?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** Right triangles with given slopes. In the solution each one stands on the long side of the one before. */
function StackedAngles({ done, label, slopes, names, short = names, start, sum }) {
  const at = grid(24, 190, 30);
  // The corner of the next triangle: go from the end of the long side at a right angle
  const corners = slopes.slice(1).reduce((list, slope) => {
    const [px, py] = list[list.length - 1];
    return [...list, [px - py * slope, py + px * slope]];
  }, [start]);
  const angle = ([px, py]) => Math.atan2(py, px);
  let left = slopes.length === 2 ? 87 : 69;
  return (
    <Scene label={label} seconds={done ? 5 : 0} height={206} done={done} later>
      {(t) => {
        if (!done) {
          return slopes.map((slope, i) => {
            const wide = 1 / slope;
            const x = left;
            left += wide * 36 + 46;
            const [x0, y, k] = [i === 2 ? 74 : x, slopes.length === 2 ? 118 : i === 2 ? 168 : 78, 36];
            return (
              <g key={i}>
                {range(Math.round(wide)).map((c) => <rect key={c} x={x0 + c * k} y={y - k} width={k} height={k} stroke={SOFT} strokeWidth="1.2" />)}
                <path d={`M${x0} ${y}H${x0 + wide * k}V${y - k}Z`} fill={HOT} fillOpacity="0.2" stroke={HOT} strokeWidth="2.2" />
                <Note x={x0 + (wide * k) / 2} y={y + 18} size={13}>{Math.round(wide)}</Note><Note x={x0 + wide * k + 9} y={y - k / 2 + 5} at="start" size={13}>1</Note>
                <Note x={x0 + (wide * k) / 2} y={y - k - 10} color={INK}>{names[i]}</Note>
              </g>
            );
          });
        }
        return (
          <>
            {range(7).map((i) => <Line key={i} d={through([at([i, 0]), at([i, 6])]) + through([at([0, i]), at([6, i])])} color={SOFT} w={1} />)}
            {corners.map((p, i) => {
              const show = part(t, i * 1.3 - 1, i * 1.3);
              const from = i ? corners[i - 1] : [start[0], 0];
              const far = i === 2 ? 172 : 124;
              return show > 0 && (
                <g key={i} opacity={show}>
                  <path d={through([at([0, 0]), at(from), at(p)], true)} fill={HOT} fillOpacity={i % 2 ? 0.34 : 0.18} stroke={HOT} strokeWidth="1.8" />
                  <Note x={24 + far * Math.cos((angle(p) + (i ? angle(from) : 0)) / 2)} y={195 - far * Math.sin((angle(p) + (i ? angle(from) : 0)) / 2)} color={INK} size={13}>{short[i]}</Note>
                </g>
              );
            })}
            {t > 0.2 + slopes.length * 1.3 && <><Line d={through([at([0, 0]), at([5.9, 5.9])])} color={GOOD} w={3} /><Note x={at([6, 0])[0] + 14} y={60} at="start" color={GOOD} size={16}>{sum}</Note><Note x={at([6, 0])[0] + 14} y={84} at="start">as far across as up:</Note><Note x={at([6, 0])[0] + 14} y={103} at="start">the slope is 1</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
export const TwoSlopes = (p) => <StackedAngles {...p} label="Two right triangles with the slopes 1/2 and 1/3" slopes={[1 / 2, 1 / 3]} names={["A", "B"]} start={[6, 3]} sum="A + B = 45°" />;
export const ThreeTangents = (p) => <StackedAngles {...p} label="Right triangles with the slopes 1/3, 1/3 and 1/7" slopes={[1 / 3, 1 / 3, 1 / 7]} names={["tan⁻¹ ⅓", "tan⁻¹ ⅓", "tan⁻¹ 1/7"]} short={["⅓", "⅓", "1/7"]} start={[6, 2]} sum="together 45° = π/4" />;

export function ThreeSines({ done }) {
  const at = grid(28, 100, 56, 64);
  return (
    <Scene label="The curves sin x, sin 3x and sin 5x in one turn" seconds={6} height={214} done={done}>
      {(t) => {
        if (!done) {
          const x = (TAU * t) / 6;
          return (
            <>
              <Cross at={at} box={[-0.3, 6.6, -1.2, 1.4]} />
              {[[5, LINE, 1.6], [3, INK, 1.8], [1, HOT, 2.4]].map(([k, color, w]) => <g key={k}><Line d={through(trace((s) => at([s, Math.sin(k * s)]), 0, TAU, 150))} color={color} w={w} /><Dot x={at([x, 0])[0]} y={at([0, Math.sin(k * x)])[1]} r={5} color={color} /></g>)}
              <Line d={through([at([x, -1.1]), at([x, 1.1])])} color={LINE} w={1.2} dash />
              <Note x={70} y={204} color={HOT}>sin x</Note><Note x={134} y={204} color={INK}>sin 3x</Note><Note x={204} y={204} color={LINE}>sin 5x</Note><Note x={392} y={204} at="end">When is the sum zero?</Note>
            </>
          );
        }
        const [x, y, r] = [110, 107, 70];
        const spot = (deg, far = r) => [x + far * Math.cos(rad(deg)), y - far * Math.sin(rad(deg))];
        return (
          <>
            <Ring x={x} y={y} r={r} color={LINE} /><Line d={`M${x - r - 8} ${y}H${x + r + 8}M${x} ${y - r - 8}V${y + r + 8}`} color={SOFT} w={1.4} />
            {[0, 60, 120, 180, 240, 300].map((deg, i) => t >= i * 0.42 && <g key={deg}><Dot x={spot(deg)[0]} y={spot(deg)[1]} r={6} color={HOT} /><Note x={spot(deg, r + 19)[0]} y={spot(deg, r + 19)[1] + 5 + (deg % 180 ? 0 : -12)} size={13}>{`${deg}°`}</Note></g>)}
            {[60, 120, 240, 300].map((deg, i) => t > 3 + i * 0.35 && <Ring key={deg} x={spot(deg)[0]} y={spot(deg)[1]} r={10.5} color={INK} w={2.2} />)}
            <Note x={222} y={36} at="start" color={INK}>sin 3x (1 + 2 cos 2x) = 0</Note>
            {t > 2 && <><Dot x={229} y={72} r={6} color={HOT} /><Note x={245} y={77} at="start">sin 3x = 0: 6 places</Note></>}
            {t > 3 && <><Ring x={229} y={104} r={8} color={INK} /><Note x={245} y={109} at="start">cos 2x = −½: 4 of them</Note></>}
            {t > 4.6 && <><Note x={245} y={129} at="start">all in the list already</Note><Note x={222} y={172} at="start" color={GOOD} size={16}>6 solutions</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function SlicesOfAnAngle({ done }) {
  const [x, y, r] = [30, 212, 188];
  const end = (a, far = r) => [x + far * Math.cos(a), y - far * Math.sin(a)];
  return (
    <Scene label="Angles whose tangents are 1/3, 1/7, 1/13 and so on" seconds={done ? 5.5 : 3.6} height={228} done={done}>
      {(t) => {
        if (!done) {
          return (
            <>
              {[3, 7, 13].map((wide, i) => {
                const show = part(t, i - 0.8, i);
                const y0 = 62 + i * 58;
                return show > 0 && <g key={wide} opacity={show}><path d={`M44 ${y0}H${44 + wide * 23}V${y0 - 23}Z`} fill={HOT} fillOpacity="0.22" stroke={HOT} strokeWidth="2.2" /><Note x={44 + wide * 11.5} y={y0 + 17} size={13}>{`1 + ${i + 1} + ${(i + 1) ** 2} = ${wide}`}</Note><Note x={44 + wide * 23 + 9} y={y0 - 7} at="start" size={13}>1</Note><Note x={34} y={y0 - 2} at="end" size={13}>{`r = ${i + 1}`.slice(-1)}</Note></g>;
              })}
              <Note x={20} y={18} size={13}>r</Note><Note x={392} y={40} at="end">nine such angles,</Note><Note x={392} y={59} at="end">up to r = 9</Note><Note x={200} y={218} color={HOT}>How large are they together?</Note>
            </>
          );
        }
        const n = Math.min(9, Math.floor((t - 0.3) / 0.42));
        return (
          <>
            <Line d={`M${x - 14} ${y}H${x + r + 6}M${x} ${y + 8}V${y - r - 8}`} w={1.4} />
            {range(Math.max(0, n)).map((i) => <Arc key={i} x={x} y={y} r={r} from={Math.atan(i + 1)} to={Math.atan(i + 2)} color={HOT} fill={i % 2 ? 0.45 : 0.22} w={1.6} />)}
            {range(Math.max(0, n) + 1).map((i) => <Line key={i} d={through([[x, y], end(Math.atan(i + 1))])} color={i === 0 || i === 9 ? GOOD : HOT} w={i === 0 || i === 9 ? 2.4 : 1.2} />)}
            {[1, 2, 3].map((v) => v <= n + 1 && <Note key={v} x={end(Math.atan(v), r + 13)[0] + 2} y={end(Math.atan(v), r + 13)[1] + 6} at={v === 1 ? "start" : "middle"} size={13} color={v === 1 ? GOOD : TEXT}>{v === 1 ? "tan = 1" : v}</Note>)}
            <Note x={214} y={48} at="start" color={INK}>{n < 1 ? "" : `slice ${n}: tan⁻¹ ${n + 1} − tan⁻¹ ${n}`}</Note>
            {n === 9 && t > 4.4 && <><Note x={214} y={116} at="start" color={GOOD}>S = tan⁻¹ 10 − tan⁻¹ 1</Note><Note x={214} y={146} at="start" color={GOOD} size={16}>tan S = 9/11</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoTurningArrows({ done }) {
  const at = grid(130, 112, 13.6); // The middle stands for 3, the number that is always added
  return (
    <Scene label="An arrow of length 5 and an arrow of length 3 that stays 60° ahead of it" seconds={7} height={226} done={done}>
      {(t) => {
        const a = (TAU * t) / 7 - (done ? Math.atan2(1.5 * Math.sqrt(3), 6.5) : -0.3); // In the solution it starts and ends at the largest value
        const p = [5 * Math.cos(a), 5 * Math.sin(a)];
        const q = [p[0] + 3 * Math.cos(a + Math.PI / 3), p[1] + 3 * Math.sin(a + Math.PI / 3)];
        const ends = [[7, "10"], [-7, "−4"]];
        return (
          <>
            <Line d={through([at([-8.9, 0]), at([8.9, 0])])} w={1.6} /><Dot x={at([0, 0])[0]} y={112} r={4} />
            {done && <Ring x={at([0, 0])[0]} y={112} r={7 * 13.6} color={GOOD} dash w={1.6} />}
            <Arrow from={at([0, 0])} to={at(p)} color={HOT} w={2.6} /><Arrow from={at(p)} to={at(q)} color={INK} w={2.6} />
            <Note x={at([p[0] * 0.5, 0])[0] + 13 * Math.sin(a)} y={at([0, p[1] * 0.5])[1] + 5 + 13 * Math.cos(a)} color={HOT} clear>5</Note>
            <Note x={at([(p[0] + q[0]) / 2, 0])[0] + 12 * Math.sin(a + 1.05)} y={at([0, (p[1] + q[1]) / 2])[1] + 5 + 12 * Math.cos(a + 1.05)} color={INK} clear>3</Note>
            {done && <><Arrow from={at([0, 0])} to={at(q)} color={GOOD} w={2.8} /><Line d={through([at(q), at([q[0], 0])])} color={GOOD} dash w={1.6} /><Dot x={at([q[0], 0])[0]} y={112} r={6} color={GOOD} /></>}
            {done && ends.map(([v, words]) => <g key={v}><Line d={`M${at([v, 0])[0]} 105v14`} color={GOOD} w={2.4} /><Note x={at([v, 0])[0] + (v > 0 ? 16 : -14)} y={134} color={GOOD} size={16}>{words}</Note></g>)}
            <Note x={at([0, 0])[0]} y={132} size={13} clear>3</Note>
            {done ? <><Note x={392} y={30} at="end" color={GOOD}>both together: 7</Note><Note x={392} y={52} at="end">3 − 7 = −4</Note><Note x={392} y={72} at="end">3 + 7 = 10</Note></> : <><Note x={392} y={30} at="end">Start at 3 and add both.</Note><Note x={392} y={50} at="end">How far left and right</Note><Note x={392} y={70} at="end">can the end go?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function KnownTriangle({ done }) {
  const at = grid(26, 168, 12);
  const [A, B, C] = [[0, 0], [9, 12], [14, 0]];
  return (
    <Scene label="A triangle with the sides 13, 14 and 15" seconds={done ? 6 : 0} height={226} done={done} later>
      {(t) => {
        const show = (i) => (done ? part(t, 0.2 + i * 1.5, 0.9 + i * 1.5) : 0);
        return (
          <>
            {show(2) > 0 && <Ring x={at([7, 0])[0]} y={at([0, 4.125])[1]} r={8.125 * 12} color={LINE} w={2} opacity={show(2)} />}
            <path d={through([A, B, C].map(at), true)} fill={HOT} fillOpacity="0.12" stroke={INK} strokeWidth="2.6" />
            {show(1) > 0 && <><Ring x={at([8, 0])[0]} y={at([0, 4])[1]} r={48 * soft(show(1))} color={GOOD} w={2.4} /><Line d={through([at([8, 4]), at([8, 0])])} color={GOOD} w={1.8} /></>}
            {show(0) > 0 && <Line d={through([at(B), at([9, 12 - 12 * show(0)])])} color={HOT} w={2.2} />}
            <Note x={at(A)[0] - 11} y={at(A)[1] + 14} color={INK}>A</Note><Note x={at(B)[0] + 4} y={at(B)[1] - 7} color={INK}>B</Note><Note x={at(C)[0] + 11} y={at(C)[1] + 14} color={INK}>C</Note>
            <Note x={at([4, 0])[0] - 8} y={at([0, 6.4])[1]} at="end">15</Note><Note x={at([12, 0])[0] + 9} y={at([0, 6.4])[1]} at="start">13</Note>
            {done && show(0) === 1 ? <><Note x={at([4.5, 0])[0]} y={at(A)[1] + 17} color={HOT}>9</Note><Note x={at([11.5, 0])[0]} y={at(A)[1] + 17} color={HOT}>5</Note><Note x={at([9, 0])[0] - 5} y={at([0, 8.9])[1]} at="end" color={HOT} size={13}>12</Note></> : <Note x={at([7, 0])[0]} y={at(A)[1] + 17}>14</Note>}
            {!done && <><Note x={250} y={60} at="start">a = 13, b = 14, c = 15</Note><Note x={250} y={92} at="start" color={HOT}>area, inner circle,</Note><Note x={250} y={111} at="start" color={HOT}>outer circle, cos B?</Note></>}
            {show(0) === 1 && <Note x={236} y={36} at="start" color={HOT}>area ½ · 14 · 12 = 84</Note>}
            {show(1) === 1 && <Note x={236} y={72} at="start" color={GOOD}>r = 84/21 = 4</Note>}
            {show(2) === 1 && <Note x={236} y={108} at="start" color={INK}>R = 65/8 (not 65/4)</Note>}
            {done && t > 5 && <><Note x={236} y={144} at="start">9/15 = 3/5 is cos A,</Note><Note x={236} y={163} at="start">cos B is 33/65</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function CircleAndTwoLines({ done }) {
  const at = grid(118, 112, 78);
  const v = (Math.sqrt(7) - 1) / 4; // From cos x − sin x = ½ on the circle
  const points = [[v + 0.5, v], [-v, -v - 0.5], [-v, v + 0.5], [v + 0.5, -v]];
  return (
    <Scene label="The point (cos x, sin x) runs round a circle of radius 1" seconds={6} height={224} done={done}>
      {(t) => {
        const a = 0.5 + (TAU * t) / 6;
        const p = [Math.cos(a), Math.sin(a)];
        const [one, two] = [part(t, 0.3, 1.5), part(t, 2.6, 3.8)];
        const line = (sign, share) => through([at([1.28, sign * 0.78]), at([mix(1.28, -0.86, share), sign * mix(0.78, -1.36, share)])]);
        return (
          <>
            <Cross at={at} box={[-1.3, 1.74, -1.3, 1.36]} names={["cos x", "sin x"]} /><Ring x={118} y={112} r={78} color={INK} w={2.2} />
            {!done && <><Line d={through([at([0, 0]), at([p[0], 0])])} color={INK} w={4} /><Line d={through([at([p[0], 0]), at(p)])} color={HOT} w={4} /><Mark at={at} p={p} dx={14 * p[0]} dy={5 - 14 * p[1]} side="middle" color={HOT}>x</Mark></>}
            {done && <><Line d={line(1, one)} color={HOT} w={2.4} />{two > 0 && <Line d={line(-1, two)} color={HOT} w={2.4} />}{points.map((q, i) => (i < 2 ? one === 1 : two === 1) && <Dot key={i} x={at(q)[0]} y={at(q)[1]} r={6} color={GOOD} />)}</>}
            {done ? <><Note x={264} y={76} at="start" color={HOT}>cos x − sin x = ½</Note>{two > 0 && <Note x={264} y={102} at="start" color={HOT}>cos x + sin x = ½</Note>}{t > 4 && <><Note x={264} y={146} at="start" color={GOOD} size={16}>4 solutions</Note><Note x={264} y={168} at="start">2 on each line</Note></>}</> : <><Note x={264} y={84} at="start" color={INK}>sin(π cos x)</Note><Note x={264} y={110} at="start">and</Note><Note x={264} y={136} at="start" color={HOT}>cos(π sin x)</Note><Note x={264} y={168} at="start">are equal where?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
