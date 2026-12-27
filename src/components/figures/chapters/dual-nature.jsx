import { Arrow, Axes, Dot, Flow, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, grid, mix, part, range, soft, through, trace } from "../math";
import { Charge, Field, Photon } from "./kit-physics-b";

export function PhotonEnergy({ done }) {
  const at = ([nm, eV]) => [52 + nm * 0.33, 178 - eV * 32];
  return (
    <Scene label="The energy of a photon against its wavelength, with the point for 620 nm" seconds={done ? 4 : 0} height={214} done={done} later>
      {(t) => {
        const nm = done ? mix(290, 620, soft(part(t, 0.2, 3.2))) : 620;
        const [x, y] = at([nm, 1240 / nm]);
        return (
          <>
            <Axes x={52} y={178} right={334} up={160} low xName="wavelength in nm" yName="energy of a photon" xTicks={[[at([620, 0])[0], "620"]]} yTicks={done ? [[at([0, 2])[1], "2 eV"], [at([0, 4])[1], "4 eV"]] : []} />
            <Line d={through(trace((v) => at([v, 1240 / v]), 270, 960, 80))} color={HOT} w={2.6} />
            <Line d={`M${x} 178V${y}H52`} dash w={1.5} color={done && nm > 619 ? GOOD : LINE} /><Dot x={x} y={y} r={6} color={done && nm > 619 ? GOOD : INK} />
            <Photon x={300} y={58} long={92} wave={nm * 0.055} high={11} /><Note x={300} y={92} size={13}>one photon</Note>
            {!done && <Note x={40} y={y + 5} color={HOT} size={15}>?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const DEEP = 34; // Pixels for 1 eV
export function WhichLight({ done }) {
  const [top, floor] = [82, 82 + 2.5 * DEEP];
  return (
    <Scene label="Electrons sit 2.5 eV deep in a metal. A photon of 400 nm and a photon of 600 nm arrive." seconds={done ? 4 : 2.4} height={214} done={done}>
      {(t) => {
        const hit = done ? 1.6 : 2.4;
        const share = part(t, 0, hit);
        return (
          <>
            <path d={`M30 ${top}V${floor + 10}H370V${top}Z`} fill="var(--bg-hover)" /><Line d={`M30 ${top}V${floor + 10}H370V${top}`} color={INK} /><Line d={`M10 ${top}H390`} dash w={1.5} />
            <Note x={200} y={floor + 30}>metal</Note><Note x={390} y={top - 8} at="end" size={13}>free</Note>
            <Arrow from={[200, floor]} to={[200, top]} color={LINE} both w={1.6} /><Note x={212} y={(top + floor) / 2 + 5} at="start">2.5 eV</Note>
            {[[92, "400 nm", 11, 1240 / 400], [300, "600 nm", 16.5, 1240 / 600]].map(([x, name, wave, energy]) => {
              const lift = done ? energy * DEEP * soft(part(t, hit, 2.4)) : 0;
              const free = energy > 2.5;
              const late = part(t, 2.4, 3.6);
              const [ex, ey] = free ? [x + 66 * late, floor - lift] : [x, floor - lift + (done ? energy * DEEP * late ** 2 : 0)];
              return (
                <g key={name}>
                  {t < hit && <Photon x={x - 52 * (1 - share)} y={mix(26, floor - 12, share)} turn={62} wave={wave} />}
                  <Note x={x - (t < hit ? 40 : 0)} y={22}>{name}</Note>
                  {done && t > hit && <><Arrow from={[x - 26, floor]} to={[x - 26, floor - lift]} color={free ? GOOD : HOT} /><Note x={x + 16} y={floor - 30} at="start" size={13} color={free ? GOOD : HOT}>{free ? "3.1 eV" : "2.07 eV"}</Note></>}
                  <Charge x={ex} y={ey - 6} r={8} />
                  {done && late === 1 && <Note x={x + (free ? 20 : 0)} y={42} color={free ? GOOD : undefined}>{free ? "gets out" : "falls back"}</Note>}
                </g>
              );
            })}
          </>
        );
      }}
    </Scene>
  );
}

/* A voltage speeds up charges between two plates. Behind the plates their waves are drawn. A row is [name, how fast it gains speed, wavelength, y]. */
const GAP = [60, 190];
function Gun({ rows, t, volts, done, plus }) {
  return (
    <>
      <path d={`M${GAP[0]} 34V160`} stroke={INK} strokeWidth="5" strokeLinecap="butt" />
      <path d={rows.reduce((d, [, , , y], i) => `${d}${y - 9}M${GAP[1]} ${y + 9}V${i === rows.length - 1 ? 160 : ""}`, `M${GAP[1]} 34V`)} stroke={INK} strokeWidth="5" strokeLinecap="butt" />
      <Note x={GAP[0]} y={26} size={15}>{plus ? "+" : "−"}</Note><Note x={GAP[1]} y={26} size={15}>{plus ? "−" : "+"}</Note><Note x={125} y={184}>{volts}</Note>
      {rows.map(([name, gain, wave, y]) => {
        const cross = Math.sqrt((2 * (GAP[1] - GAP[0])) / gain);
        const x = t < cross ? GAP[0] + 8 + (gain * t * t) / 2 : Math.min(376, GAP[1] + 8 + gain * cross * (t - cross));
        return (
          <g key={name}>
            {done && x > 204 && <Line d={through(trace((s) => [s, y - 12 * Math.sin((TAU * (s - 204)) / wave)], 204, x, 240))} color={GOOD} w={2.2} />}
            <Line d={`M${GAP[0] + 8} ${y}H${Math.min(x, GAP[1])}`} dash w={1.4} /><Charge x={x} y={y} r={8} plus={plus} /><Note x={42} y={y + 5} at="end">{name}</Note>
          </g>
        );
      })}
    </>
  );
}
export function FastElectron({ done }) {
  return (
    <Scene label="An electron is accelerated from rest through 600 V" seconds={3.4} height={196} done={done}>
      {(t) => (
        <>
          <Gun rows={[["e", 62, 24, 97]]} t={t} volts="600 V" done={done} />
          {done ? t > 2.6 && <><Line d="M252 126v-8M276 126v-8M252 122H276" color={GOOD} w={1.6} /><Note x={264} y={146} color={GOOD} size={15}>λ = 0.50 Å</Note></> : <Note x={286} y={146} color={HOT}>λ = ?</Note>}
        </>
      )}
    </Scene>
  );
}
export function ProtonAndAlpha({ done }) {
  return (
    <Scene label="A proton and an alpha particle are accelerated from rest through the same voltage" seconds={4} height={196} done={done}>
      {(t) => (
        <>
          <Gun rows={[["p", 80, 58, 68], ["α", 40, 58 / Math.sqrt(8), 126]]} t={t} volts="the same V" done={done} plus />
          {done ? t > 3.4 && <Note x={290} y={184} color={GOOD}>2√2 waves of α fit in one of p</Note> : <Note x={290} y={184} color={HOT}>Which wave is longer?</Note>}
        </>
      )}
    </Scene>
  );
}

export function OneSlope({ done }) {
  const [x0, y0, a, b] = [58, 142, 120, 200]; // The two lines begin at a and b on the frequency axis
  const line = (start) => (x) => [x, y0 - 0.72 * (x - start)];
  return (
    <Scene label="Stopping potential against the frequency of the light for two metals" seconds={done ? 4 : 0} height={222} done={done} later>
      {(t) => {
        const start = mix(a, b, soft(part(t, 0.8, 3)));
        return (
          <>
            <Axes x={x0} y={y0} right={326} up={128} down={68} xName="" yName="stopping potential" /><Note x={384} y={y0 + 18} at="end" size={13}>frequency</Note>
            {done && <><Line d={through([line(a)(x0), line(a)(a)])} dash w={1.5} /><Line d={through([line(a)(a), line(a)(284)])} color={INK} w={2.4} /><Line d={through([line(start)(start), line(start)(Math.min(364, start + 164))])} color={HOT} w={2.8} /></>}
            {[150, 190, 230, 270].map((x) => <Dot key={x} x={x} y={line(a)(x)[1]} r={4.5} />)}<Dot x={300} y={line(b)(300)[1]} r={5} color={HOT} />
            <Note x={262} y={24} at="end" color={INK} size={13}>metal 1</Note><Note x={344} y={24} at="end" color={HOT} size={13}>metal 2</Note>
            {!done && <Note x={228} y={y0 + 50} color={HOT}>How does the line of metal 2 run?</Note>}
            {done && start === b && <>{[a + 78, b + 62].map((x, i) => { const [from, to] = [line(i ? b : a)(x), line(i ? b : a)(x + 52)]; return <g key={x}><Line d={through([from, [to[0], from[1]], to])} color={GOOD} w={1.8} /><Note x={to[0] + 8} y={(from[1] + to[1]) / 2 + 6} at="start" color={GOOD} size={13}>h/e</Note></g>; })}<Note x={228} y={y0 + 50} color={GOOD}>Only φ moves the line, the slope is h/e</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Electrons between two plates against a voltage. The greatest energy is 1.8 eV. The time runs so that the picture stays calm. */
const PLATES = [74, 322];
const against = (energy, volts, t) => {
  const d = PLATES[1] - PLATES[0] - 16;
  const v = 150 * Math.sqrt(energy);
  const brake = (150 ** 2 * volts) / (2 * d);
  const turn = brake ? Math.min(d, (v * v) / (2 * brake)) : d;
  const x = v * t - (brake * t * t) / 2;
  const reaches = energy > volts;
  const end = reaches ? (v - Math.sqrt(Math.max(0, v * v - 2 * brake * d))) / (brake || 1e-9) : (2 * v) / brake;
  return { x: PLATES[0] + 6 + (t > end ? (reaches ? d : 0) : Math.max(0, x)), turn: PLATES[0] + 6 + turn, went: PLATES[0] + 6 + (t > v / (brake || 1e-9) ? turn : Math.min(turn, x)) };
};
export function StopThem({ done }) {
  return (
    <Scene label="Light of 310 nm frees electrons from a metal plate. They fly to a second plate." seconds={done ? 7 : 2.6} height={214} done={done}>
      {(t) => {
        const second = t > 2.8;
        const volts = done ? (second ? 1.8 : 0.9) : 0;
        const time = second ? t - 2.8 : t;
        return (
          <>
            <path d={`M${PLATES[0]} 40V156M${PLATES[1]} 40V156`} stroke={INK} strokeWidth="5" strokeLinecap="butt" /><Line d={`M${PLATES[0]} 156V188H${PLATES[1]}V156`} />
            <Note x={PLATES[0] - 10} y={176} at="end" size={13}>φ = 2.2 eV</Note><Note x={12} y={24} at="start">310 nm</Note>
            {range(3).map((i) => <Photon key={i} x={26 + 14 * ((t * 1.4) % 1)} y={52 + i * 36 + 12 * ((t * 1.4) % 1)} turn={40} wave={10} long={24} />)}
            {done && <Note x={PLATES[1] + 14} y={102} at="start" size={18}>−</Note>}{done && <Note x={PLATES[0] - 12} y={106} at="end" size={18}>+</Note>}
            {[[1.8, 64], [1.2, 98], [0.6, 132]].map(([energy, y]) => {
              const { x, turn, went } = against(energy, volts, time);
              return <g key={y}>{done && <><Line d={`M${PLATES[0] + 6} ${y}H${Math.max(PLATES[0] + 6, went)}`} color={HOT} w={1.5} opacity="0.6" />{energy < volts && went >= turn - 0.5 && <Line d={`M${turn + 9} ${y - 9}v18`} color={second ? GOOD : LINE} w={2} />}</>}<Charge x={x} y={y} r={7.5} /></g>;
            })}
            <rect x="152" y="174" width="92" height="28" rx="6" fill="var(--stage)" stroke={done && second ? GOOD : LINE} strokeWidth="1.8" /><Note x={198} y={193} color={done && second ? GOOD : done ? INK : HOT}>{done ? `${volts} V` : "V = ?"}</Note>
            {done && <Note x={198} y={24} color={second ? GOOD : undefined}>{second ? "Even the fastest one turns back" : "The fast ones still arrive"}</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoWavelengths({ done }) {
  const at = grid(66, 164, 282, 27);
  return (
    <Scene label="Stopping potential against one over the wavelength, with the two measured points" seconds={done ? 4 : 0} height={214} done={done} later>
      {(t) => {
        const x = mix(1.04, 0, part(t, 0.4, 3));
        return (
          <>
            <Axes x={66} y={164} right={318} up={150} down={36} xName="" yName="stopping potential" xTicks={[[at([1 / 3, 0])[0], "1/(3λ)"], [at([1, 0])[0], "1/λ"]]} yTicks={[[at([0, 1])[1], "V"], [at([0, 5])[1], "5V"]]} />
            <Line d={`M${at([1 / 3, 0])[0]} 164V${at([0, 1])[1]}H66M${at([1, 0])[0]} 164V${at([0, 5])[1]}H66`} dash w={1.3} />
            {done && <Line d={through([at([1.04, 5.24]), at([Math.max(1 / 6, x), 6 * Math.max(1 / 6, x) - 1])])} color={HOT} w={2.6} />}{done && x < 1 / 6 && <Line d={through([at([1 / 6, 0]), at([x, 6 * x - 1])])} color={GOOD} dash w={2} />}
            <Dot x={at([1, 5])[0]} y={at([1, 5])[1]} r={5.5} /><Dot x={at([1 / 3, 1])[0]} y={at([1 / 3, 1])[1]} r={5.5} />
            {done ? x === 0 && <><Dot x={at([1 / 6, 0])[0]} y={164} r={6} color={GOOD} /><Line d={`M${at([1 / 6, 0])[0] + 4} 171L142 188`} color={GOOD} w={1.4} /><Note x={146} y={202} at="start" color={GOOD}>zero at 1/(6λ), so λ₀ = 6λ</Note><Note x={57} y={196} at="end" color={GOOD} size={13}>−φ/e</Note></> : <Note x={226} y={204} color={HOT}>Where does it become zero?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function OnTheMove({ done }) {
  const [cx, cy, r] = [70, 158, 40];
  return (
    <Scene label="A charge that starts from rest in an electric field, and a charge that circles in a magnetic field" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => {
        const share = part(t, 0, 4.6);
        const x = 26 + 340 * share * share; // From rest with a constant force
        const phase = (s) => 11 * TAU * ((s - 26) / 340) ** 1.5; // λ goes with 1/√(way), which is 1/t
        const turn = TAU * share;
        const on = (a, more = 0) => [cx + (r + more) * Math.cos(a), cy - (r + more) * Math.sin(a)];
        return (
          <>
            {[26, 88].map((y) => <Arrow key={y} from={[14, y]} to={[386, y]} color={SOFT} w={1.6} />)}<Note x={386} y={18} at="end" size={13}>E</Note>
            {done && <Line d={through(trace((s) => [s, 57 - 13 * Math.sin(phase(s))], 26, Math.max(26.1, x), 420))} color={GOOD} w={2} />}
            <Charge x={x} y={57} r={8} plus />{!done && <><Note x={42} y={62} at="start">at rest</Note><Arrow from={[104, 57]} to={[166, 57]} /></>}
            <Field x1={18} x2={122} y1={108} y2={210} step={26} /><Note x={138} y={212} at="start" size={13}>B into the page</Note>
            {done ? <Line d={through(trace((a) => on(a, 6 * Math.sin(9 * a)), 0, turn || 0.01, 200))} color={GOOD} w={2} /> : <Line d={through(trace((a) => on(a), 0, TAU, 60))} dash w={1.5} />}
            <Charge x={on(turn)[0]} y={on(turn)[1]} r={8} plus />{!done && <Arrow from={[cx + r, cy - 12]} to={[cx + r, cy - 40]} />}
            {done ? <><Note x={382} y={112} at="end" color={GOOD}>p = qEt grows, λ gets shorter</Note><Note x={138} y={154} at="start" color={GOOD}>The speed stays the same,</Note><Note x={138} y={174} at="start" color={GOOD}>so λ stays the same</Note></> : <Note x={138} y={160} at="start" color={HOT}>What happens to λ = h/p?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SelfCharging({ done }) {
  const [x, y, r] = [164, 112, 40];
  return (
    <Scene label="Light of 200 nm falls on a metal ball that hangs in vacuum, and electrons leave it" seconds={done ? 7 : 3} height={222} done={done}>
      {(t) => {
        const volts = done ? 2 * (1 - (1 - part(t, 0.4, 4)) ** 2) : 0;
        return (
          <>
            <Line d={`M${x} 6V${y - r}`} w={1.5} /><Dot x={x} y={y} r={r} color="var(--bg-hover)" stroke={INK} strokeWidth="2.2" /><Note x={x} y={y - 14} size={13}>1.8 cm</Note>
            {range(3).map((i) => { const s = (t * 0.9 + i / 3) % 1; return <Photon key={i} x={mix(12, x - r - 6, s)} y={mix(24 + i * 30, 86 + i * 16, s)} turn={22 - i * 6} wave={7} long={24} />; })}<Note x={12} y={16} at="start" size={13}>200 nm</Note>
            {range(done ? Math.floor(volts * 3) : 0).map((i) => <Note key={i} x={x - 22 + (i % 3) * 22} y={y + 14 + Math.floor(i / 3) * 15} color={HOT} size={15}>+</Note>)}
            {range(done ? 11 : 6).map((i) => {
              const own = t - 0.3 - i * 0.45;
              if (own < 0) return null;
              const a = [-0.7, 0.25, 0.95, -0.15, 1.3, -1.1, 0.6][i % 7];
              const back = done && i > 6; // From here on the ball holds the electrons
              const far = back ? r + 8 + 78 * Math.sin(Math.min(Math.PI, own * 1.5)) : r + 8 + 95 * own;
              if (back && own * 1.5 > Math.PI) return null;
              return <Charge key={i} x={x + far * Math.cos(a)} y={y + far * Math.sin(a)} r={6} />;
            })}
            <Note x={388} y={26} at="end" color={volts > 1.99 ? GOOD : undefined} size={15}>{done ? `potential ${volts.toFixed(1)} V` : "φ = 4.2 eV"}</Note>
            {done ? volts > 1.99 && <><Note x={388} y={48} at="end" color={GOOD}>Now even 2 eV is too little</Note><Note x={388} y={210} at="end" color={GOOD}>2.5 × 10⁷ electrons are gone</Note></> : <Note x={388} y={210} at="end" color={HOT}>How many leave for ever?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* Where electrons land behind a slit. The places follow the pattern of a single slit, 1 is the first dark line. */
const bright = (u) => (Math.abs(u) < 1e-6 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2);
const SUMS = range(521).reduce((all, i) => [...all, (all.at(-1) ?? 0) + bright(-1.55 + i * 0.00596)], []);
const mixed = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1; // Looks like chance, but is the same every time
const HITS = range(260).map((i) => [Math.abs(mixed(i + 1)), -1.55 + 0.00596 * SUMS.findIndex((s) => s >= ((i * 0.618034 + 0.3) % 1) * SUMS.at(-1))]);
export function BehindASlit({ done }) {
  const [slit, screen, half] = [118, 262, 60]; // On the screen the first dark line is 60 pixels from the middle
  return (
    <Scene label="Electrons of 100 V fly through a slit 1.0 nm wide to a screen 1.0 m away" seconds={5} height={222} done={done}>
      {(t) => {
        const landed = done ? Math.floor(260 * part(t, 0.8, 4.4)) : 0;
        return (
          <>
            <path d={`M${slit} 14V100M${slit} 112V198`} stroke={INK} strokeWidth="5" strokeLinecap="butt" /><path d={`M${screen} 14V198`} stroke={INK} strokeWidth="2.4" />
            {range(5).map((i) => <Charge key={i} x={14 + (slit - 22) * ((t * 0.7 + i / 5) % 1)} y={106} r={5} />)}
            {done && <><Line d={`M${slit} 106L${screen} ${106 - half}M${slit} 106L${screen} ${106 + half}`} dash w={1.4} />{range(4).map((i) => { const s = (t * 0.7 + i / 4) % 1; return <Charge key={i} x={mix(slit, screen, s)} y={106 + s * half * HITS[i * 7 + Math.floor(t * 0.7 + i / 4) * 5][1]} r={5} opacity="0.85" />; })}</>}
            <rect x="272" y="14" width="52" height="184" fill="var(--bg-hover)" />
            {HITS.slice(0, landed).map(([x, u], i) => <circle key={i} cx={277 + 42 * x} cy={106 + u * half} r="1.5" fill={HOT} />)}
            {done && t > 4.4 && <Line d={through(trace((u) => [334 + 46 * bright(u), 106 + u * half], -1.5, 1.5, 90))} color={HOT} w={2} />}
            <Note x={60} y={86} size={13}>100 V</Note><Note x={slit} y={214} size={13}>1.0 nm</Note><Note x={(slit + screen) / 2} y={194} size={13}>1.0 m</Note>
            {done ? t > 4.4 && <><Line d={`M272 ${106 - half}H330M272 ${106 + half}H330`} color={GOOD} w={1.6} /><Note x={334} y={216} color={GOOD}>24.7 cm wide</Note></> : <Note x={298} y={112} color={HOT} size={16}>?</Note>}
          </>
        );
      }}
    </Scene>
  );
}
