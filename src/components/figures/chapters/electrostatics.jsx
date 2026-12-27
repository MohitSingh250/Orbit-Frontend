import { Arrow, Axes, Dot, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, TAU, grid, mix, part, range, soft, through, trace } from "../math";
import { Charge } from "./kit-physics-b";

export function MetalBall({ done }) {
  const [cx, cy, r] = [82, 112, 52];
  const at = (d, y) => [196 + d * 60, 184 - y * 58]; // d is the distance in radii
  return (
    <Scene label="A hollow metal ball with charges on its surface" seconds={done ? 5 : 0} height={222} done={done} later>
      {(t) => {
        const d = done ? 2.9 * part(t, 0.4, 4.4) : 0;
        const curve = (f, from, to) => through(trace((s) => at(s, f(s)), from, Math.max(from + 0.01, to), 50));
        return (
          <>
            <Ring x={cx} y={cy} r={r} color={INK} w={3} />{range(12).map((i) => <Note key={i} x={cx + 63 * Math.cos((i * TAU) / 12)} y={cy + 5 + 63 * Math.sin((i * TAU) / 12)} color={HOT} size={15}>+</Note>)}
            {done
              ? <>
                <Axes x={196} y={184} right={190} up={144} low xName="from the centre" yName="" xTicks={[[at(1, 0)[0], "R"]]} /><Line d={`M${at(1, 0)[0]} 184V50`} dash w={1.4} />
                <Line d={curve((s) => 2 / Math.max(1, s), 0, d)} color={GOOD} w={2.6} /><Note x={at(0.5, 0)[0]} y={58} color={GOOD} size={13}>potential</Note>
                <Line d={curve(() => 0, 0, Math.min(1, d))} color={HOT} w={3.4} />{d > 1 && <Line d={`M${at(1, 0)[0]} 184V${at(1, 1.25)[1]}${curve((s) => 1.25 / (s * s), 1, d).replace("M", "L")}`} color={HOT} w={2.6} />}<Note x={at(0.5, 0)[0]} y={174} color={HOT} size={13}>field = 0</Note>
                <Line d={`M${cx} ${cy}h${Math.min(98, d * r)}`} w={1.6} /><Dot x={cx + Math.min(98, d * r)} y={cy} r={5} color={GOOD} />
                {d > 2.8 && <Note x={388} y={22} at="end" color={GOOD}>Inside, the potential stays the same</Note>}
              </>
              : <><Dot x={cx} y={cy} r={5} color={HOT} /><Line d={`M${cx + 8} ${cy}H206`} dash w={1.5} color={HOT} /><Note x={214} y={106} at="start" color={HOT}>field here = ?</Note><Note x={214} y={128} at="start" color={HOT}>potential here = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

const Cube = ({ x, y = 72, side = 104, color = INK, dash }) => {
  const [dx, dy] = [40, -34]; // The edges that go away from the reader
  return (
    <g>
      <Line d={`M${x + dx} ${y + dy}V${y + side + dy}H${x + side + dx}M${x + dx} ${y + side + dy}L${x} ${y + side}`} color={color} w={1.3} opacity="0.5" />
      <Line d={`M${x} ${y}H${x + side}V${y + side}H${x}ZM${x} ${y}l${dx} ${dy}h${side}v${side}l${-dx} ${-dy}M${x + side} ${y}l${dx} ${dy}`} color={color} w={2.2} dash={dash} />
    </g>
  );
};
export function ChargeOnFace({ done }) {
  const [qx, qy] = [180, 107]; // The middle of the right face of the first cube
  return (
    <Scene label="A cube with a point charge exactly in the middle of its right face" seconds={done ? 4 : 0} height={214} done={done} later>
      {(t) => {
        const near = soft(part(t, 0.4, 1.6));
        const out = part(t, 1.8, 3);
        return (
          <>
            <path d="M160 72L200 38V142L160 176Z" fill="var(--bg-hover)" />
            <Cube x={56} />{done && <g opacity={near}><Cube x={mix(200, 160, near)} color={LINE} dash /></g>}
            {done && out > 0 && range(12).map((i) => { const a = ((i + 0.5) * TAU) / 12; const left = Math.cos(a) < 0; const [c, s] = [Math.cos(a), Math.sin(a)]; return <Arrow key={i} from={[qx + 14 * c, qy + 14 * s]} to={[qx + (14 + 72 * out) * c, qy + (14 + 72 * out) * s]} color={left ? GOOD : LINE} w={2} />; })}
            <Charge x={qx} y={qy} r={9} plus />{!done && <Note x={180} y={91} color={HOT}>q</Note>}
            {done ? out === 1 && <><Note x={76} y={200} color={GOOD}>half of the lines</Note><Note x={252} y={200}>the other half</Note></> : <Note x={252} y={110} at="start" color={HOT}>flux = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function HalfFilled({ done }) {
  const [top, middle, low] = [36, 104, 172];
  return (
    <Scene label="A capacitor whose lower half of the gap is filled with a slab of dielectric constant 3" seconds={done ? 3 : 0} height={208} done={done} later>
      {(t) => {
        const share = part(t, 0.3, 1.8);
        return (
          <>
            <rect x="24" y={middle} width="170" height={low - middle} fill={HOT} fillOpacity="0.2" /><Line d={`M24 ${middle}H194`} color={HOT} w={1.6} />
            <path d={`M20 ${top}H198M20 ${low}H198`} stroke={INK} strokeWidth="6" strokeLinecap="butt" />
            {done && range(6).map((i) => <Arrow key={i} from={[38 + i * 28, top + 7]} to={[38 + i * 28, top + 7 + (middle - top - 9) * share]} color={INK} w={1.8} />)}
            {done && share === 1 && [1, 4].map((i) => <Arrow key={i} from={[38 + i * 28, middle + 3]} to={[38 + i * 28, low - 5]} color={INK} w={1.8} />)}
            {!done && <><Note x={109} y={76}>air</Note><Note x={109} y={144}>K = 3</Note></>}<Note x={12} y={196} at="start" size={13}>each layer is half of the gap</Note>
            {done ? share === 1 && (
              <>
                <Note x={204} y={74} at="start" size={13}>air</Note><Note x={204} y={138} at="start" size={13}>K = 3: a third</Note><Note x={204} y={154} at="start" size={13}>of the field</Note>
                <Line d="M330 20V62M330 72V130M330 140V182M314 62H346M314 72H346M314 130H346M314 140H346" color={GOOD} w={2.4} /><Note x={354} y={72} at="start" color={GOOD}>2C</Note><Note x={354} y={140} at="start" color={GOOD}>6C</Note>{t > 2.4 && <Note x={388} y={202} at="end" color={GOOD} size={15}>together 3/2 C</Note>}
              </>
            ) : <><Note x={234} y={98} at="start">C when it is empty</Note><Note x={234} y={122} at="start" color={HOT}>and now?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function ShareCharge({ done }) {
  const [low, volt] = [166, 2.5]; // The width of a glass is its capacitance, the height of the water is the voltage
  return (
    <Scene label="A capacitor of 4 microfarad with 50 V and an empty one of 6 microfarad, drawn as two glasses that can be joined" seconds={done ? 4.5 : 0} height={214} done={done} later>
      {(t) => {
        const flow = done ? 1 - (1 - part(t, 0.9, 3.4)) ** 2 : 0;
        const [a, b] = [50 - 30 * flow, 20 * flow];
        const open = done && t > 0.7;
        return (
          <>
            {[[58, 72, a, "4 µF"], [206, 108, b, "6 µF"]].map(([x, w, volts, name]) => (
              <g key={name}>
                <path d={`M${x} ${low}V${low - volts * volt}h${w}V${low}Z`} fill={flow === 1 ? GOOD : HOT} fillOpacity="0.35" /><Line d={`M${x} 34V${low}h${w}V34`} color={INK} w={2.4} /><Note x={x + w / 2} y={low + 22}>{name}</Note>
              </g>
            ))}
            <path d={`M130 ${low - 12}H206V${low}H130Z`} fill={flow ? (flow === 1 ? GOOD : HOT) : "var(--stage)"} fillOpacity={flow ? 0.35 : 1} /><Line d={`M130 ${low - 12}H206M130 ${low}H206`} color={INK} w={2.4} />
            <Line d={open ? `M160 ${low - 6}H176` : `M168 ${low - 18}V${low + 6}`} color={open ? LINE : HOT} w={4} />
            <Note x={50} y={low - a * volt + 5} at="end" color={flow === 1 ? GOOD : INK}>{Math.round(a)} V</Note><Note x={322} y={low - b * volt + (flow ? 5 : -2)} at="start" color={flow === 1 ? GOOD : INK}>{Math.round(b)} V</Note>
            {done ? flow === 1 && <Note x={200} y={20} color={GOOD}>5 mJ before, 2 mJ now: 3 mJ became heat</Note> : <Note x={200} y={20} color={HOT}>The gate opens. Where does it stop?</Note>}
            <Note x={200} y={208} size={13}>width: capacitance, height: voltage, area: charge</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function EarthedShell({ done }) {
  const [x, y, a] = [132, 108, 45];
  return (
    <Scene label="A small metal shell of radius a, joined to the earth, inside a shell of radius 2a with the charge Q" seconds={done ? 4 : 0} height={222} done={done} later>
      {(t) => {
        const came = done ? Math.floor(6 * part(t, 0.6, 3)) : 0;
        const wire = [[x + a, y], [286, y], [286, 176]];
        return (
          <>
            <Ring x={x} y={y} r={2 * a} color={INK} w={3} /><Ring x={x} y={y} r={a} color={done ? GOOD : HOT} w={3} />
            <path d={`M${x + 2 * a} ${y - 6}v12`} stroke="var(--stage)" strokeWidth="6" strokeLinecap="butt" /><Line d={through(wire)} /><Line d="M270 178H302M276 185H296M282 192H290" w={2.4} />
            {range(12).map((i) => { const k = ((i + 0.5) * TAU) / 12; return <Note key={i} x={x + 101 * Math.cos(k)} y={y + 5 + 101 * Math.sin(k)} color={HOT} size={15}>+</Note>; })}
            {range(came).map((i) => { const k = ((i + 0.5) * TAU) / 6; return <Note key={i} x={x + 57 * Math.cos(k)} y={y + 6 + 57 * Math.sin(k)} color={GOOD} size={17}>−</Note>; })}
            {done && t > 0.4 && came < 6 && range(4).map((i) => { const s = (t * 0.9 + i / 4) % 1; const [px, py] = s < 0.36 ? [286, mix(170, y, s / 0.36)] : [mix(286, x + a + 6, (s - 0.36) / 0.64), y]; return <Charge key={i} x={px} y={py} r={5.5} />; })}
            <Line d={`M${x} ${y}l${-a * 0.71} ${a * 0.71}`} w={1.3} /><Dot x={x} y={y} r={2.5} color={LINE} /><Note x={x - 6} y={y + 26} size={13}>a</Note><Note x={x - 64} y={y - 34} size={13}>2a</Note>
            <Note x={250} y={40} at="start" color={HOT}>Q outside</Note>
            {done ? came === 6 && <><Note x={250} y={64} at="start" color={GOOD}>kq/a + kQ/2a = 0</Note><Note x={250} y={88} at="start" color={GOOD} size={15}>q = −Q/2</Note></> : <Note x={250} y={64} at="start" color={HOT}>charge inside = ?</Note>}
            <Note x={286} y={210} size={13}>earth, V = 0</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function ThreeCharges({ done }) {
  const y = 92;
  return (
    <Scene label="The charges +4q and +q are 30 cm apart. A third charge is on the line between them." seconds={done ? 4 : 0} height={188} done={done} later>
      {(t) => {
        const cm = done ? mix(12, 20, soft(part(t, 0.4, 3))) : 14;
        const x = 50 + cm * 10;
        const [one, two] = [(4 / cm ** 2) * 4400, (1 / (30 - cm) ** 2) * 4400]; // Both forces in the same scale
        const even = done && cm === 20;
        return (
          <>
            <Line d={`M50 ${y}H350`} dash w={1.5} /><Charge x={50} y={y} r={20} plus /><Charge x={350} y={y} r={11} plus /><Note x={50} y={y - 32} color={HOT}>+4q</Note><Note x={350} y={y - 32} color={HOT}>+q</Note>
            <Dot x={x} y={y} r={9} color={even ? GOOD : INK} />
            {done && <><Arrow from={[x + 12, y - 12]} to={[x + 12 + one, y - 12]} color={even ? GOOD : HOT} w={3} /><Arrow from={[x - 12, y - 12]} to={[x - 12 - two, y - 12]} color={even ? GOOD : INK} w={3} />{!even && <><Note x={x + 14} y={y - 24} at="start" color={HOT} size={13}>from +4q</Note><Note x={x - 12} y={y - 24} at="end" color={INK} size={13}>from +q</Note></>}</>}
            {done && even ? <><Arrow from={[50, 138]} to={[x, 138]} color={GOOD} both w={1.8} /><Note x={150} y={160} color={GOOD} size={15}>20 cm</Note><Arrow from={[x, 138]} to={[350, 138]} color={LINE} both w={1.5} /><Note x={300} y={160}>10 cm</Note><Note x={x} y={y - 26} color={GOOD}>equal forces</Note></> : <><Arrow from={[50, 150]} to={[350, 150]} color={LINE} both w={1.5} /><Note x={200} y={172}>30 cm</Note></>}
            {!done && <Note x={x} y={y - 26} color={HOT}>Where is it at rest?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/* Places spread evenly over a disc, so that the number of charges on an area can be compared. */
const spread = (n, r) => range(n).map((i) => { const far = r * Math.sqrt((i + 0.5) / n); return [far * Math.cos(i * 2.39996), far * Math.sin(i * 2.39996)]; });
export function TwoSpheres({ done }) {
  const [small, large] = [{ x: 78, r: 34 }, { x: 278, r: 68 }];
  const y = 92;
  return (
    <Scene label="Two metal spheres with the radii R and 2R, joined by a long thin wire" seconds={done ? 5 : 0} height={216} done={done} later>
      {(t) => {
        const [from, few, many] = [spread(18, 29), spread(6, 28), spread(12, 60)];
        return (
          <>
            <Line d={`M${small.x + small.r} ${y}H${large.x - large.r}`} /><Ring x={small.x} y={y} r={small.r} color={INK} fill="var(--bg-hover)" /><Ring x={large.x} y={y} r={large.r} color={INK} fill="var(--bg-hover)" />
            {done && range(18).map((i) => {
              const goes = i >= 6;
              const share = soft(goes ? part(t, 0.5 + (i - 6) * 0.2, 1.7 + (i - 6) * 0.2) : part(t, 1, 3));
              const [a, b] = [[small.x + from[i][0], y + from[i][1]], goes ? [large.x + many[i - 6][0], y + many[i - 6][1]] : [small.x + few[i][0], y + few[i][1]]];
              const [exit, entry] = [[small.x + small.r, y], [large.x - large.r, y]];
              const place = !goes ? [mix(a[0], b[0], share), mix(a[1], b[1], share)] : share < 0.2 ? [mix(a[0], exit[0], share * 5), mix(a[1], y, share * 5)] : share < 0.7 ? [mix(exit[0], entry[0], share * 2 - 0.4), y] : [mix(entry[0], b[0], (share - 0.7) / 0.3), mix(y, b[1], (share - 0.7) / 0.3)];
              return <Charge key={i} x={place[0]} y={place[1]} r={5.5} plus />;
            })}
            {!done && <><Note x={small.x} y={y + 5}>R</Note><Note x={large.x} y={y + 5}>2R</Note><Note x={161} y={y - 12} size={13}>wire</Note><Note x={161} y={194} color={HOT}>How do they share the charge Q?</Note></>}
            {done && t > 4.2 && <><Note x={small.x} y={182} color={GOOD}>Q/3</Note><Note x={large.x} y={182} color={GOOD}>2Q/3</Note><Note x={200} y={208} color={GOOD}>same potential, but twice as dense on the small one</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function CutOff({ done }) {
  return (
    <Scene label="A charged capacitor without its battery. Its plates are pulled apart and a slab is pushed in." seconds={done ? 5.5 : 0} height={214} done={done} later>
      {(t) => {
        const wide = 1 + (done ? soft(part(t, 0.5, 2)) : 0);
        const fill = done ? soft(part(t, 2.6, 4.2)) : 0;
        const c = (1 + 2 * fill) / wide; // The filled part and the empty part lie side by side
        const bars = [["C", c, "3/2"], ["Q", 1, "1"], ["V", 1 / c, "2/3"], ["E", 1 / c / wide, "1/3"]];
        const top = 146 - 46 * wide;
        const end = done && fill === 1;
        return (
          <>
            {done && fill > 0 && <rect x="30" y={top + 4} width={128 * fill} height={146 - top - 8} fill={HOT} fillOpacity="0.3" />}
            <path d={`M26 ${top}H162M26 146H162`} stroke={INK} strokeWidth="6" strokeLinecap="butt" />
            {range(5).map((i) => <g key={i}><Note x={42 + i * 26} y={top - 8} color={HOT} size={15}>+</Note><Note x={42 + i * 26} y={166} color={INK} size={15}>−</Note></g>)}
            {done ? <Note x={94} y={196} size={13} color={end ? GOOD : undefined}>{end ? "K = 3 fills the gap" : wide > 1 && fill === 0 ? "distance doubled" : ""}</Note> : <><Note x={94} y={128} >d</Note><Note x={94} y={196} size={13}>no battery any more</Note></>}
            <Line d="M196 168H388" w={1.6} />{bars.map(([name, value, words], i) => { const x = 218 + i * 48; return <g key={name}><path d={`M${x - 13} 168V${168 - 62 * value}h26V168Z`} fill={end ? GOOD : name === "Q" ? INK : HOT} fillOpacity={end ? 0.6 : 0.4} /><Note x={x} y={187}>{name}</Note>{end && <Note x={x} y={160 - 62 * value} color={GOOD}>{words}</Note>}{!done && <Note x={x} y={98} color={HOT}>× ?</Note>}</g>; })}
            <Line d="M196 106H388" dash w={1.2} opacity={done ? 0.7 : 0} />
          </>
        );
      }}
    </Scene>
  );
}

export function ChargeCloud({ done }) {
  const field = (r) => (r < 9 ? r / 3 - (r * r) / 36 : 60.75 / (r * r)); // In units of ρ₀/ε₀ and cm
  const at = grid(214, 176, 13.6, 128);
  return (
    <Scene label="A ball of radius 9 cm whose charge gets thinner towards its surface" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => {
        const r = done ? 11.6 * part(t, 0.3, 3.8) : 0;
        const s = 8.6;
        return (
          <>
            {range(9).map((i) => <circle key={i} cx="96" cy="104" r={(9 - i) * s} fill={HOT} fillOpacity={0.115} />)}<Ring x={96} y={104} r={9 * s} w={1.6} />
            {done ? r > 0 && <Ring x={96} y={104} r={Math.min(r, 9) * s} color={INK} w={2} /> : null}{done && t > 4 && <Ring x={96} y={104} r={6 * s} color={GOOD} w={3} />}
            <Note x={96} y={206} size={13}>R = 9 cm</Note>
            {done ? (
              <>
                <Axes x={214} y={176} right={172} up={158} low xName="" yName="field" xTicks={[[at([6, 0])[0], "6"], [at([9, 0])[0], "9 cm"]]} />
                <Line d={through(trace((x) => at([x, field(x)]), 0, r || 0.01, 80))} color={HOT} w={2.6} /><Dot x={at([r, 0])[0]} y={at([0, field(r)])[1]} r={5} />
                {t > 4 && <><Line d={`M${at([6, 0])[0]} 176V${at([6, 1])[1]}`} color={GOOD} dash w={1.6} /><Dot x={at([6, 1])[0]} y={at([6, 1])[1]} r={6} color={GOOD} /><Note x={392} y={34} at="end" color={GOOD}>largest at 6 cm</Note></>}
              </>
            ) : (
              <>
                <Axes x={214} y={176} right={172} up={158} low xName="" yName="charge density" xTicks={[[at([9, 0])[0], "9 cm"]]} yTicks={[[62, "ρ₀"]]} /><Line d={`M214 62L${at([9, 0])[0]} 176`} color={HOT} w={2.6} />
                <Note x={392} y={52} at="end" color={HOT}>Where is the field largest?</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

export function DropSplits({ done }) {
  const [y, big] = [92, 52];
  const small = big / 2 ** (1 / 3);
  return (
    <Scene label="A charged ball splits into two equal balls of the same density that move apart" seconds={4} height={200} done={done}>
      {(t) => {
        const cut = soft(part(t, 0.6, 1.6));
        const apart = part(t, 1.2, 3.6);
        const r = mix(big, small, cut);
        const d = small * cut + (done ? 40 : 62) * apart * apart;
        const energy = 1 - 0.37 * apart * (2 - apart);
        const middle = done ? 132 : 200;
        return (
          <>
            {cut === 0 ? <Ring x={middle} y={y} r={big} color={HOT} fill="var(--bg-hover)" w={2.4} /> : [-1, 1].map((side) => <Ring key={side} x={middle + side * d} y={y} r={r} color={HOT} fill="var(--bg-hover)" w={2.4} />)}
            {cut === 0 ? <Note x={middle} y={y + 5} color={INK}>Q, R</Note> : cut === 1 && [-1, 1].map((side) => <Note key={side} x={middle + side * d} y={y + 5} color={INK}>Q/2</Note>)}
            {done ? (
              <>
                <Line d="M300 30V170H344V30" w={1.8} /><path d={`M302 168V${168 - 134 * energy}H342V168Z`} fill={HOT} fillOpacity="0.5" />{energy < 0.999 && <path d={`M302 34H342V${168 - 134 * energy}H302Z`} fill={GOOD} fillOpacity="0.5" />}
                <Note x={322} y={190} size={13}>electric energy</Note>{apart === 1 && <><Note x={352} y={64} at="start" color={GOOD}>37%</Note><Note x={352} y={130} at="start" color={HOT}>63%</Note><Note x={132} y={190} size={13}>each radius is only 21% smaller</Note></>}
              </>
            ) : <Note x={200} y={186} color={HOT}>How much electric energy is set free?</Note>}
          </>
        );
      }}
    </Scene>
  );
}
