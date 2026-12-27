import { Arrow, Dot, Floor, Flow, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, TAU, mix, part, rad, range, soft, through, trace } from "../math";
import { Photon, Ray } from "./kit-physics-b";

/* A wave that travels to the right. E points up and B towards the reader (drawn aslant), so E × B points to the right. */
const OUT = [-0.62, 0.5];
function Wave({ t, x = 62, y = 104, long = 290, wave = 145, high = 56, deep = 50, b, bColor = INK, speed = 0.4 }) {
  const strength = (s) => Math.sin(TAU * (s / wave - speed * t));
  const up = (s) => [x + s, y - high * strength(s)];
  const out = (s) => [x + s + OUT[0] * deep * strength(s), y + OUT[1] * deep * strength(s)];
  const lines = (f) => range(Math.floor(long / 14.5) + 1).map((i) => through([[x + i * 14.5, y], f(i * 14.5)])).join("");
  return (
    <>
      {b && <><Line d={lines(out)} color={bColor} w={1.1} opacity="0.55" /><Line d={through(trace(out, 0, long, 120))} color={bColor} w={2.2} /></>}
      <Line d={lines(up)} color={HOT} w={1.1} opacity="0.55" /><Line d={through(trace(up, 0, long, 120))} color={HOT} w={2.4} />
    </>
  );
}
const Space = ({ names: [right, up, out], x = 62, y = 104, long = 316 }) => (
  <>
    <Arrow from={[x, y]} to={[x + long, y]} color={LINE} w={1.5} /><Arrow from={[x, y]} to={[x, y - 82]} color={LINE} w={1.5} /><Arrow from={[x, y]} to={[x - 46, y + 37]} color={LINE} w={1.5} />
    <Note x={x + long} y={y + 19} at="end">{right}</Note><Note x={x - 12} y={y - 72} at="end">{up}</Note><Note x={x - 50} y={y + 55} at="start">{out}</Note>
  </>
);

export function ElectricPart({ done }) {
  return (
    <Scene label="A light wave with its electric field and its magnetic field at right angles" seconds={5} height={198} done={done}>
      {(t) => (
        <>
          <Space names={["", "E", "B"]} /><Wave t={t} b />
          <Note x={208} y={24} at="start" color={done ? GOOD : HOT}>{done ? "E₀ = c · B₀ = 60 V/m" : "E₀ = ?"}</Note>
          <Note x={208} y={186} at="start" color={INK}>B₀ = 2 × 10⁻⁷ T</Note>
        </>
      )}
    </Scene>
  );
}

export function WhereB({ done }) {
  return (
    <Scene label="A wave travels along +y and its electric field points along +z" seconds={done ? 5 : 0} height={198} done={done} later>
      {(t) => (
        <>
          <Space names={["y", "z", "x"]} />
          {done ? <Wave t={t} b bColor={GOOD} /> : <><Arrow from={[62, 104]} to={[62, 44]} w={3.4} /><Note x={74} y={52} at="start" color={HOT}>E</Note><Arrow from={[110, 104]} to={[196, 104]} color={INK} w={3.4} /><Note x={153} y={92} color={INK}>the wave travels</Note><Dot x={62} y={104} r={4.5} /></>}
          <Note x={208} y={186} at="start" color={done ? GOOD : HOT}>{done ? "E × B = z × x = y: B along +x" : "Where does B point?"}</Note>
          {done && <Note x={208} y={24} at="start" color={HOT}>E up and down</Note>}
        </>
      )}
    </Scene>
  );
}

export function WaveEquation({ done }) {
  return (
    <Scene label="The electric field of a wave along the x-axis. It points along y." seconds={done ? 5 : 0} height={198} done={done} later>
      {(t) => (
        <>
          <Space names={["x", "y", "z"]} /><Wave t={t} b={done} bColor={GOOD} />
          <Note x={150} y={24} at="start" color={HOT}>E₀ = 48 V/m along y</Note>
          {done ? <><Note x={150} y={176} at="start" color={GOOD}>B₀ = E₀/c = 1.6 × 10⁻⁷ T along +z</Note><Note x={150} y={194} at="start" size={13}>kx − ωt: it moves along +x</Note></> : <Note x={208} y={186} at="start" color={HOT}>B = ?</Note>}
        </>
      )}
    </Scene>
  );
}

