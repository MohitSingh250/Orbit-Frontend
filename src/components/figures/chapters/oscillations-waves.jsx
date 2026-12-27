import { Arrow, Block, Dot, Floor, Line, Note, Scene, Spring } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, part, range, soft, through, trace } from "../math";

export function EnergyHalfWay({ done }) {
  const [cx, A] = [done ? 150 : 215, 100];
  const [base, full] = [150, 110];
  const energy = (x) => [cx + x * A, base - full * x * x];
  return (
    <Scene label="A body swings between −A and A. The place half-way to the end is marked." seconds={6} height={done ? 222 : 170} done={done}>
      {(t) => {
        const place = Math.cos((TAU * t) / 4.5 + 1.05 - (TAU * 6) / 4.5); // It ends at A/2
        const x = cx + place * A;
        const y = done ? 178 : 88;
        return (
          <>
            {done && (
              <>
                <Line d={`M${cx - A - 14} ${base - full}H${cx + A + 14}`} color={LINE} w={1.6} /><Note x={cx - A - 6} y={base - full - 9} at="start" size={13}>all the energy</Note>
                <Line d={through(trace(energy, -1, 1, 50))} color={HOT} w={2.4} /><Line d={`M${cx - A - 14} ${base}H${cx + A + 14}`} color={SOFT} />
                <Line d={`M${x} ${base}V${energy(place)[1]}`} color={HOT} w={6} strokeLinecap="butt" /><Line d={`M${x} ${energy(place)[1]}V${base - full}`} color={GOOD} w={6} strokeLinecap="butt" />
                <Line d={`M${cx + A / 2} ${base - full}V${y + 8}`} dash color={LINE} w={1.4} />
                <Note x={292} y={72} at="start" color={GOOD}>kinetic</Note><Note x={292} y={140} at="start" color={HOT}>potential</Note>
                {t > 5.4 && <><Note x={292} y={94} at="start" color={GOOD} size={16}>1 − ¼ = 75%</Note><Note x={292} y={162} at="start" color={HOT}>(½)² = ¼</Note></>}
              </>
            )}
            {!done && <><Line d={`M20 ${y - 30}V${y + 26}`} w={4} /><Spring from={[20, y]} to={[x - 22, y]} coils={11} /><Floor y={y + 24} /></>}
            {done ? <Dot x={x} y={y} r={8} color={INK} /> : <Block x={x} y={y} w={44} h={44}> </Block>}
            {[[-1, "−A"], [0, "0"], [0.5, "A/2"], [1, "A"]].map(([at, words]) => <Note key={words} x={cx + at * A} y={done ? 212 : 146} color={at === 0.5 ? HOT : undefined}>{words}</Note>)}
            {!done && <><Line d={`M${cx + A / 2} 34V112`} color={HOT} dash w={1.5} /><Note x={cx + A / 2} y={24} color={HOT}>here: how much is kinetic?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/** A pipe with the wave of its air in it. `quarters` is its length in quarters of the wave. */
const Pipe = ({ y, closed, length, quarters, t, color }) => {
  const wave = (side) => (s) => [40 + s * length, y + side * 17 * (closed ? Math.sin((s * quarters * Math.PI) / 2) : Math.cos((s * quarters * Math.PI) / 2))];
  return (
    <g>
      <rect x="40" y={y - 24} width={length} height="48" fill="var(--bg-tertiary)" />
      {quarters && <>{[1, -1].map((side) => <Line key={side} d={through(trace(wave(side), 0, 1, 60))} color={SOFT} w={1.6} />)}<Line d={through(trace(wave(Math.cos((TAU * t) / 1.5)), 0, 1, 60))} color={color} w={2.6} /></>}
      <Line d={`M40 ${y - 24}H${40 + length}M40 ${y + 24}H${40 + length}`} color={INK} w={2.8} />{closed && <Line d={`M40 ${y - 24}V${y + 24}`} color={INK} w={5} />}
    </g>
  );
};
export function TwoPipes({ done }) {
  const quarter = 84;
  return (
    <Scene label="A pipe closed at one end and a pipe open at both ends give the same note" seconds={done ? 4.5 : 0} height={done ? 224 : 180} done={done} later>
      {(t) => (done ? (
        <>
          <Pipe y={48} closed length={3 * quarter} quarters={3} t={t} color={HOT} /><Pipe y={148} length={2 * quarter} quarters={2} t={t} color={GOOD} />
          <Line d={range(4).map((i) => `M${40 + i * quarter} 80v8`).join("") + range(3).map((i) => `M${40 + i * quarter} 180v8`).join("")} w={1.6} />
          {range(3).map((i) => <Note key={i} x={40 + (i + 0.5) * quarter} y={92} size={13}>¼ λ</Note>)}{range(2).map((i) => <Note key={i} x={40 + (i + 0.5) * quarter} y={192} size={13}>¼ λ</Note>)}
          <Note x={302} y={42} at="start" color={HOT}>closed:</Note><Note x={302} y={62} at="start" color={HOT}>3 quarters</Note><Note x={218} y={142} at="start" color={GOOD}>open:</Note><Note x={218} y={162} at="start" color={GOOD}>2 quarters</Note>
          <Note x={200} y={217} color={GOOD} size={15}>Same note, same λ: 3/2 times as long</Note>
        </>
      ) : (
        <>
          <Pipe y={46} closed length={210} t={0} /><Pipe y={126} length={210} t={0} />
          <Note x={145} y={51}>first overtone</Note><Note x={145} y={131}>fundamental</Note>
          <Note x={266} y={42} at="start">closed at one end</Note><Note x={266} y={62} at="start" color={HOT}>length ?</Note><Note x={266} y={122} at="start">open at both ends</Note><Note x={266} y={142} at="start" color={HOT}>length ?</Note>
          <Note x={200} y={174} size={13}>the same frequency, the lengths are not to scale</Note>
        </>
      ))}
    </Scene>
  );
}

export function TuningByBeats({ done }) {
  const beat = (n, y) => trace((s) => [60 + s * 190, y - 20 * Math.cos(Math.PI * n * s) * Math.sin(TAU * 34 * s)], 0, 1, 380);
  const px = (f) => 200 + (f - 256) * 24;
  return (
    <Scene label="The sound of a string and a fork of 256 Hz: 4 beats in a second, and 2 beats after the string is tightened" seconds={4} height={done ? 234 : 150} done={done}>
      {(t) => {
        const one = part(t, 0, 1.4);
        const two = part(t, 2, 3.4);
        const tight = 2 * soft(part(t, 1.4, 2.2)); // The string is tightened
        return (
          <>
            {[[4, 34, one, "4 beats a second"], [2, 92, two, "2 after tightening"]].map(([n, y, now, words], i) => (
              <g key={n}>
                <Line d={through(beat(n, y))} color={SOFT} w={1.4} /><Line d={through(beat(n, y).slice(0, Math.round(380 * now) + 1))} color={HOT} w={1.6} />
                <Note x={262} y={y + 5} at="start" color={i ? HOT : undefined}>{words}</Note>
              </g>
            ))}
            {!done && <><Arrow from={[60, 130]} to={[250, 130]} color={LINE} both w={1.4} /><Note x={155} y={146} size={13}>1 second</Note></>}
            {done && (
              <>
                <Line d="M60 186H362" /><Line d="M200 176v20" color={INK} w={3} /><Note x={200} y={214} color={INK}>fork 256</Note>
                <Dot x={px(252 + tight)} y={186} r={7} color={GOOD} /><Note x={px(252)} y={214} color={GOOD}>252</Note><Arrow from={[px(252) + 4, 164]} to={[px(254), 164]} color={GOOD} />
                <Dot x={px(260 + tight)} y={186} r={7} color={LINE} /><Note x={px(260)} y={214}>260</Note><Arrow from={[px(260) + 4, 164]} to={[px(262), 164]} color={LINE} />
                <Note x={px(252) - 4} y={150} color={GOOD} size={13}>closer: fewer beats</Note><Note x={px(260) + 16} y={150} size={13}>farther: more beats</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

export function ClayOnBlock({ done }) {
  const [centre, A, w] = [215, 84, Math.PI]; // The first period is 2 s
  const slow = w / Math.SQRT2; // Twice the mass
  const row = (y, t, lands, after, words) => {
    const stuck = t >= lands;
    const x = centre + (stuck ? after(t - lands) : A * Math.cos(w * t));
    const landing = centre + A * Math.cos(w * lands);
    const fall = part(t, lands - 0.5, lands);
    return (
      <g key={y}>
        <Line d={`M30 ${y - 32}V${y + 20}`} w={4} /><Line d={`M30 ${y + 20}H372`} />
        <Line d={`M${centre} ${y - 26}V${y + 20}`} dash color={SOFT} w={1.5} /><Line d={`M${centre + A} ${y - 26}V${y + 20}M${centre - A} ${y - 26}V${y + 20}`} dash color={SOFT} w={1.5} />
        <Spring from={[30, y]} to={[x - 20, y]} coils={11} /><Block x={x} y={y} w={40} h={38}>m</Block>
        <ellipse cx={stuck ? x : landing} cy={stuck ? y - 24 : y - 62 + 38 * fall * fall} rx="13" ry="6.5" fill={HOT} opacity={!done || fall > 0 ? 1 : 0.35} />
        {words(x, y, stuck)}
      </g>
    );
  };
  return (
    <Scene label="A block of mass m swings on a spring. A lump of clay of mass m falls straight down on it." seconds={done ? 7 : 4} height={done ? 244 : 130} done={done}>
      {(t) => (done ? (
        <>
          {row(76, t, 1.5, (s) => (A / Math.SQRT2) * Math.sin(slow * s), (x, y, stuck) => stuck && <><Note x={30} y={y - 48} at="start">at the centre</Note><Arrow from={[centre, y + 32]} to={[centre + A / Math.SQRT2, y + 32]} color={GOOD} w={1.8} /><Note x={centre + 70} y={y + 38} at="start" color={GOOD}>A/√2</Note></>)}
          {row(188, t, 2, (s) => A * Math.cos(slow * s), (x, y, stuck) => stuck && <><Note x={30} y={y - 48} at="start">at an end</Note><Arrow from={[centre, y + 32]} to={[centre + A, y + 32]} color={GOOD} w={1.8} /><Note x={centre + A + 10} y={y + 38} at="start" color={GOOD}>still A</Note></>)}
          {t > 2.2 && <><Note x={204} y={227} at="end" color={GOOD}>√2 times the period</Note><Note x={204} y={115} at="end" color={GOOD}>√2 times the period</Note></>}
        </>
      ) : (
        <>
          <Spring from={[30, 84]} to={[centre + A * Math.cos(w * t) - 20, 84]} coils={11} /><Line d="M30 52V104" w={4} /><Floor y={104} from={30} to={372} />
          <Block x={centre + A * Math.cos(w * t)} y={84} w={40} h={38}>m</Block>
          <Line d={`M${centre} 58V104M${centre - A} 58V104M${centre + A} 58V104`} dash color={SOFT} w={1.5} />
          <ellipse cx={centre} cy="26" rx="13" ry="6.5" fill={HOT} /><ellipse cx={centre + A} cy="26" rx="13" ry="6.5" fill={HOT} /><Arrow from={[centre, 36]} to={[centre, 54]} w={1.6} /><Arrow from={[centre + A, 36]} to={[centre + A, 54]} w={1.6} />
          <Note x={centre + 42} y={31} color={HOT}>or</Note><Note x={190} y={31} at="end" color={HOT}>clay, mass m</Note>
        </>
      ))}
    </Scene>
  );
}
