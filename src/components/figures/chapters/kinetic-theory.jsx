import { Arrow, Axes, Dot, Line, Note, Scene } from "../kit";
import { BAD, GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, part, range, soft, through, trace } from "../math";
import { Bars, Gas, Heat, Thermo } from "./kit-physics-a";

const Vessel = ({ x, y, w, h, children }) => <><rect x={x} y={y} width={w} height={h} rx="5" stroke={INK} strokeWidth="2.6" fill="var(--bg-tertiary)" /><Note x={x + w / 2} y={y + h + 20}>{children}</Note></>;

export function SameTemperature({ done }) {
  return (
    <Scene label="Oxygen and hydrogen in two vessels at the same temperature" seconds={done ? 6 : 0} height={done ? 222 : 160} done={done} later>
      {(t) => (
        <>
          <Vessel x={20} y={14} w={170} h={110}>{done ? "oxygen: slow and heavy" : "oxygen at 300 K"}</Vessel>
          <Vessel x={210} y={14} w={170} h={110}>{done ? "hydrogen: 4 times as fast" : "hydrogen at 300 K"}</Vessel>
          <Gas x={20} y={14} w={170} h={110} n={8} r={7} pair way={16 * t} color={INK} />
          <Gas x={210} y={14} w={170} h={110} n={8} r={3.6} pair way={64 * t} first={3} />
          {done && t > 0.6 && (
            <>
              <Note x={200} y={176} color={GOOD}>average energy of the motion</Note>
              <rect x="55" y="188" width={100 * part(t, 0.6, 2)} height="14" rx="3" fill={GOOD} /><rect x="245" y="188" width={100 * part(t, 0.6, 2)} height="14" rx="3" fill={GOOD} />
              {t > 2 && <Note x={200} y={201} color={GOOD} size={18}>=</Note>}
            </>
          )}
        </>
      )}
    </Scene>
  );
}

