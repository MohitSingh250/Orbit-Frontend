import { Arrow, Capacitor, Dot, Flow, Line, Note, Resistor, Ring, Scene } from "./kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, follow, part, rad, range, soft, through, trace } from "./math";

/** A field that points into the page, as small crosses, or out of it, as dots. */
const Field = ({ x1, x2, y1, y2, out, step = 34 }) => (
  <g>
    {range(Math.floor((x2 - x1) / step) + 1).flatMap((i) => range(Math.floor((y2 - y1) / step) + 1).map((j) => {
      const [x, y] = [x1 + i * step, y1 + j * step];
      return out ? <circle key={`${i} ${j}`} cx={x} cy={y} r="1.8" fill={LINE} opacity="0.7" /> : <path key={`${i} ${j}`} d={`M${x - 3.5} ${y - 3.5}l7 7m0 -7l-7 7`} stroke={LINE} strokeWidth="1.3" opacity="0.7" />;
    }))}
  </g>
);

export function Hairpin({ done, picture }) {
  const wire = [[394, 40], ...trace((a) => [130 - 70 * Math.sin(a), 110 - 70 * Math.cos(a)], 0, Math.PI, 40), [394, 180]];
  return (
    <Scene label={picture?.alt} seconds={6} height={218} done={done}>
      {(t) => (
        <>
          <Line d="M394 40H130A70 70 0 0 0 130 180H394" color={LINE} w={2.4} />
          <Flow on={wire} t={t} rate={1.5} gap={26} r={3.4} />
          <Dot x={130} y={110} r={4} /><Note x={146} y={115} at="start">O</Note>
          <Line d="M60 110H130" dash w={1.4} /><Note x={97} y={102} size={13}>10 cm</Note>
          <Arrow from={[300, 26]} to={[262, 26]} /><Note x={308} y={31} at="start" color={HOT}>10 A</Note>
          <Arrow from={[262, 196]} to={[300, 196]} /><Note x={308} y={201} at="start" color={HOT}>10 A</Note>
          {done && <><Ring x={130} y={110} r={11} color={GOOD} /><Note x={176} y={100} at="start" color={GOOD}>half circle 31.4 µT</Note><Note x={176} y={122} at="start" color={GOOD}>two straight parts 20 µT</Note><Note x={176} y={146} at="start" color={GOOD} size={15}>51.4 µT out of the page</Note></>}
        </>
      )}
    </Scene>
  );
}

