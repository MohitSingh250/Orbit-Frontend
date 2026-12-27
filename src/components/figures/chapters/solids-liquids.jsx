import { Arrow, Axes, Block, Dot, Flow, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, along, clamp, mix, part, range, soft, through, trace } from "../math";
import { Heat } from "./kit-physics-a";

const VESSELS = [[80, 62], [204, 12], [324, 32]]; // Middle of the vessel and half its width at the top. The base is 64 wide.
export function ThreeVessels({ done }) {
  const [base, top, water] = [142, 34, 52];
  return (
    <Scene label="Three vessels with equal base areas and the same height of water: one widens, one narrows, one is straight" seconds={done ? 3.6 : 0} height={done ? 212 : 176} done={done} later>
      {(t) => {
        const push = 34 * soft(part(t, 0.3, 1.5));
        return (
          <>
            {VESSELS.map(([x, half]) => {
              const wide = mix(32, half, (base - water) / (base - top));
              const lean = half - 32;
              const length = Math.hypot(lean, base - top);
              const size = lean > 0 ? 26 : 16;
              const wall = [(-lean * size) / length, ((base - top) * size) / length]; // The push of the right wall is at right angles to it
              const [wx, wy] = [mix(32, half, 0.4), mix(base, top, 0.4)];
              return (
                <g key={x}>
                  <path d={`M${x - 32} ${base}L${x - wide} ${water}H${x + wide}L${x + 32} ${base}Z`} fill={HOT} fillOpacity="0.2" /><Line d={`M${x - wide} ${water}H${x + wide}`} color={HOT} />
                  <Line d={`M${x - half} ${top}L${x - 32} ${base}H${x + 32}L${x + half} ${top}`} color={INK} w={2.8} />
                  {!done && <Note x={x} y={166} color={HOT}>F = ?</Note>}
                  {done && t > 1.5 && lean !== 0 && <Line d={`M${x - 32} ${base}V${water}M${x + 32} ${base}V${water}`} color={GOOD} dash w={1.6} />}
                  {done && <Arrow from={[x, base + 4]} to={[x, base + 4 + push]} color={GOOD} w={4} />}
                  {done && t > 2 && lean !== 0 && [-1, 1].map((side) => <Arrow key={side} from={[x + side * (wx + 1), wy]} to={[x + side * (wx - wall[1]), wy + wall[0]]} color={INK} />)}
                  {done && t > 2 && <Note x={x} y={18} size={13}>{lean > 0 ? "walls hold the rest" : lean < 0 ? "walls push down" : "only the weight"}</Note>}
                </g>
              );
            })}
            <Line d={`M8 ${base}V${water}`} w={1.4} /><Note x={14} y={102} at="start">h</Note>
            {done && t > 1.5 && <Note x={200} y={204} color={GOOD} size={15}>The same force everywhere: ρgh · A</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoWires({ done }) {
  const [top, metre] = [22, 104];
  const wires = (x, stretch, color, first) => {
    const [mid, low] = [top + metre + stretch, top + metre * 1.5 + 2 * stretch];
    return (
      <g key={x}>
        <Line d={`M${x - 24} ${top}h48`} w={4} />
        <Line d={`M${x} ${top}V${mid}`} color={first ? LINE : INK} w={3} /><Line d={`M${x} ${mid}V${low}`} color={color} w={3} />
        <Dot x={x} y={mid} r={4.5} color={INK} />
        {first ? <Dot x={x} y={low} r={4.5} color={INK} /> : <Block x={x} y={low + 14} w={58} h={28}>100 N</Block>}
      </g>
    );
  };
  return (
    <Scene label="A steel wire of 1 m and a brass wire of 0.5 m are joined end to end and carry 100 N" seconds={done ? 4.4 : 0} height={240} done={done} later>
      {(t) => {
        const s = done ? 14 * soft(part(t, 0.4, 2.2)) : 0;
        const [mid, low] = [top + metre, top + metre * 1.5];
        return (
          <>
            {done && wires(120, 0, LINE, true)}
            {wires(210, s, HOT)}
            <Note x={done ? 104 : 190} y={78} at="end">steel, 1 m</Note><Note x={done ? 104 : 190} y={158} at="end" color={HOT}>brass, 0.5 m</Note>
            {done && <><Line d={`M126 ${mid}H270M126 ${low}H270`} dash color={SOFT} w={1.5} /><Line d={`M220 ${mid + s}H270M240 ${low + 2 * s}H270`} color={GOOD} w={1.5} /></>}
            {done && t > 2.4 && <><Note x={278} y={mid + 12} at="start" color={GOOD}>0.5 mm longer</Note><Note x={278} y={low + 6} at="start" color={GOOD}>0.5 mm + 0.5 mm</Note><Note x={278} y={low + 26} at="start" color={GOOD} size={15}>= 1 mm</Note></>}
            {!done && <Note x={256} y={low + 19} at="start" color={HOT}>? mm lower</Note>}
            {done && t > 3.2 && <Note x={278} y={52} at="start" size={13}>both feel 100 N</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** Small drops in rows that run together at `to`. The large one has the same volume. */
const Joining = ({ n, columns, r, x, y, step, to, share }) => {
  const rows = n / columns;
  const drops = range(n).map((i) => [x + ((i % columns) - (columns - 1) / 2) * step, y + (Math.floor(i / columns) - (rows - 1) / 2) * step]);
  const inside = clamp((share - 0.45) / 0.55);
  return (
    <>
      {share < 1 && drops.map(([dx, dy], i) => <circle key={i} cx={mix(dx, to[0], share)} cy={mix(dy, to[1], share)} r={r} fill={HOT} fillOpacity="0.75" />)}
      {inside > 0 && <circle cx={to[0]} cy={to[1]} r={r * Math.cbrt(n * inside)} fill={HOT} fillOpacity={0.35 + 0.4 * inside} stroke={HOT} strokeWidth="2" />}
    </>
  );
};

export function RaindropsJoin({ done }) {
  const [start, v] = [1.8, 8];
  return (
    <Scene label="27 equal raindrops join into one large drop" seconds={done ? 4 : 3} height={done ? 220 : 116} done={done}>
      {(t) => {
        const share = soft(part(t, 0.3, start));
        const fall = done ? Math.max(0, t - start) * v : 0;
        const [y, r] = [38, 6.5];
        return (
          <>
            {t < start ? <Joining n={27} columns={9} r={r} x={130} y={y + 4} step={17} to={[130, y]} share={share} /> : <circle cx={130} cy={y + 9 * fall} r={3 * r} fill={HOT} fillOpacity="0.75" stroke={HOT} strokeWidth="2" />}
            <Dot x={300} y={y + fall} r={r} color={HOT} />
            <Note x={300} y={y - 16}>one small drop</Note>
            <Arrow from={[320, y + fall - 6]} to={[320, y + fall + 10]} color={INK} /><Note x={330} y={y + fall + 8} at="start" color={INK}>v</Note>
            {t >= start && !done && <Note x={164} y={y + 5} at="start" color={HOT}>speed: ?</Note>}
            {!done && t < 0.3 && <Note x={130} y={92}>27 drops</Note>}
            {done && t >= start && <><Line d={`M130 ${y}V${y + 9 * fall - 3 * r}`} dash color={LINE} w={1.5} />{fall > 5 && <Note x={160} y={y + 9 * fall + 5} at="start" color={GOOD} size={15}>9 v</Note>}</>}
            {done && t > start + 1 && <><Note x={200} y={126} at="start" color={GOOD}>3 times the radius</Note><Note x={200} y={146} at="start" color={GOOD}>and speed grows with r²</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function DropsGiveEnergy({ done }) {
  return (
    <Scene label="125 small drops of water join into one drop" seconds={done ? 5 : 3} height={done ? 226 : 150} done={done}>
      {(t) => {
        const share = soft(part(t, 0.5, 2.2));
        const after = part(t, 2.4, 3.6);
        return (
          <>
            <Joining n={125} columns={25} r={4.4} x={186} y={56} step={14} to={[186, 56]} share={share} />
            {share === 0 && <Note x={186} y={118}>125 drops, radius 1 mm</Note>}
            {share === 1 && <Note x={186} y={118}>one drop, radius {done ? "5 mm" : "?"}</Note>}
            {share === 1 && !done && <Note x={270} y={61} at="start" color={HOT}>energy: ?</Note>}
            {done && (
              <>
                <Note x={92} y={154} at="end">surface</Note>
                <rect x="104" y="141" width="250" height="16" rx="3" stroke={HOT} strokeWidth="1.6" /><rect x="104" y="141" width={250 * mix(1, 0.2, after)} height="16" rx="3" fill={HOT} />
                {after === 1 && <><Note x={120} y={178}>1/5 is left</Note><Note x={254} y={178} color={GOOD}>4/5 set free</Note><Note x={200} y={208} color={GOOD} size={15}>0.075 N/m × lost area = 94.2 µJ</Note></>}
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

const Wall = ({ x, side, faint }) => <g opacity={faint ? 0.25 : 1}><Line d={`M${x} 34V122`} color={INK} w={3} /><Line d={range(5).map((i) => `M${x + side * 3} ${44 + i * 17}l${side * 10} ${10}`).join("")} color={LINE} w={1.6} /></g>;
export function RodBetweenWalls({ done }) {
  return (
    <Scene label="A steel rod between two strong walls is heated by 50 °C" seconds={done ? 6 : 3} height={done ? 200 : 170} done={done}>
      {(t) => {
        const free = done ? part(t, 0.4, 0.8) - part(t, 2.8, 3.8) : 0; // The right wall is thought away for a moment
        const grow = done ? 26 * (soft(part(t, 0.8, 2.2)) - soft(part(t, 2.8, 3.8))) : 0;
        const pressed = done && t > 3.8;
        const force = 46 * part(t, 3.8, 4.4);
        return (
          <>
            <Wall x={70} side={-1} /><Wall x={312 + (t > 2.8 ? grow : 0)} side={1} faint={free > 0.5 && t < 2.8} />
            <rect x="71" y="62" width={240 + grow} height="32" fill={HOT} fillOpacity="0.28" stroke={HOT} strokeWidth="2" />
            <Heat x={190} y={128} t={t} n={7} />
            {!done && <><Note x={190} y={83} color={INK}>2 m of steel, 50 °C hotter</Note><Note x={190} y={156} color={HOT}>push on the walls: ?</Note></>}
            {done && t > 2 && t < 2.8 && <Note x={200} y={154} color={HOT}>Free, it would grow by 1.2 mm</Note>}
            {pressed && (
              <>
                <Arrow from={[118, 78]} to={[118 - force, 78]} color={GOOD} w={4} /><Arrow from={[264, 78]} to={[264 + force, 78]} color={GOOD} w={4} />
                <Note x={200} y={154}>The walls press these 1.2 mm back</Note><Note x={200} y={182} color={GOOD} size={15}>F = Y · A · α ΔT = 1.2 × 10⁴ N</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

const HEATING = [[0, -10], [500, 0], [8500, 0], [12500, 40]];
export function SteamOnIce({ done }) {
  return (
    <Scene label="Steam at 100 °C is led into 100 g of ice at −10 °C" seconds={done ? 6 : 3} height={done ? 220 : 190} done={done}>
      {(t) => {
        if (!done) {
          return (
            <>
              <path d="M112 78H248V160H112Z" fill={HOT} fillOpacity="0.08" /><Line d="M110 60V162H250V60" color={INK} w={3} />
              {[[128, 126, 8], [164, 128, -10], [204, 124, 14], [140, 94, -12], [186, 92, 6]].map(([x, y, turn]) => <rect key={x} x={x} y={y} width="30" height="30" rx="4" transform={`rotate(${turn} ${x + 15} ${y + 15})`} stroke={INK} strokeWidth="1.8" fill="var(--bg-tertiary)" />)}
              <Line d="M20 32H180V84" color={LINE} w={7} />
              {range(4).map((i) => { const [x, y] = along([[30, 32], [180, 32], [180, 80]], ((i * 50 + t * 60) % 198)); return <Dot key={i} x={x} y={y} r={2.6} color={HOT} />; })}
              <Note x={76} y={18} color={HOT}>steam, 100 °C: ? g</Note><Note x={264} y={104} at="start" color={INK}>100 g of ice</Note><Note x={264} y={124} at="start" color={INK}>at −10 °C</Note><Note x={180} y={182}>in the end only water at 40 °C</Note>
            </>
          );
        }
        // The dot takes longer for the stages with more heat, but the short first stage can be seen too
        const heat = t < 0.9 ? 500 * part(t, 0.3, 0.9) : mix(500, 12500, part(t, 0.9, 5));
        const px = (q) => 66 + q * 0.0224;
        const py = (T) => 146 - T * 2.4;
        const temperature = heat < 500 ? -10 + heat / 50 : heat < 8500 ? 0 : (heat - 8500) / 100;
        const past = [...HEATING.filter(([q]) => q < heat), [heat, temperature]];
        return (
          <>
            <Axes x={66} y={146} right={316} up={128} down={30} xName="heat in cal" yName="°C" yTicks={[[py(40), "40"], [146, "0"], [py(-10), "−10"]]} low />
            <Line d={through(HEATING.map(([q, T]) => [px(q), py(T)]))} color={SOFT} w={2.4} /><Line d={through(past.map(([q, T]) => [px(q), py(T)]))} color={HOT} w={3} />
            <Dot x={px(heat)} y={py(temperature)} />
            {heat > 500 && <Note x={px(250) + 6} y={186} at="start" size={13}>warm the ice: 500</Note>}
            {heat > 8000 && <Note x={px(4500)} y={134} size={13}>melt it: 8000</Note>}
            {heat === 12500 && <Note x={px(10300) - 8} y={88} at="end" size={13}>warm the water: 4000</Note>}
            <Note x={114} y={36} at="start" color={INK}>heat so far: {Math.round(heat / 100) * 100} cal</Note>
            {heat === 12500 && <Note x={200} y={212} color={GOOD} size={15}>12500 cal ÷ 600 cal per gram = 20.8 g</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TeaCools({ done }) {
  const [px, py] = [(m) => 58 + m * 14, (T) => 176 - T * 1.9];
  const tea = (m) => [px(m), py(20 + 60 * 0.5 ** (m / 10))];
  const end = done ? 20 : 10;
  return (
    <Scene label="Tea cools from 80 °C to 50 °C in 10 minutes in a room at 20 °C" seconds={done ? 5 : 3} height={212} done={done}>
      {(t) => {
        const m = Math.min(end, t * 4.4);
        const halves = [[0, 60], [10, 30], [20, 15]].filter(([at]) => m >= at);
        return (
          <>
            <Axes x={58} y={176} right={322} up={164} xName="min" yName="T in °C" low xTicks={[[px(10), "10"], ...(done ? [[px(20), "20"]] : [])]} yTicks={[[py(20), "20"], [py(35), "35"], [py(50), "50"], [py(80), "80"]]} />
            <Line d={`M58 ${py(20)}H372`} color={LINE} w={1.6} /><Note x={372} y={py(20) + 17} at="end" size={13}>room</Note>
            <Line d={`M58 ${py(35)}H${done ? px(20) : 372}`} color={HOT} dash w={1.4} /><Line d={`M58 ${py(50)}H${px(10)}V176`} dash color={SOFT} w={1.5} />
            {done && <Line d={`M${px(20)} ${py(35)}V176`} dash color={SOFT} w={1.5} />}
            <Line d={through(trace(tea, 0, m || 0.01, 50))} color={HOT} w={2.8} /><Dot x={tea(m)[0]} y={tea(m)[1]} />
            {!done && <Note x={300} y={py(35) - 9} color={HOT}>35 °C after ? minutes</Note>}
            {done && halves.map(([at, d]) => <g key={at}><Arrow from={[px(at) + (at ? 0 : 5), py(20) - 1]} to={[px(at) + (at ? 0 : 5), py(20 + d) + 5]} color={GOOD} both w={1.8} /><Note x={px(at) + (at ? 8 : 12)} y={py(20) - 8} at="start" color={GOOD}>{d}</Note></g>)}
            {done && m === 20 && <><Note x={384} y={42} at="end" color={GOOD} size={15}>60, 30, 15: each half</Note><Note x={384} y={62} at="end" color={GOOD} size={15}>takes 10 minutes</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** Radiation from one place to another. The line is as thick as the power. */
const Beam = ({ from, to, y, w, t, color }) => {
  const way = Math.sign(to - from);
  return <g><path d={`M${from} ${y}H${to - way * 9}`} stroke={color} strokeWidth={w} strokeLinecap="butt" opacity="0.35" /><path d={`M${from} ${y}H${to - way * 9}`} stroke={color} strokeWidth={Math.min(w, 3)} strokeDasharray="8 10" strokeDashoffset={-t * 36} strokeLinecap="butt" /><path d={`M${to} ${y}l${-way * 10} ${-w / 2 - 4}v${w + 8}Z`} fill={color} /></g>;
};
export function HeatShield({ done }) {
  const plate = (x, words, hot) => <g><rect x={x} y="30" width="20" height="116" rx="2" fill={HOT} fillOpacity={hot} stroke={INK} strokeWidth="2.2" /><Note x={x + 10} y={18} color={INK}>{words}</Note></g>;
  return (
    <Scene label="A thin black sheet between two black plates at 600 K and 300 K" seconds={4} height={done ? 214 : 168} done={done}>
      {(t) => {
        const own = done && t > 1.2;
        return (
          <>
            {plate(24, "600 K", 0.7)}{plate(356, "300 K", 0.18)}
            <path d="M200 30V146" stroke={done ? GOOD : HOT} strokeWidth="5" />
            <Note x={200} y={18} color={done ? GOOD : HOT} size={15}>{done ? "512 K" : "T = ?"}</Note>
            {/* The powers go with T⁴: 1296, 81 and 688.5 for each face of the sheet */}
            <Beam from={48} to={194} y={60} w={done ? 26 : 5} t={t} color={HOT} /><Beam from={352} to={206} y={60} w={done ? 1.6 : 5} t={t} color={HOT} />
            {own && <><Beam from={196} to={48} y={116} w={13.8} t={t} color={GOOD} /><Beam from={204} to={352} y={116} w={13.8} t={t} color={GOOD} /></>}
            {done && <><Note x={121} y={92} size={13}>600⁴</Note><Note x={279} y={86} size={13}>300⁴</Note></>}
            {own && <><Note x={121} y={142} color={GOOD} size={13}>T⁴</Note><Note x={279} y={142} color={GOOD} size={13}>T⁴</Note></>}
            {done && t > 2 && <><Note x={200} y={174} color={INK}>in = out:  600⁴ + 300⁴ = 2 T⁴</Note><Note x={200} y={200} color={GOOD}>The hot plate wins: more than the mean of 450 K</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function ThreeRods({ done }) {
  const joint = [200, 112];
  const rods = [[[72, 38], "K", "100 °C", 2 / 3, "end"], [[328, 38], "2K", "50 °C", 1 / 3, "start"], [[200, 204], "3K", "0 °C", -1, "start"]];
  return (
    <Scene label="Three rods with the conductivities K, 2K and 3K meet at one point. Their free ends are at 100 °C, 50 °C and 0 °C." seconds={done ? 6 : 0} height={222} done={done} later>
      {(t) => (
        <>
          {rods.map(([end, name, words, flow, side]) => {
            const names = { K: [142, 100], "2K": [258, 100], "3K": [218, 164] }[name];
            return (
              <g key={name}>
                <path d={through([end, joint])} stroke={LINE} strokeWidth="17" strokeLinecap="butt" opacity="0.45" />
                {done && <Flow on={[end, joint]} t={t} rate={flow * 1.8} gap={24} r={3.4} />}
                <Dot x={end[0]} y={end[1]} r={9} color={INK} />
                <Note x={end[0] + (side === "end" ? -14 : 14)} y={end[1] + 5} at={side} color={INK}>{words}</Note>
                <Note x={names[0]} y={names[1]} at={name === "K" ? "end" : "start"} size={15}>{name}</Note>
                {done && <Note x={name === "3K" ? 246 : names[0] + (name === "K" ? -22 : 28)} y={names[1]} at={name === "K" ? "end" : "start"} color={GOOD}>{{ K: "in: 66.7", "2K": "in: 33.3", "3K": "out: 100" }[name]}</Note>}
              </g>
            );
          })}
          <Dot x={joint[0]} y={joint[1]} r={12} color={done ? GOOD : HOT} />
          <Note x={180} y={146} at="end" color={done ? GOOD : HOT} size={16}>{done ? "33.3 °C" : "? °C"}</Note>
        </>
      )}
    </Scene>
  );
}

export function SpinningRod({ done }) {
  const [cx, cy, L] = done ? [96, 106, 78] : [200, 106, 88];
  return (
    <Scene label="A steel rod turns about one end, seen from above" seconds={6} height={done ? 224 : 210} done={done}>
      {(t) => {
        const angle = (TAU * t) / 3 - 0.5;
        const [c, s] = [Math.cos(angle), Math.sin(angle)];
        const at = (x) => [cx + c * L * x, cy + s * L * x];
        const pull = (x) => [226 + x * 130, 150 - 104 * (1 - x * x)];
        return (
          <>
            <circle cx={cx} cy={cy} r={L} stroke={SOFT} strokeWidth="1.5" strokeDasharray="4 5" />
            {range(done ? 8 : 1).map((i) => <path key={i} d={through(done ? [at(i / 8), at((i + 1) / 8)] : [at(0), at(1)])} stroke={HOT} strokeWidth="9" strokeLinecap="butt" opacity={done ? 0.2 + 0.8 * (1 - ((i + 0.5) / 8) ** 2) : 0.8} />)}
            <Dot x={cx} y={cy} r={5.5} />
            {!done && <><Note x={200} y={206} size={13}>100 rad/s, drawn much slower</Note><Note x={302} y={36} at="start" color={HOT}>1 m + ? µm</Note></>}
            {done && (
              <>
                <Axes x={226} y={150} right={156} up={126} yName="pull inside it" xTicks={[[232, "axis"], [356, "free end"]]} />
                <path d={through([...trace(pull, 0, 1, 40), [226, 150]], true)} fill={HOT} fillOpacity="0.16" /><Line d={through(trace(pull, 0, 1, 40))} color={HOT} w={2.6} />
                <Note x={200} y={214} color={GOOD} size={15}>Every piece stretches by its own pull: 133 µm</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}