export function WarmGas({ done }) {
  const litre = 38;
  return (
    <Scene label="A gas under a piston that can move. It has 2 L at 27 °C and is heated." seconds={done ? 5 : 0} height={220} done={done} later>
      {(t) => {
        const share = done ? soft(part(t, 0.6, 3.6)) : 0;
        const volume = mix(2, 3, share);
        const top = 168 - volume * litre;
        return (
          <>
            <rect x="60" y={top} width="110" height={168 - top} fill={HOT} fillOpacity={0.12 + 0.12 * share} />
            <Gas x={60} y={top} w={110} h={168 - top} n={11} way={34 * t} />
            <Line d="M58 36V170H172V36" color={INK} w={3} />
            <path d={`M61 ${top - 4}H169`} stroke={INK} strokeWidth="8" strokeLinecap="butt" /><Line d={`M115 ${top - 8}V${top - 24}`} color={INK} w={3} />
            <Heat x={115} y={204} t={t} on={share < 1} />
            <Line d={`M178 ${168 - 2 * litre}h12`} w={1.6} /><Note x={196} y={173 - 2 * litre} at="start">2 L</Note>
            {share === 1 && <><Line d={`M178 ${168 - 3 * litre}h12`} color={GOOD} w={1.6} /><Note x={196} y={173 - 3 * litre} at="start" color={GOOD}>3 L, × 1.5</Note></>}
            {!done && <Note x={196} y={173 - 2.9 * litre} at="start" color={HOT}>? L at 177 °C</Note>}
            <Thermo x={318} y={176} h={132} share={mix(300, 450, share) / 520}>{share === 1 ? "177 °C" : share ? "" : "27 °C"}</Thermo>
            {done && <Note x={336} y={102} at="start" color={share === 1 ? GOOD : INK}>{Math.round(mix(300, 450, share))} K</Note>}
            {share === 1 && <Note x={336} y={122} at="start" color={GOOD} size={13}>× 1.5</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function OxygenHeated({ done }) {
  const speed = 60;
  // The speed of the oxygen goes evenly from 1/4 to 1 of that of the hydrogen, so its temperature goes with the square
  const [from, to] = [0.8, 5];
  const speedAt = (t) => mix(1 / 4, 1, part(t, from, to));
  const way = (t) => (t < from ? t / 4 : from / 4 + ((1 / 4 + speedAt(t)) / 2) * (Math.min(t, to) - from) + Math.max(0, t - to));
  return (
    <Scene label="Hydrogen at 300 K and oxygen. Their molecules shall be equally fast." seconds={6} height={done ? 188 : 160} done={done}>
      {(t) => {
        const share = done ? speedAt(t) : 1;
        const kelvin = Math.round((300 * 16 * share * share) / 10) * 10;
        return (
          <>
            <Vessel x={20} y={14} w={160} h={110}>hydrogen, 300 K</Vessel>
            <Vessel x={196} y={14} w={160} h={110}>{done ? `oxygen, ${kelvin} K` : "oxygen, ? K"}</Vessel>
            <Gas x={20} y={14} w={160} h={110} n={9} r={3.6} pair way={speed * t} />
            <Gas x={196} y={14} w={160} h={110} n={9} r={7} pair way={speed * (done ? way(t) : t)} color={INK} first={4} />
            {done && <Thermo x={380} y={132} h={122} share={kelvin / 5000} />}
            {done && t >= to && <Note x={200} y={176} color={GOOD} size={15}>16 times the mass needs 16 times T: 4800 K</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const Pair = ({ x, y, length = 15, r = 7, turn = 0, color = HOT }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}><path d={`M${-length} 0H${length}`} stroke={LINE} strokeWidth="5" /><circle cx={-length} r={r} fill={color} /><circle cx={length} r={r} fill={color} /></g>
);
export function WaysToMove({ done }) {
  return (
    <Scene label="A stiff molecule made of two atoms" seconds={done ? 7 : 0} height={done ? 236 : 150} done={done} later>
      {(t) => {
        if (!done) return <><Pair x={200} y={64} length={40} r={18} /><Note x={200} y={126} color={HOT} size={15}>In how many ways can it move and turn?</Note></>;
        const swing = Math.sin((TAU * t) / 3.5);
        const seen = (i) => t > 0.4 + i * 0.7;
        const cells = [
          ["left and right", (x, y, color) => <><Pair x={x + 18 * swing} y={y} color={color} /><Arrow from={[x - 22, y + 20]} to={[x + 22, y + 20]} color={LINE} w={1.4} both /></>],
          ["up and down", (x, y, color) => <><Pair x={x} y={y + 13 * swing} color={color} /><Arrow from={[x + 38, y - 18]} to={[x + 38, y + 20]} color={LINE} w={1.4} both /></>],
          ["to and fro", (x, y, color) => <Pair x={x} y={y} color={color} length={15 * (1 + 0.4 * swing)} r={7 * (1 + 0.4 * swing)} />],
          ["turns flat", (x, y, color) => <Pair x={x} y={y} color={color} turn={80 * t} />],
          ["turns to you", (x, y, color) => { const [c, s] = [Math.cos((TAU * t) / 4 + 0.9), Math.sin((TAU * t) / 4 + 0.9)]; return <g transform={`translate(${x} ${y})`}><path d={`M${-17 * c} 0H${17 * c}`} stroke={LINE} strokeWidth="5" />{[-1, 1].sort((a, b) => (a - b) * s).map((side) => <circle key={side} cx={17 * c * side} r={7 + 2 * s * side} fill={color} stroke="var(--stage)" />)}</g>; }],
          ["about its own line", (x, y) => <><Pair x={x} y={y} color={LINE} /><path d={`M${x - 30} ${y + 9}a5 11 0 1 1 0 -14`} stroke={LINE} strokeWidth="1.8" /></>],
        ];
        return (
          <>
            {cells.map(([words, draw], i) => {
              const [x, y] = [70 + (i % 3) * 130, i < 3 ? 34 : 132];
              if (!seen(i)) return <g key={words}><Pair x={x} y={y} color={LINE} /></g>;
              return <g key={words}>{draw(x, y, HOT)}<Note x={x} y={y + 44} color={i < 5 ? GOOD : BAD} size={13}>{i < 5 ? `${i + 1}  ${words}` : words}</Note>{i === 5 && <><Line d={`M${x - 14} ${y - 14}l28 28m0 -28l-28 28`} color={BAD} /><Note x={x} y={y + 60} color={BAD} size={13}>takes no energy</Note></>}</g>;
            })}
            {t > 5 && <Note x={145} y={222} color={GOOD} size={15}>f = 5, so γ = 1 + 2/5 = 1.4</Note>}
          </>
        );
      }}
    </Scene>
  );
}

// One molecule flies between others that are drawn at rest. The way is worked out once, one step for each half pixel.
const OTHERS = [[24, 20], [76, 44], [112, 16], [150, 58], [98, 84], [38, 88], [144, 100], [16, 54], [62, 12], [114, 50], [66, 110], [146, 24], [108, 114], [50, 34], [16, 112]];
const FLIGHT = (() => {
  let [x, y, vx, vy] = [69, 64, Math.cos(5.59), Math.sin(5.59)];
  const points = [[x, y]];
  const hits = [];
  for (let i = 1; i < 1400; i++) {
    for (const [ox, oy] of OTHERS) {
      const [dx, dy] = [x - ox, y - oy];
      const far = Math.hypot(dx, dy);
      const into = (vx * dx + vy * dy) / far;
      if (far < 11 && into < 0) { [vx, vy] = [vx - (2 * into * dx) / far, vy - (2 * into * dy) / far]; hits.push([i, x, y]); }
    }
    if ((x < 6 && vx < 0) || (x > 164 && vx > 0)) vx = -vx;
    if ((y < 6 && vy < 0) || (y > 118 && vy > 0)) vy = -vy;
    [x, y] = [x + vx / 2, y + vy / 2];
    points.push([x, y]);
  }
  return { points, hits };
})();
const Flyer = ({ x, y, way }) => {
  const now = Math.min(FLIGHT.points.length - 1, Math.round(way * 2));
  const hits = FLIGHT.hits.filter(([i]) => i <= now);
  return (
    <g transform={`translate(${x} ${y})`}>
      {OTHERS.map(([ox, oy]) => <circle key={`${ox} ${oy}`} cx={ox} cy={oy} r="5.5" fill={LINE} />)}
      <Line d={through(FLIGHT.points.slice(0, now + 1).filter((_, i) => i % 6 === 0 || i === now))} color={HOT} w={1.6} />
      {hits.map(([i, hx, hy]) => <circle key={i} cx={hx} cy={hy} r="2.6" fill={INK} />)}
      <Dot x={FLIGHT.points[now][0]} y={FLIGHT.points[now][1]} r={5.5} color={HOT} />
    </g>
  );
};
export function FreePath({ done }) {
  return (
    <Scene label="A molecule flies in a closed vessel and hits other molecules on its way" seconds={5} height={done ? 190 : 176} done={done}>
      {(t) => (done
        ? <>
            <Vessel x={20} y={10} w={170} h={124}>T</Vessel><Flyer x={20} y={10} way={50 * t} />
            <Vessel x={210} y={10} w={170} h={124}>2T: √2 times as fast</Vessel><Flyer x={210} y={10} way={70.7 * t} />
            <Note x={200} y={180} color={GOOD}>The same molecules in the way: the same steps</Note>
          </>
        : <><Vessel x={115} y={10} w={170} h={124}>closed vessel at T</Vessel><Flyer x={115} y={10} way={50 * t} /><Note x={300} y={78} at="start" color={HOT}>and at 2T ?</Note></>
      )}
    </Scene>
  );
}

const fold = (value) => 1 - Math.abs((((value % 2) + 2) % 2) - 1);
const PAIRS = range(7).map((i) => ({ x: (i * 0.618 + 0.2) % 1, y: (i * 0.383 + 0.15) % 1, angle: 0.6 + i * 1.9, spin: i * 50 }));
export function BreakUp({ done }) {
  const [hot, apart] = [1.6, 3];
  const [w, h, v] = [236, 116, 34];
  // Way of the molecules: speed v at first, then √2 v at twice the temperature
  const pairWay = (t) => v * (Math.min(t, hot) + Math.SQRT2 * clamp(t - hot, 0, apart - hot));
  return (
    <Scene label="Nitrogen molecules in a vessel. Heating breaks them into atoms." seconds={done ? 6 : 4} height={done ? 186 : 170} done={done}>
      {(t) => {
        const broken = done && t > apart;
        const at = ({ x, y, angle }, way) => [fold(x + (way * Math.cos(angle)) / w), fold(y + (way * Math.sin(angle)) / h)];
        const way = done ? pairWay(t) : v * t;
        return (
          <>
            <rect x="20" y="14" width={w + 24} height={h + 24} rx="5" stroke={INK} strokeWidth="2.6" fill="var(--bg-tertiary)" />
            {PAIRS.map((p, i) => {
              const [x, y] = at(p, way);
              if (!broken) return <g key={i} transform={`translate(${32 + x * w} ${26 + y * h}) rotate(${p.spin + way * 1.6})`}><path d="M-6 0H6" stroke={LINE} strokeWidth="4" /><circle cx="-6" r="5.5" fill={HOT} /><circle cx="6" r="5.5" fill={HOT} /></g>;
              return [0, 1].map((k) => {
                const [ax, ay] = at({ x, y, angle: p.angle + 1 + k * 2.4 }, 2 * v * (t - apart));
                return <circle key={`${i}${k}`} cx={32 + ax * w} cy={26 + ay * h} r="5.5" fill={HOT} />;
              });
            })}
            {done && <Heat x={150} y={182} t={t} on={t > 0.8 && t < apart} />}
            <Note x={294} y={48} at="start" color={INK}>T</Note><Note x={294} y={68} at="start">N₂: v</Note>
            {done ? t > hot && <><Note x={294} y={98} at="start" color={INK}>2T</Note><Note x={294} y={118} at="start">N₂: 1.41 v</Note></> : <><Note x={294} y={98} at="start" color={HOT}>2T, broken</Note><Note x={294} y={118} at="start" color={HOT}>N: ? v</Note></>}
            {broken && <Note x={294} y={138} at="start" color={GOOD}>N atoms: 2 v</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const INSIDE = range(12).map((i) => [2 * ((i * 0.755 + 0.1) % 1) - 1, 98 + 72 * ((i * 0.57 + 0.2) % 1)]);
export function OpenFlask({ done }) {
  return (
    <Scene label="An open flask with air is heated from 27 °C to 127 °C" seconds={done ? 6 : 0} height={220} done={done} later>
      {(t) => {
        const share = done ? soft(part(t, 0.5, 4.4)) : 0;
        const gone = [1.2, 2.4, 3.6].filter((start) => t > start + 0.9).length;
        return (
          <>
            <path d="M104 22V74L46 168Q42 180 56 180H184Q198 180 194 168L136 74V22" stroke={INK} strokeWidth="2.8" fill="var(--bg-tertiary)" />
            {INSIDE.map(([dx, dy], i) => {
              const wide = 4 + (dy - 74) * 0.62; // The flask is narrow at its top
              const home = [120 + dx * wide + 4 * Math.sin(t * (2 + (i % 3)) + i), dy + 4 * Math.cos(t * (2 + (i % 4)) + 2 * i)];
              const start = [1.2, 2.4, 3.6][i];
              if (!done || i > 2 || t < start) return <Dot key={i} x={home[0]} y={home[1]} r={5} color={HOT} />;
              const [neck, up, out] = [part(t, start, start + 0.4), part(t, start + 0.4, start + 0.8), part(t, start + 0.8, start + 1.6)];
              return <Dot key={i} x={mix(home[0], 120, neck) + out * (46 + i * 24)} y={mix(mix(home[1], 78, neck), 18, up) + out * (8 + i * 9)} r={5} color={INK} />;
            })}
            <Heat x={120} y={216} t={t} on={share < 1} />
            <Thermo x={250} y={184} h={134} share={mix(300, 400, share) / 460}>{share === 1 ? "127 °C" : share ? "" : "27 °C"}</Thermo>
            {done
              ? <><Note x={274} y={96} at="start" color={INK}>{Math.round(mix(300, 400, share))} K</Note><Note x={274} y={122} at="start">{12 - gone} of 12 inside</Note>{t > 4.6 && <Note x={274} y={148} at="start" color={GOOD} size={15}>25% has left</Note>}</>
              : <><Note x={274} y={96} at="start" color={HOT}>up to 127 °C</Note><Note x={274} y={118} at="start" color={HOT}>how much leaves?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function VesselStops({ done }) {
  const stop = 2.2;
  return (
    <Scene label="A closed vessel with argon moves at 100 m/s and stops suddenly" seconds={5} height={done ? 190 : 150} done={done}>
      {(t) => {
        const x = 16 + (Math.min(t, stop) / stop) * 150;
        const still = t >= stop;
        return (
          <>
            <Line d="M12 128H388" />
            {!still && <Line d={[36, 66, 96].map((y, i) => `M${x - 8} ${y}h${-Math.min(x - 14, 18 + i * 6)}`).join("")} color={SOFT} />}
            <rect x={x} y="18" width="130" height="100" rx="5" stroke={INK} strokeWidth="3.4" fill="var(--bg-tertiary)" />
            <circle cx={x + 26} cy="122" r="6" fill={INK} /><circle cx={x + 104} cy="122" r="6" fill={INK} />
            {range(9).map((i) => {
              const [px, py] = [x + 27 + (i % 3) * 38 + 3 * Math.sin(5 * t + 2 * i), 36 + Math.floor(i / 3) * 31 + 3 * Math.cos(4 * t + i)];
              const angle = done ? (i * 2.4 + 1) * soft(part(t, stop, stop + 0.7)) : 0;
              return <g key={i}><Dot x={px} y={py} r={4.5} color={HOT} />{(!still || done) && <Arrow from={[px, py]} to={[px + 17 * Math.cos(angle), py + 17 * Math.sin(angle)]} w={1.6} />}</g>;
            })}
            {!still && <Note x={x + 142} y={72} at="start" color={HOT}>100 m/s</Note>}
            {still && !done && <Note x={312} y={72} at="start" color={HOT} size={15}>ΔT = ?</Note>}
            {still && done && <><Note x={312} y={54} at="start" color={GOOD} size={15}>16.0 K</Note><Note x={312} y={74} at="start" color={GOOD}>warmer</Note></>}
            {done && <Note x={200} y={154}>{still ? "now every molecule goes its own way" : "all molecules share one motion: 200 J per mole"}</Note>}
            {done && t > stop + 0.8 && <Note x={200} y={178} color={GOOD} size={15}>200 J = 3/2 · R · ΔT</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SpeedCurve({ done }) {
  const [x0, y0, unit] = [56, 164, 118];
  const at = (v) => [x0 + v * unit, y0 - 330 * v * v * Math.exp(-v * v)];
  const marks = [[1, "most probable", HOT, 0.8], [Math.sqrt(4 / Math.PI), "average", LINE, 1.7], [Math.sqrt(1.5), "rms", GOOD, 2.6]];
  return (
    <Scene label="How the speeds of the molecules of a gas are spread" seconds={done ? 4 : 0} height={done ? 216 : 192} done={done} later>
      {(t) => (
        <>
          <Axes x={x0} y={y0} right={320} up={146} xName="speed" yName="number of molecules" low />
          <path d={through([...trace(at, 0, 2.6, 80), [x0 + 2.6 * unit, y0], [x0, y0]], true)} fill={HOT} fillOpacity="0.12" />
          <Line d={through(trace(at, 0, 2.6, 80))} color={INK} w={2.6} />
          {!done && <Note x={312} y={48} color={HOT}>most probable, rms: ?</Note>}
          {done && marks.map(([v, words, color, start], i) => t > start && (
            <g key={words}><Line d={`M${at(v)[0]} ${y0}V${at(v)[1]}`} color={color} w={2.4} /><Line d={`M${at(v)[0]} ${at(v)[1] + 10}L268 ${42 + i * 22}`} color={color} w={1} opacity="0.6" /><Note x={274} y={47 + i * 22} at="start" color={color === LINE ? undefined : color}>{words}</Note></g>
          ))}
          {done && t > 3.3 && <Note x={200} y={208} color={GOOD}>Only T changes this curve, not the pressure</Note>}
        </>
      )}
    </Scene>
  );
}

export function TinyHole({ done }) {
  const N = 24;
  const half = 5.82;
  const [pace, seconds] = done ? [2, 6.4] : [1, 3.4]; // With the solution 2 s pass in each second
  const leaves = (i) => half * Math.log2(N / (N - i - 0.5));
  return (
    <Scene label="A small container with nitrogen has a tiny hole that opens into empty space" seconds={seconds} height={done ? 212 : 150} done={done}>
      {(t) => {
        const now = t * pace;
        const left = range(N).filter((i) => leaves(i) > now).length;
        const graph = ([s, p]) => [236 + s * 11, 158 - p * 112];
        return (
          <>
            <rect x="20" y="18" width="130" height="112" rx="5" stroke={INK} strokeWidth="3" fill="var(--bg-tertiary)" />
            <path d="M150 67V81" stroke="var(--stage)" strokeWidth="6" strokeLinecap="butt" />
            {range(N).map((i) => {
              const start = leaves(i) / pace - 0.35;
              const p = <Gas key={i} x={20} y={18} w={130} h={112} n={1} first={i} way={30 * Math.min(t, start)} />;
              if (t < start) return p;
              return <Dot key={i} x={150 + (t - start - 0.35) * 110} y={74 + (t - start - 0.35) * ((i % 5) - 2) * 12} r={4} color={HOT} opacity={clamp(1.6 - (t - start) * 1.6)} />;
            })}
            {done
              ? <>
                  <Note x={85} y={154}>{left} of 24 inside</Note>
                  <Axes x={236} y={158} right={152} up={132} xName="t in s" yName="pressure" xTicks={[[graph([half, 0])[0], "5.82"]]} yTicks={[[graph([0, 1])[1], "1"], [graph([0, 0.5])[1], "½"]]} />
                  <Line d={`M236 ${graph([0, 0.5])[1]}H${graph([half, 0])[0]}V158`} dash color={SOFT} w={1.5} />
                  <Line d={through(trace((s) => graph([s, 0.5 ** (s / half)]), 0, 12.8, 50))} color={SOFT} w={2} />
                  <Line d={through(trace((s) => graph([s, 0.5 ** (s / half)]), 0, now || 0.01, 50))} color={GOOD} w={2.6} />
                  <Dot x={graph([now, 0])[0]} y={graph([0, 0.5 ** (now / half)])[1]} />
                  <Note x={200} y={204} color={GOOD}>Equal times take away equal fractions: ½, then ½ again</Note>
                </>
              : <><Note x={200} y={52} at="start">empty space</Note><Note x={200} y={110} at="start" color={HOT}>half the pressure after ? s</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
