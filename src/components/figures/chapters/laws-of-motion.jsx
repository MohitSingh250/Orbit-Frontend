import { Arrow, Block, Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, part, rad, range, soft, through } from "../math";

export function BookAndEarth({ done }) {
  return (
    <Scene label="A book on a table on the Earth, with the weight of the book" seconds={done ? 4 : 0} height={236} done={done} later>
      {(t) => {
        const [one, two, three] = [1, part(t, 0.6, 1.6), part(t, 2.4, 3)];
        return (
          <>
            <circle cx="150" cy="174" r="54" fill="var(--bg-hover)" stroke={LINE} strokeWidth="2" /><Note x={150} y={218}>Earth</Note>
            <Line d="M98 74H202M110 74V132M190 74V132" color={LINE} w={4} />
            <rect x="122" y="54" width="56" height="17" rx="3" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2.2" /><Line d="M128 54V71" color={INK} w={1.6} />
            <Dot x={158} y={63} r={3} color={HOT} /><Arrow from={[158, 63]} to={[158, 63 + 46 * one]} w={3} />
            <Note x={214} y={98} at="start" color={HOT}>weight: the Earth</Note><Note x={214} y={116} at="start" color={HOT}>pulls the book</Note>
            {done && two > 0 && <><Dot x={142} y={174} r={3} color={GOOD} /><Arrow from={[142, 174]} to={[142, 174 - 46 * two]} color={GOOD} w={3} /></>}
            {done && two === 1 && <><Note x={214} y={158} at="start" color={GOOD}>partner: the book</Note><Note x={214} y={176} at="start" color={GOOD}>pulls the Earth</Note></>}
            {done && three > 0 && <><Arrow from={[142, 56]} to={[142, 56 - 42 * three]} color={LINE} w={3} /><Note x={156} y={22} at="start">The push of the table acts on</Note><Note x={156} y={40} at="start">the book too: not the partner</Note></>}
            {!done && <Note x={214} y={166} at="start" color={HOT} size={15}>partner: ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function FrictionOnSlope({ done }) {
  const [x0, y0] = [30, 176];
  return (
    <Scene label="A block of 5 kg lies at rest on a slope of 30 degrees" seconds={done ? 4.6 : 0} height={done ? 226 : 196} done={done} later>
      {(t) => {
        const angle = done ? 30 * soft(part(t, 0.3, 3)) : 30;
        const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
        const [pull, limit] = [50 * s, 40 * c];
        const force = pull * 2.2;
        const on = (along, off) => [x0 + along * c - off * s, y0 - along * s - off * c]; // A place on the slope
        return (
          <>
            <Line d={`M${x0} ${y0}H232`} /><Line d={`M${x0} ${y0}L${on(200, 0).join(" ")}`} color={INK} w={2.6} />
            {angle > 8 && <><Line d={`M${x0 + 46} ${y0}A46 46 0 0 0 ${x0 + 46 * c} ${y0 - 46 * s}`} w={1.6} /><Note x={x0 + 62} y={y0 - 8} size={13}>{Math.round(angle)}°</Note></>}
            <Block x={on(120, 17)[0]} y={on(120, 17)[1]} w={50} h={34} turn={-angle}>5 kg</Block>
            {done && <><Arrow from={on(92, 10)} to={on(92 - force, 10)} color={INK} w={3} /><Arrow from={on(148, 10)} to={on(148 + force, 10)} color={GOOD} w={3} /></>}
            {done
              ? <>
                  {[["most friction can give", limit, LINE, 40], ["pull down the slope", pull, INK, 90], ["friction", pull, GOOD, 140]].map(([words, size, color, y]) => (
                    <g key={words}><Note x={256} y={y} at="start" size={13} color={color === LINE ? undefined : color}>{words}</Note><rect x="256" y={y + 7} width={size * 2.2} height="13" rx="3" fill={color} /><Note x={262 + size * 2.2} y={y + 18.5} at="start" size={13} color={color === LINE ? undefined : color}>{size.toFixed(size > 30 && angle === 30 ? 1 : 0)} N</Note></g>
                  ))}
                  {t > 3.2 && <Note x={200} y={216} color={GOOD} size={15}>Friction gives just what is needed: 25 N</Note>}
                </>
              : <><Arrow from={on(148, 10)} to={on(196, 10)} /><Note x={222} y={56} at="start" color={HOT}>friction: ? N</Note><Note x={262} y={104} at="start">static 0.8</Note><Note x={262} y={126} at="start">kinetic 0.6</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function BankedRoad({ done }) {
  const angle = done ? 45 : 28; // Before the solution the angle is only a sketch
  const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
  const [x0, y0, width] = [130, 188, 176];
  const on = (along, off) => [x0 + along * c - off * s, y0 - along * s - off * c];
  const place = done ? 116 : 88; // The car on the slope
  const [x, y] = on(place, 18);
  return (
    <Scene label="A car on a banked road, seen from behind. The centre of the curve is on the left." seconds={done ? 4 : 0} height={218} done={done} later>
      {(t) => {
        const [weight, push, sum] = [part(t, 0.3, 0.9), part(t, 1, 1.7), part(t, 2, 2.6)];
        const F = 54;
        return (
          <>
            <path d={`M${x0} ${y0}L${on(width, 0).join(" ")}V${y0}Z`} fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="2" /><Line d={`M${x0} ${y0}L${on(width, 0).join(" ")}`} color={INK} w={3} />
            <g transform={`translate(${on(place, 0).join(" ")}) rotate(${-angle})`} stroke={INK} strokeWidth="2.2" fill="var(--stage)"><rect x="-23" y="-10" width="9" height="10" rx="2" fill={INK} /><rect x="14" y="-10" width="9" height="10" rx="2" fill={INK} /><path d="M-24 -7V-20L-17 -22L-12 -34H12L17 -22L24 -20V-7Z" /></g>
            <Line d={`M${x0 + 34} ${y0}A34 34 0 0 0 ${x0 + 34 * c} ${y0 - 34 * s}`} w={1.6} />
            <Note x={x0 + 50} y={y0 - 9} color={done ? GOOD : HOT} size={13}>{done ? "45°" : "θ"}</Note>
            <Arrow from={[104, y0 + 12]} to={[34, y0 + 12]} color={LINE} w={1.6} /><Note x={24} y={y0 - 2} at="start" size={13}>centre, 40 m</Note>
            <Note x={on(134, -20)[0]} y={on(134, -20)[1] + 8} size={13} color={INK}>5 m</Note>
            {!done && <><Line d={`M${on(width, 0)[0] + 10} ${y0}V${on(width, 0)[1]}`} color={HOT} w={1.6} /><Note x={on(width, 0)[0] + 18} y={(y0 + on(width, 0)[1]) / 2 + 5} at="start" color={HOT}>? m higher</Note><Note x={x - 34} y={y - 14} at="end" color={INK}>72 km/h</Note></>}
            {done && (
              <>
                <Arrow from={[x, y]} to={[x, y + F * weight]} color={HOT} w={2.6} />{weight === 1 && <Note x={x + 9} y={y + F + 4} at="start" color={HOT} size={13}>mg</Note>}
                {push > 0 && <Arrow from={[x, y]} to={[x - F * push, y - F * push]} color={INK} w={2.6} />}{push === 1 && <Note x={x - F - 6} y={y - F + 2} at="end" color={INK} size={13}>push of the road</Note>}
                {sum > 0 && <><Line d={`M${x - F} ${y - F}V${y}`} dash w={1.4} /><Arrow from={[x, y]} to={[x - F * sum, y]} color={GOOD} w={3} /></>}{sum === 1 && <Note x={x - F - 6} y={y + 5} at="end" color={GOOD} size={13}>mv²/r = mg</Note>}
                {t > 3 && <><Line d={`M${on(width, 0)[0] + 10} ${y0}V${on(width, 0)[1]}`} color={GOOD} w={1.6} /><Note x={on(width, 0)[0] + 18} y={(y0 + on(width, 0)[1]) / 2 + 5} at="start" color={GOOD} size={15}>3.54 m</Note></>}
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoSlopes({ done }) {
  const once = 1.7; // Seconds for the smooth slope. The rough one needs twice as long.
  return (
    <Scene label="A block slides down a smooth slope, and another one down a rough slope of the same angle and length" seconds={2 * once + 0.6} height={done ? 216 : 190} done={done}>
      {(t) => [[16, "smooth", once], [210, "rough", 2 * once]].map(([x, words, time], i) => {
        const s = 14 + 150 * Math.min(1, t / time) ** 2;
        const [bx, by] = [x + 8 + s * Math.SQRT1_2 + 12 * Math.SQRT1_2, 26 + s * Math.SQRT1_2 - 12 * Math.SQRT1_2];
        const there = t >= time;
        return (
          <g key={words}>
            <path d={`M${x + 8} 26V160H${x + 142}Z`} fill="var(--bg-tertiary)" stroke={LINE} strokeWidth="2" />
            {i === 1 && <Line d={range(15).map((k) => `M${x + 14 + k * 8.6} ${33 + k * 8.6}l5 -1`).join("")} color={INK} w={2} />}
            <Line d={`M${x + 110} 160A32 32 0 0 1 ${x + 142 - 32 * Math.SQRT1_2} ${160 - 32 * Math.SQRT1_2}`} w={1.5} /><Note x={x + 98} y={153} size={13}>45°</Note>
            <Block x={bx} y={by} w={28} h={22} turn={45} color={HOT}> </Block>
            <Note x={x + 66} y={18} at="start" color={INK}>{words}</Note>
            <Note x={x + 110} y={64} at="start" color={there ? HOT : undefined}>{there ? (i ? "2 T" : "T") : ""}</Note>
            {done && <Note x={x + 66} y={182} color={GOOD}>{i ? "a/4 = g (1 − μ)/√2" : "a = g/√2"}</Note>}
            {done && i === 1 && there && <Note x={200} y={207} color={GOOD} size={15}>1 − μ = ¼, so μ = 0.75</Note>}
            {!done && <Note x={x + 66} y={182} color={i ? HOT : undefined}>{i ? "μ = ?" : "μ = 0"}</Note>}
          </g>
        );
      })}
    </Scene>
  );
}

export function RopeOnPole({ done }) {
  const [cx, cy] = [184, 92];
  const TURNS = 3 * Math.PI;
  const r = (a) => 45 + (a / TURNS) * 17;
  const at = (a) => [cx - r(a) * Math.cos(a), cy - r(a) * Math.sin(a)]; // From the left side over the top, 1.5 turns
  const tension = (a) => 1000 * 10 ** (-a / TURNS);
  const wide = (a) => (done ? 1.6 + (tension(a) / 1000) * 7 : 4);
  const pieces = 72;
  return (
    <Scene label="A rope makes one and a half turns around a pole. A load of 1000 N hangs on one end and a hand holds the other." seconds={done ? 5 : 0} height={232} done={done} later>
      {(t) => {
        const now = TURNS * part(t, 0.5, 4.2);
        const [x, y] = at(now);
        return (
          <>
            <circle cx={cx} cy={cy} r="38" fill="var(--bg-hover)" stroke={LINE} strokeWidth="2.4" /><Note x={cx} y={cy + 5}>pole</Note>
            <path d={`M${at(0).join(" ")}V176`} stroke={HOT} strokeWidth={wide(0)} strokeLinecap="butt" /><path d={`M${at(TURNS).join(" ")}V184`} stroke={HOT} strokeWidth={wide(TURNS)} strokeLinecap="butt" />
            {range(pieces).map((i) => { const [a, b] = [(TURNS * i) / pieces, (TURNS * (i + 1)) / pieces]; return <path key={i} d={through([at(a), at((a + b) / 2), at(b)])} stroke={HOT} strokeWidth={wide((a + b) / 2)} strokeLinecap="round" />; })}
            <Block x={at(0)[0]} y={194} w={64} h={36} color={INK}>1000 N</Block>
            <Arrow from={[at(TURNS)[0], 178]} to={[at(TURNS)[0], 208]} color={done ? GOOD : HOT} w={3} />
            <Note x={at(TURNS)[0] + 14} y={204} at="start" color={done ? GOOD : HOT} size={15}>{done ? "100 N" : "? N"}</Note>
            {!done && <><Note x={272} y={56} at="start">1.5 turns</Note><Note x={272} y={78} at="start">rough pole</Note></>}
            {done && (
              <>
                <Dot x={x} y={y} r={6} color={INK} />
                <Note x={272} y={42} at="start" color={INK}>pull in the rope</Note><Note x={272} y={64} at="start" color={INK} size={16}>{Math.round(tension(now))} N</Note>
                {[["½ turn", 464, Math.PI], ["1 turn", 215, 2 * Math.PI], ["1½ turns", 100, TURNS]].map(([words, N, a], i) => now >= a && <Note key={words} x={272} y={96 + i * 22} at="start" color={GOOD}>{words}: {N} N</Note>)}
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}