export function TwoEnergies({ done }) {
  const [wave, speed, long] = [150, 0.29, 180]; // The wave ends where the energy is measured. At the end of the drawing it is largest there.
  return (
    <Scene label="A wave passes a point. Two bars stand for the energy in its electric and its magnetic field." seconds={5} height={198} done={done}>
      {(t) => {
        const level = Math.sin(TAU * (long / wave - speed * t)) ** 2;
        return (
          <>
            <g transform="translate(-4 0)"><Space names={["", "E", "B"]} long={198} /><Wave t={t} b long={long} wave={wave} speed={speed} /></g>
            <Line d="M238 30V170" dash w={1.4} /><Note x={238} y={190} size={13}>here</Note>
            {[[300, "E", HOT], [358, "B", INK]].map(([x, name, color]) => (
              <g key={name}>
                {done && <path d={`M${x - 16} 160V${160 - 116 * level}H${x + 16}V160Z`} fill={color} fillOpacity="0.55" />}
                <Line d={`M${x - 16} 44V160H${x + 16}V44`} w={1.8} /><Note x={x} y={180} color={color}>{name}</Note>
                {!done && <Note x={x} y={108} color={HOT} size={15}>?</Note>}
              </g>
            ))}
            <Note x={329} y={26} color={done ? GOOD : undefined}>{done ? "always equal, 1 : 1" : "energy in 1 m³"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

/* Name, place before, place on the scale (38 pixels for each power of ten), wavelength, width of the card. */
const KINDS = [["infrared", 62, 234, "10⁻⁵ m", 66], ["X-rays", 144, 44, "10⁻¹⁰ m", 56], ["microwaves", 236, 348, "10⁻² m", 84], ["ultraviolet", 336, 158, "10⁻⁷ m", 78]];
export function Spectrum({ done }) {
  const crest = (x) => [x, 98 - 17 * Math.sin(TAU * 20 * (1 - Math.exp(-(x - 30) / 112)))]; // Its waves grow longer and longer
  return (
    <Scene label="Four kinds of waves, and a scale from short to long waves" seconds={done ? 4 : 0} height={196} done={done} later>
      {(t) => (
        <>
          <Line d={through(trace(crest, 30, 370, 900))} color={INK} w={1.8} />
          <Arrow from={[10, 134]} to={[392, 134]} color={LINE} w={1.6} />
          <Note x={14} y={190} at="start" size={13}>short waves</Note><Note x={388} y={190} at="end" size={13}>long waves</Note>
          {KINDS.map(([name, from, to, size, w], i) => {
            const share = done ? soft(part(t, 0.3 + i * 0.6, 1.3 + i * 0.6)) : 0;
            const [x, y] = [mix(from, to, share), mix(38, 134, share)];
            return (
              <g key={name}>
                {done && share === 1 && <Note x={x} y={168} size={13}>{size}</Note>}
                <rect x={x - w / 2} y={y - 14} width={w} height="28" rx="6" fill="var(--bg-tertiary)" stroke={share === 1 ? GOOD : HOT} strokeWidth="1.8" /><Note x={x} y={y + 4.5} color={INK} size={13}>{name}</Note>
              </g>
            );
          })}
        </>
      )}
    </Scene>
  );
}

export function InPlastic({ done }) {
  return (
    <Scene label="Light in vacuum and light in a clear plastic start side by side" seconds={done ? 4.5 : 0} height={180} done={done} later>
      {(t) => {
        const share = part(t, 0.3, 3.8);
        const [fast, slow] = [40 + 306 * share, 40 + 204 * share]; // 3 to 2, as the speeds
        return (
          <>
            <rect x="14" y="100" width="372" height="62" rx="6" fill="var(--bg-hover)" stroke={LINE} strokeWidth="1.6" />
            <Line d={`M40 60H${fast}`} color={HOT} w={1.3} opacity="0.6" /><Line d={`M40 131H${slow}`} color={HOT} w={1.3} opacity="0.6" />
            <Photon x={fast} y={60} long={52} wave={18} high={11} w={2.4} /><Photon x={slow} y={131} long={35} wave={12} high={11} w={2.4} />
            <Note x={14} y={22} at="start">vacuum: 3 × 10⁸ m/s</Note>
            <Note x={378} y={118} at="end" size={13}>plastic, εᵣ = 2.25</Note>
            {done ? share === 1 && <Note x={378} y={150} at="end" color={GOOD}>2 × 10⁸ m/s</Note> : <Note x={150} y={136} at="start" color={HOT}>How fast in here?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function EmptyGap({ done }) {
  return (
    <Scene label="Two plates of a capacitor. A current brings charge to them and the field between them grows." seconds={5} height={205} done={done}>
      {(t) => {
        const n = Math.min(6, 1 + Math.floor(t * 1.2)); // Charges on each plate, and lines of the field
        return (
          <>
            <Line d="M14 100H138M262 100H386" />
            <Flow on={[[14, 100], [138, 100]]} t={t} rate={1.2} gap={25} r={3.2} /><Flow on={[[262, 100], [386, 100]]} t={t} rate={1.2} gap={25} r={3.2} />
            <path d="M142 34V166M258 34V166" stroke={INK} strokeWidth="6" strokeLinecap="butt" />
            {[90, 110, 70, 130, 50, 150].slice(0, n).map((y) => <g key={y}><Arrow from={[152, y]} to={[248, y]} color={LINE} w={1.5} /><Note x={128} y={y + 5} color={HOT} size={15} clear>+</Note><Note x={272} y={y + 5} color={INK} size={15} clear>−</Note></g>)}
            <Note x={200} y={22}>2 µF, 10⁵ V more each second</Note><Note x={56} y={86} color={HOT}>current</Note>
            {done ? <><Arrow from={[156, 100]} to={[244, 100]} color={GOOD} w={4} /><Note x={200} y={192} color={GOOD}>The growing field counts as 0.2 A too</Note><Note x={344} y={86} color={GOOD}>0.2 A</Note></> : <Note x={200} y={192} color={HOT}>And in the gap?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SmallLamp({ done }) {
  return (
    <Scene label="A lamp of 60 W sends light in all directions. A point is 2 m away from it." seconds={5} height={226} done={done}>
      {(t) => (
        <>
          {range(8).map((i) => { const r = 12 + ((i + (t * 1.2) % 1) * 104) / 8; return <Ring key={i} x={118} y={113} r={r} color={HOT} w={1.6} opacity={Math.min(0.9, 16 / r)} />; })}
          <Ring x={118} y={113} r={98} dash w={1.5} color={done ? GOOD : LINE} />
          <Line d="M118 113H216" w={1.6} color={INK} /><Note x={170} y={106} color={INK} clear>2 m</Note>
          <Dot x={118} y={113} r={9} color={HOT} /><Note x={118} y={142} color={HOT} clear>60 W</Note><Dot x={216} y={113} r={5} color={done ? GOOD : INK} />
          {done
            ? <><Note x={234} y={74} at="start">60 W spread over</Note><Note x={234} y={94} at="start">4π · 2² = 50.3 m²</Note><Note x={234} y={120} at="start">I = 1.19 W/m²</Note><Note x={234} y={150} at="start" color={GOOD} size={15}>E₀ = 30 V/m</Note></>
            : <Note x={230} y={118} at="start" color={HOT}>E₀ = ?</Note>}
        </>
      )}
    </Scene>
  );
}

export function InsideGlass({ done }) {
  const [glass, y] = [70 / 1.5, 100]; // Wavelengths in pixels. In vacuum it is 70, so 1.5 times as long.
  const wave = (x, t) => y - 30 * Math.sin(TAU * ((x < 214 ? (x - 214) / glass : (x - 214) / 70) + 0.5 * t));
  return (
    <Scene label={done ? "A light wave comes from vacuum on the right into glass on the left" : "A light wave inside a clear medium"} seconds={done ? 5 : 0} height={190} done={done} later>
      {(t) => done ? (
        <>
          <rect x="10" y="44" width="204" height="112" fill="var(--bg-hover)" /><Line d="M214 34V166" />
          <Line d={through(trace((x) => [x, wave(x, t)], 12, 388, 300))} color={HOT} w={2.4} />
          <Arrow from={[330, 26]} to={[262, 26]} color={GOOD} /><Note x={338} y={31} at="start" color={GOOD}>to −x</Note>
          <Note x={18} y={31} at="start">medium, v = 2 × 10⁸ m/s</Note>
          <Line d={`M${120 - glass / 2} 146v-9M${120 + glass / 2} 146v-9M${120 - glass / 2} 142H${120 + glass / 2}`} color={GOOD} w={1.6} /><Note x={112} y={176} color={GOOD}>209 nm in here</Note>
          <Line d="M266 146v-9M336 146v-9M266 142H336" color={GOOD} w={1.6} /><Note x={301} y={176} color={GOOD}>314 nm in vacuum</Note>
        </>
      ) : (
        <>
          <rect x="10" y="44" width="380" height="112" rx="6" fill="var(--bg-hover)" />
          <Line d={through(trace((x) => [x, y - 30 * Math.sin((TAU * (x - 14)) / 62)], 14, 386, 260))} color={HOT} w={2.4} />
          <Note x={200} y={30}>E = E₀ sin(3 × 10⁷ x + 6 × 10¹⁵ t)</Note><Note x={200} y={178} color={HOT}>Which way, how fast, how long?</Note>
        </>
      )}
    </Scene>
  );
}

export function LightOnMirror({ done }) {
  const [x, y, far] = [148, 164, 150];
  const [side, high] = [Math.sin(rad(60)), Math.cos(rad(60))];
  return (
    <Scene label="A laser beam of 3 W falls on a mirror at 60 degrees to the normal" seconds={4} height={214} done={done}>
      {(t) => {
        const share = part(t, 0, 2);
        const p = 72; // The momentum of the light as an arrow
        const [a, b, c] = [[288, 104], [288 + p * side, 104 + p * high], [288 + p * side, 104 - p * high]];
        return (
          <>
            <Floor y={y} from={24} to={262} /><Line d={`M${x} ${y}V44`} dash w={1.4} />
            <Ray on={[[x - far * side, y - far * high], [x, y]]} share={part(share, 0, 0.5)} w={3} /><Ray on={[[x, y], [x + (far - 20) * side, y - (far - 20) * high]]} share={part(share, 0.5, 1)} w={3} />
            <Line d={through(trace((k) => [x - 40 * Math.sin(k), y - 40 * Math.cos(k)], 0, rad(60), 20))} w={1.4} /><Note x={x - 28} y={y - 46}>60°</Note><Note x={42} y={76} at="start" color={HOT}>3 W</Note>
            {done && t > 2 && <><Arrow from={a} to={b} /><Arrow from={a} to={c} /><Note x={300} y={140} at="end" color={HOT} size={13}>in</Note><Note x={300} y={78} at="end" color={HOT} size={13}>out</Note></>}
            {done && t > 2.6 && <><Arrow from={b} to={c} color={GOOD} w={3} /><Note x={330} y={50} color={GOOD} size={13}>change of momentum</Note><Note x={330} y={162} color={GOOD} size={13}>as long as “in”</Note></>}
            {done ? t > 2 && <><Arrow from={[x, y + 4]} to={[x, y + 42]} color={GOOD} w={3} /><Note x={x + 12} y={y + 38} at="start" color={GOOD}>3 W / c = 10 nN</Note></> : <Note x={x} y={y + 38} color={HOT}>force = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SunSail({ done }) {
  return (
    <Scene label="A thin sail faces the Sun. The light pushes it away and gravity pulls it back." seconds={done ? 5 : 0} height={200} done={done} later>
      {(t) => {
        const x = done ? 164 + 126 * soft(part(t, 0.3, 4.2)) : 200;
        const pull = 74 * ((164 - 42) / (x - 42)) ** 2; // Both forces fall with the square of the distance
        return (
          <>
            {range(9).map((i) => <Line key={i} d={through([[42, 100], [x - 4, 48 + i * 13]])} color={HOT} w={1.2} opacity="0.3" />)}
            <Dot x={42} y={100} r={28} color={HOT} /><Note x={42} y={150}>Sun</Note>
            <path d={`M${x} 44V156`} stroke={INK} strokeWidth="4" /><Note x={x} y={34} color={INK}>sail</Note>
            <Arrow from={[x + 3, 80]} to={[x + 3 + pull, 80]} w={3} /><Arrow from={[x - 3, 122]} to={[x - 3 - pull, 122]} color={INK} w={3} />
            {(x < 215) && <><Note x={x + 10} y={70} at="start" color={HOT}>push of the light</Note><Note x={x - 8} y={144} at="end" color={INK} clear>gravity</Note></>}
            {done ? t > 4.2 && <><Note x={300} y={178} color={GOOD}>equal at every distance</Note><Note x={300} y={196} color={GOOD}>with 1.51 g for 1 m²</Note></> : <Note x={270} y={178} color={HOT}>Mass of 1 m² = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}