export function Spiral({ done }) {
  const r = 30; // Seen from the side. The pitch is 2π/√3 times the radius, as for 60°.
  const pitch = (TAU / Math.sqrt(3)) * r;
  const at = (turns) => [36 + pitch * turns, 108 + r * Math.sin(TAU * turns)];
  return (
    <Scene label="A charged particle enters a field at 60 degrees and moves on a spiral" seconds={4.4} height={210} done={done}>
      {(t) => {
        const turns = Math.min(3.2, t);
        const [x, y] = at(turns);
        return (
          <>
            {[48, 78, 138, 168].map((level) => <Arrow key={level} from={[16, level]} to={[384, level]} color={SOFT} w={1.6} />)}<Note x={380} y={38} at="end">B</Note>
            <Line d="M16 108H384" dash w={1.4} />
            <Line d={through(trace(at, 0, turns || 0.001, 200))} color={HOT} w={2.4} />
            {turns < 0.3 && <><Arrow from={[36, 108]} to={[61, 151]} color={INK} /><Note x={70} y={132} at="start">60°</Note></>}
            <Dot x={x} y={y} r={6} color={HOT} />
            {done && turns > 1.3 && <><Line d={`M${at(0.25)[0]} ${108 + r + 6}V192M${at(1.25)[0]} ${108 + r + 6}V192`} color={GOOD} w={1.4} /><Arrow from={[at(0.25)[0], 186]} to={[at(1.25)[0], 186]} color={GOOD} both w={1.8} /><Note x={at(1.25)[0] + 12} y={192} at="start" color={GOOD}>pitch = 2π/√3 · r</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function ThreeParticles({ done }) {
  const all = [["p", 1], ["d", Math.SQRT2], ["α", 1]];
  return (
    <Scene label="A proton, a deuteron and an alpha particle with the same energy enter a magnetic field at right angles" seconds={done ? 4.4 : 1.6} height={225} done={done}>
      {(t) => (
        <>
          <Field x1={150} x2={380} y1={38} y2={212} /><Line d="M132 8V218" dash w={1.5} />
          {all.map(([name, radius], i) => {
            const r = 28 * radius;
            const y = [66, 152, 214][i];
            const angle = done ? Math.PI * part(t, 1.2, 3.6) : 0;
            const x0 = 40 + 92 * part(t, 0, 1.2);
            const [x, py] = angle ? [132 + r * Math.sin(angle), y - r + r * Math.cos(angle)] : [x0, y];
            const color = [INK, HOT, GOOD][i];
            return (
              <g key={name}>
                {angle > 0 && <Line d={through(trace((a) => [132 + r * Math.sin(a), y - r + r * Math.cos(a)], 0, angle, 30))} color={color} />}
                <Line d={`M40 ${y}H${Math.min(132, x0)}`} color={color} /><Dot x={x} y={py} r={7} color={color} />
                <Note x={18} y={y + 5} color={color}>{name}</Note>
                {done && t > 3.6 && <Note x={132 + r + 10} y={y - r + 5} at="start" color={color}>{["r", "√2 r", "r"][i]}</Note>}
              </g>
            );
          })}
          <Note x={370} y={16} at="end" size={13}>B into the page</Note>
        </>
      )}
    </Scene>
  );
}

export function CrossedFields({ done }) {
  const at = (a) => [60 + 26 * (a - Math.sin(a)), 176 - 26 * (1 - Math.cos(a))];
  return (
    <Scene label="A particle at rest where an electric field points up and a magnetic field points out of the page" seconds={done ? 5 : 0} height={215} done={done} later>
      {(t) => {
        const a = done ? Math.min(2 * TAU, t * 2.8) : 0;
        const [x, y] = at(a);
        return (
          <>
            <Field x1={66} x2={390} y1={30} y2={200} out />
            <Arrow from={[28, 150]} to={[28, 60]} color={INK} /><Note x={28} y={48} color={INK}>E</Note><Note x={28} y={186}>• B</Note>
            {done && <Line d={through(trace(at, 0, a || 0.001, 120))} color={HOT} w={2.4} />}
            <Dot x={x} y={y} r={7} color={HOT} />{!done && <Note x={86} y={194} at="start" color={HOT}>q, m, at rest</Note>}
            {done && a > 6 && <><Line d={`M${at(Math.PI)[0]} 176V126`} color={GOOD} dash w={1.5} /><Note x={at(Math.PI)[0]} y={112} color={GOOD}>2mE / qB²</Note><Note x={at(3 * Math.PI)[0]} y={112} color={GOOD}>here v = 2E/B</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function MagnetInPipe({ done }) {
  return (
    <Scene label="A strong magnet over a vertical copper pipe" seconds={done ? 5 : 0} height={240} done={done} later>
      {(t) => {
        const y = !done ? 24 : t < 0.5 ? 24 + 110 * t * t : 51 + 34 * (t - 0.5);
        return (
          <>
            <path d="M172 56V230M228 56V230" stroke={HOT} strokeWidth="7" strokeLinecap="butt" />
            {done && y > 60 && [-34, 34].map((d) => y + d > 62 && y + d < 222 && <g key={d}><ellipse cx="200" cy={y + d} rx="28" ry="7" stroke={GOOD} strokeWidth="2" /><path d="M0 0L-7 3.6V-3.6Z" fill={GOOD} transform={`translate(204 ${y + d + 7}) rotate(${d > 0 ? 0 : 180})`} /></g>)}
            <g transform={`translate(200 ${y})`}><rect x="-13" y="-20" width="26" height="20" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" /><rect x="-13" width="26" height="20" fill={INK} stroke={INK} strokeWidth="2" /><Note x={0} y={-5} color={INK} size={13}>S</Note><Note x={0} y={15} color="var(--bg-primary)" size={13}>N</Note></g>
            <Note x={246} y={150} at="start">copper pipe</Note>
            {done && y > 80 && <><Arrow from={[142, y + 14]} to={[142, y - 16]} color={GOOD} /><Note x={132} y={y - 5} at="end" color={GOOD}>push of</Note><Note x={132} y={y + 13} at="end" color={GOOD}>the currents</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* A rod that is pulled along two rails. `left` and `right` are what joins the rails at the two ends. */
const Rails = ({ x, left, right, children, name = "v", arrow = 56 }) => (
  <>
    <Field x1={88} x2={330} y1={62} y2={146} step={42} />
    <Line d={`M50 176H${right ? 360 : 384}M50 34H${right ? 360 : 384}M50 34V176${right ? "M360 34V176" : ""}`} />
    {left}{right}
    <Line d={`M${x} 20V190`} color={HOT} w={6} />
    {arrow > 0 && <><Arrow from={[x + 4, 105]} to={[x + 4 + arrow, 105]} /><Note x={x + 8 + arrow / 2} y={95} color={HOT}>{name}</Note></>}
    {children}
  </>
);
export function RodOnRails({ done }) {
  return (
    <Scene label="A rod is pulled along two rails that are joined by a resistor, in a field into the page" seconds={4} height={205} done={done}>
      {(t) => {
        const x = 100 + 50 * t;
        return (
          <Rails x={x} left={<Resistor x={50} y={105} down note={[-14, 5]} at="end">R</Resistor>}>
            <Note x={370} y={110}>l</Note><Line d="M370 40V92M370 120V170" w={1.4} />
            {done && <><Flow on={[[x, 176], [x, 34], [50, 34], [50, 176], [x, 176]]} t={t} rate={1.5} /><Arrow from={[x - 4, 134]} to={[x - 44, 134]} color={GOOD} /><Note x={x - 24} y={154} color={GOOD}>BIl</Note></>}
          </Rails>
        );
      }}
    </Scene>
  );
}
export function TwoResistors({ done, picture }) {
  return (
    <Scene label={picture?.alt} seconds={4} height={205} done={done}>
      {(t) => {
        const x = 132 + 36 * t;
        return (
          <Rails x={x} name="4 m/s" left={<Resistor x={50} y={105} down note={[-14, 5]} at="end">2 Ω</Resistor>} right={<Resistor x={360} y={105} down note={[14, 5]} at="start">3 Ω</Resistor>}>
            <Line d="M76 40V170" w={1.4} /><Note x={82} y={128} at="start" size={13}>0.5 m</Note>
            {done && (
              <>
                <Flow on={[[x, 176], [x, 34], [50, 34], [50, 176], [x, 176]]} t={t} rate={1.5} /><Flow on={[[x, 176], [x, 34], [360, 34], [360, 176], [x, 176]]} t={t} rate={1} />
                <Note x={(50 + x) / 2} y={24} color={GOOD}>0.6 A</Note><Note x={(360 + x) / 2} y={24} color={GOOD}>0.4 A</Note><Note x={x} y={204} color={GOOD}>0.3 N</Note>
              </>
            )}
          </Rails>
        );
      }}
    </Scene>
  );
}
export function RodAndCapacitor({ done }) {
  return (
    <Scene label="A force of 1 N pulls a rod along two rails that are joined by a capacitor" seconds={3.4} height={205} done={done}>
      {(t) => {
        const x = 95 + 19 * Math.min(3.2, t) ** 2;
        return (
          <Rails x={x} name="1 N" left={<Capacitor x={50} y={105} down note={[-16, 28]} at="end">C</Capacitor>}>
            {done && <><Flow on={[[x, 176], [x, 34], [50, 34], [50, 98]]} t={t} rate={1.5} /><Flow on={[[50, 112], [50, 176], [x, 176]]} t={t} rate={1.5} /><Note x={x + 34} y={134} color={GOOD}>5 m/s²</Note></>}
          </Rails>
        );
      }}
    </Scene>
  );
}
const glide = follow([0, 0, 4, 0], ([x1, x2, v1, v2], dt) => {
  const pull = 1.55 * (v1 - v2); // The current slows the fast rod and speeds up the slow one
  return [x1 + v1 * dt, x2 + v2 * dt, v1 - pull * dt, v2 + pull * dt];
}, 4);
export function TwoRods({ done }) {
  return (
    <Scene label="Two rods lie across two long rails. The right one is pushed away at 4 m/s." seconds={3.6} height={205} done={done}>
      {(t) => {
        const [x1, x2, v1, v2] = glide(t);
        const [a, b] = [96 + 19 * x2, 150 + 19 * x1];
        return (
          <>
            <Field x1={30} x2={380} y1={62} y2={146} step={42} />
            <Line d="M16 34H388M16 176H388" />
            {done && t < 2.6 && <Flow on={[[b, 176], [b, 34], [a, 34], [a, 176], [b, 176]]} t={t} rate={1.5} />}
            <Line d={`M${a} 20V190M${b} 20V190`} color={HOT} w={6} />
            <Arrow from={[b + 4, 105]} to={[b + 4 + 14 * v1, 105]} /><Arrow from={[a + 4, 105]} to={[a + 4 + 14 * v2, 105]} />
            {t < 0.3 && <Note x={b + 66} y={110} at="start" color={HOT}>4 m/s</Note>}
            {done && t > 2.6 && <><Arrow from={[a, 14]} to={[b, 14]} color={GOOD} both w={1.8} /><Note x={b + 14} y={18} at="start" color={GOOD}>0.8 m more</Note><Note x={(a + b) / 2} y={204} color={GOOD}>both 2 m/s</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function TurningRod({ done }) {
  return (
    <Scene label="A rod turns about a point at a third of its length, in a field along the axis" seconds={6} height={225} done={done}>
      {(t) => (
        <>
          <Field x1={70} x2={330} y1={24} y2={210} step={40} />
          <Ring x={200} y={112} r={92} dash w={1.4} /><Ring x={200} y={112} r={46} dash w={1.4} />
          <g transform={`translate(200 112) rotate(${60 * t})`}><path d="M-46 0H92" stroke={HOT} strokeWidth="6" /><Dot x={0} y={0} r={5} /></g>
          <g>{[[-26, "L/3"], [50, "2L/3"]].map(([d, words]) => <Note key={words} x={200 + d * Math.cos(rad(60 * t)) - 15 * Math.sin(rad(60 * t))} y={117 + d * Math.sin(rad(60 * t)) + 15 * Math.cos(rad(60 * t))} size={13} color={INK}>{words}</Note>)}</g>
          <Note x={334} y={36} at="start" color={HOT}>ω</Note>
          {done && <Note x={392} y={216} at="end" color={GOOD}>½Bω(4/9 − 1/9)L²</Note>}
        </>
      )}
    </Scene>
  );
}

export function FallingLoop({ done }) {
  return (
    <Scene label="A square loop falls into a region with a field at right angles to it" seconds={done ? 3.9 : 3.2} height={240} done={done}>
      {(t) => {
        // It falls freely, then steadily while it enters, and freely again once it is inside
        const y = 8 + 13 * Math.min(t, 1.62) ** 2 + 42 * Math.max(0, t - 1.62) + 13 * Math.max(0, t - 3.28) ** 2;
        const cuts = y + 74 > 112 && y < 112;
        return (
          <>
            <rect x="60" y="112" width="280" height="122" fill="var(--bg-tertiary)" /><Field x1={82} x2={330} y1={130} y2={228} /><Line d="M60 112H340" dash w={1.5} />
            <rect x="163" y={y} width="74" height="74" stroke={HOT} strokeWidth="4" fill="none" />
            {done && cuts && <Flow on={[[163, y + 74], [237, y + 74], [237, y], [163, y], [163, y + 74]]} t={t} rate={2} r={3} color={INK} />}
            <Note x={200} y={y + 42}>a</Note>
            {done && cuts && <><Arrow from={[262, y + 74]} to={[262, y + 40]} color={GOOD} /><Note x={272} y={y + 62} at="start" color={GOOD}>magnetic force</Note></>}
            {done && cuts && <><Arrow from={[138, y + 20]} to={[138, y + 54]} color={LINE} /><Note x={130} y={y + 42} at="end">mg</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function Dipole({ done }) {
  return (
    <Scene label="A dipole in a uniform field is turned from its stable position through 60 degrees" seconds={3.4} height={205} done={done}>
      {(t) => {
        const angle = -60 * soft(part(t, 0.5, 2.4));
        const [c, s] = [Math.cos(rad(angle)), Math.sin(rad(angle))];
        return (
          <>
            {[24, 62, 142, 180].map((y) => <Arrow key={y} from={[24, y]} to={[376, y]} color={SOFT} w={1.6} />)}<Note x={376} y={16} at="end">E</Note>
            <Line d="M200 102H300" dash w={1.5} />
            <g transform={`translate(200 102) rotate(${angle})`}><path d="M-62 0H62" stroke={INK} strokeWidth="4" /><circle cx="-62" r="13" fill="var(--bg-hover)" stroke={INK} strokeWidth="2" /><circle cx="62" r="13" fill={HOT} /></g>
            <Note x={200 - 62 * c} y={107 - 62 * s} color={INK}>−</Note><Note x={200 + 62 * c} y={107 + 62 * s} color="var(--brand-ink)">+</Note>
            {angle < -14 && <><path d={`M240 102A40 40 0 0 0 ${200 + 40 * c} ${102 + 40 * s}`} stroke={LINE} strokeWidth="1.6" /><Note x={252} y={90} at="start">{Math.round(-angle)}°</Note></>}
            {done && angle === -60 && <><Arrow from={[200 + 62 * c + 14, 102 + 62 * s]} to={[200 + 62 * c + 62, 102 + 62 * s]} color={GOOD} /><Arrow from={[200 - 62 * c - 14, 102 - 62 * s]} to={[200 - 62 * c - 62, 102 - 62 * s]} color={GOOD} /><Note x={306} y={128} at="start" color={GOOD}>τ = √3 W</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function Beam({ done }) {
  return (
    <Scene label="A proton flies between two charged plates and is pushed aside" seconds={3.4} height={190} done={done}>
      {(t) => {
        // The way aside is drawn twice as large as in the question
        const x = 20 + 125 * Math.min(t, 2.9);
        const [enter, leave] = [90, 280];
        const inside = clamp((x - enter) / (leave - enter));
        const at = (px) => 72 + 38 * clamp((px - enter) / (leave - enter)) ** 2 + 76 * Math.max(0, (px - leave) / (leave - enter));
        return (
          <>
            <path d="M90 24H280M90 154H280" stroke={INK} strokeWidth="5" strokeLinecap="butt" />
            {range(5).map((i) => <g key={i}><Arrow from={[108 + i * 38, 32]} to={[108 + i * 38, 146]} color={SOFT} w={1.6} /><Note x={108 + i * 38} y={17} size={13}>+</Note><Note x={108 + i * 38} y={173} size={13}>−</Note></g>)}
            <Line d="M20 72H384" dash w={1.4} />
            <Line d={through(trace((px) => [px, at(px)], 20, Math.max(20.1, x), 60))} color={HOT} w={2.4} /><Dot x={x} y={at(x)} r={6.5} color={HOT} />
            <Note x={20} y={56} at="start" color={HOT}>proton</Note><Arrow from={[90, 184]} to={[280, 184]} color={LINE} both w={1.4} /><Note x={292} y={188} at="start" size={13}>10 cm</Note>
            {done && inside === 1 && <><Line d="M280 72V110" color={GOOD} w={3} /><Note x={290} y={66} at="start" color={GOOD}>1 cm</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
