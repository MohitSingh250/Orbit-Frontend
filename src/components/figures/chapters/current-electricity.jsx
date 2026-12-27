import { Arrow, Axes, Battery, Dot, Flow, Line, Note, Resistor, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, along, lengthOf, mix, part, range, soft, through, trace } from "../math";
import { Joints, Round } from "./kit-physics-b";

export function LampAtOnce({ done }) {
  // From the minus pole round to the plus pole, the way the electrons drift
  const loop = [[50, 116], [50, 186], [340, 186], [340, 46], [50, 46], [50, 108]];
  const length = lengthOf(loop);
  const front = (s) => range(41).map((i) => along(loop, (s * length * i) / 40));
  return (
    <Scene label="A battery, an open switch and a lamp. The wires are full of electrons." seconds={done ? 5 : 0} height={216} done={done} later>
      {(t) => {
        const closed = done && t > 0.8;
        const field = done ? part(t, 0.8, 1.5) : 0; // Drawn far slower than it is
        const lit = part(t, 1.3, 1.7);
        return (
          <>
            <Line d="M50 116V186H340V46H50V108" />
            {field > 0 && <><Line d={through(front(field / 2))} color={GOOD} w={7} opacity="0.3" /><Line d={through(range(41).map((i) => along(loop, length * (1 - (field / 2) * (i / 40)))))} color={GOOD} w={7} opacity="0.3" /></>}
            <Flow on={loop} t={done ? Math.max(0, t - 1.4) : 0} rate={0.35} gap={22} r={3.2} color={INK} />
            <path d="M140 46H176" stroke="var(--stage)" strokeWidth="8" strokeLinecap="butt" /><Joints at={[[140, 46], [176, 46]]} /><Line d={closed ? "M140 46H176" : "M140 46L170 26"} color={HOT} w={2.8} /><Note x={158} y={closed ? 34 : 18}>switch</Note>
            <Battery x={50} y={112} down note={[24, 5]}>battery</Battery>
            {done && lit > 0 && range(8).map((i) => { const a = (i * Math.PI) / 4 + 0.39; return <Line key={i} d={`M${340 + 21 * Math.cos(a)} ${116 + 21 * Math.sin(a)}l${11 * lit * Math.cos(a)} ${11 * lit * Math.sin(a)}`} color={HOT} w={2.2} />; })}
            <Round x={340} y={116} color={lit > 0 && done ? HOT : LINE} /><Note x={310} y={121} at="end">lamp</Note>
            {done ? field === 1 && <><Note x={195} y={147} color={GOOD}>The field is everywhere at once,</Note><Note x={195} y={166} color={GOOD}>so all electrons start together</Note></> : <Note x={195} y={150}>electrons: less than 1 mm in a second</Note>}
          </>
        );
      }}
    </Scene>
  );
}

const Rod = ({ x, y, long, r, color = HOT }) => (
  <g>
    <path d={`M${x} ${y - r}H${x + long}A${r * 0.4} ${r} 0 0 1 ${x + long} ${y + r}H${x}A${r * 0.4} ${r} 0 0 1 ${x} ${y - r}Z`} fill="var(--bg-tertiary)" stroke={color} strokeWidth="2" />
    <ellipse cx={x + long} cy={y} rx={r * 0.4} ry={r} fill="var(--bg-hover)" stroke={color} strokeWidth="2" />
  </g>
);
export function PulledWire({ done }) {
  return (
    <Scene label="A wire of length L is stretched to the length 2L" seconds={done ? 4 : 0} height={214} done={done} later>
      {(t) => {
        const pull = 1 + soft(part(t, 0.4, 3)); // The volume stays the same, so the radius goes with 1/√length
        const r = 24 / Math.sqrt(pull);
        return (
          <>
            <Rod x={50} y={48} long={140} r={24} color={LINE} /><Arrow from={[50, 88]} to={[190, 88]} color={LINE} both w={1.5} /><Note x={120} y={106}>L</Note><Note x={216} y={53} at="start">resistance R</Note>
            {done
              ? <><Rod x={50} y={148} long={140 * pull} r={r} />{pull < 2 && <Arrow from={[56 + 140 * pull + r * 0.4, 148]} to={[92 + 140 * pull, 148]} />}</>
              : <Line d="M50 148H330M50 128V168M330 128V168" color={HOT} dash w={2} />}
            {done && pull === 2 ? <><Note x={190} y={186} color={GOOD}>twice as long, half the cross-section</Note><Note x={190} y={206} color={GOOD} size={15}>4R</Note></> : <><Arrow from={[50, 182]} to={[50 + 140 * (done ? pull : 2), 182]} color={LINE} both w={1.5} /><Note x={50 + 70 * (done ? pull : 2)} y={202}>{done ? "" : "2L"}</Note></>}
            {!done && <Note x={190} y={140} color={HOT}>How thick is it now?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function InsideACell({ done }) {
  return (
    <Scene label="A cell of 1.5 V with an inner resistance feeds a 2 ohm resistor. A voltmeter shows 1.2 V." seconds={done ? 4 : 0} height={216} done={done} later>
      {(t) => (
        <>
          <rect x="26" y="58" width="114" height="112" rx="8" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" fill="none" /><Note x={134} y={75} at="end" size={13}>cell</Note>
          <Line d="M56 36H350V196H56ZM236 36V196" />
          {done && <Flow on={[[56, 88], [56, 36], [350, 36], [350, 196], [56, 196], [56, 96]]} t={t} rate={1.6} />}
          <Battery x={56} y={92} down note={[24, 5]}>1.5 V</Battery><Resistor x={56} y={140} down note={[16, 5]} at="start" color={done ? GOOD : HOT}>{done ? "r = 0.5 Ω" : "r = ?"}</Resistor>
          <Round x={236} y={116} letter="V" /><Note x={214} y={121} at="end" color={INK}>1.2 V</Note>
          <Resistor x={350} y={116} down note={[-16, 5]} at="end">2 Ω</Resistor><Joints at={[[236, 36], [236, 196]]} />
          {done && <><Note x={293} y={26} color={GOOD}>1.2 V / 2 Ω = 0.6 A</Note><Note x={146} y={144} at="start" color={GOOD}>0.3 V</Note><Note x={146} y={161} at="start" color={GOOD}>lost here</Note></>}
        </>
      )}
    </Scene>
  );
}

const Bulb = ({ x, y, power, on, children }) => (
  <g>
    {on > 0 && <><circle cx={x} cy={y} r={18 + power * 1.3} fill={HOT} opacity={0.24 * on} />{range(8).map((i) => { const a = (i * Math.PI) / 4; return <Line key={i} d={`M${x + 24 * Math.cos(a)} ${y + 24 * Math.sin(a)}l${power * 1.2 * on * Math.cos(a)} ${power * 1.2 * on * Math.sin(a)}`} color={HOT} w={2.4} />; })}</>}
    <Round x={x} y={y} r={19} color={on > 0 ? HOT : LINE} />
    <Note x={x} y={y + 74}>{children}</Note>
  </g>
);
export function TwoBulbs({ done }) {
  return (
    <Scene label="A bulb of 40 W and a bulb of 100 W in series at 220 V" seconds={done ? 4 : 0} height={222} done={done} later>
      {(t) => {
        const on = done ? part(t, 0.3, 1.2) : 0;
        return (
          <>
            <Line d="M40 74H360V192H40Z" />{done && <Flow on={[[40, 192], [40, 74], [360, 74], [360, 192], [40, 192]]} t={t} rate={1.2} />}
            <Bulb x={125} y={74} power={20.4} on={on}>40 W, 220 V</Bulb><Bulb x={275} y={74} power={8.2} on={on}>100 W, 220 V</Bulb>
            <Round x={200} y={192} letter="~" /><Note x={224} y={184} at="start">220 V</Note>
            {done ? on === 1 && <><Note x={125} y={20} color={GOOD}>1210 Ω takes 20 W</Note><Note x={275} y={20}>484 Ω takes 8 W</Note><Note x={206} y={104} color={GOOD} size={13}>same current</Note></> : <Note x={200} y={30} color={HOT}>Which one is brighter?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoCells({ done }) {
  return (
    <Scene label="A cell of 10 V with 1 ohm and a cell of 8 V with 2 ohm side by side feed a 4 ohm resistor" seconds={done ? 4 : 0} height={222} done={done} later>
      {(t) => (
        <>
          <Line d="M50 40H340V196H50ZM184 40V196" />
          {done && <><Flow on={[[50, 154], [50, 40], [340, 40], [340, 196], [50, 196], [50, 162]]} t={t} rate={1.8} /></>}
          <Battery x={50} y={158} down note={[24, 5]}>10 V</Battery><Resistor x={50} y={86} down note={[16, 5]} at="start">1 Ω</Resistor>
          <Battery x={184} y={158} down note={[24, 5]}>8 V</Battery><Resistor x={184} y={86} down note={[16, 5]} at="start">2 Ω</Resistor>
          <Resistor x={340} y={118} down note={[-16, 5]} at="end" color={done ? GOOD : HOT}>4 Ω</Resistor><Joints at={[[184, 40], [184, 196]]} />
          {done ? <><Note x={117} y={28} color={GOOD}>2 A</Note><Note x={262} y={28} color={GOOD}>2 A, so 8 V here</Note><Note x={196} y={128} at="start" size={13}>no current</Note></> : <Note x={262} y={28} color={HOT}>I = ?</Note>}
        </>
      )}
    </Scene>
  );
}

export function MetreBridge({ done }) {
  const at = (cm) => 50 + cm * 3;
  return (
    <Scene label="A metre bridge with 4 ohm on the left, an unknown resistor on the right, and the balance point at 40 cm" seconds={done ? 5 : 0} height={238} done={done} later>
      {(t) => {
        const place = done ? mix(40, 50, soft(part(t, 1.8, 3.8))) : 40;
        const joined = done && t > 1;
        return (
          <>
            <Line d="M50 158V72H350V158M50 158H26V206H374V158H350" /><Battery x={200} y={206} /><path d="M50 158H350" stroke={INK} strokeWidth="3.4" />
            {range(11).map((i) => <Line key={i} d={`M${at(i * 10)} 162v${i % 5 ? 5 : 9}`} w={1.4} />)}<Note x={50} y={188} size={13}>0</Note><Note x={350} y={188} size={13}>100</Note>
            <Resistor x={125} y={72}>4 Ω</Resistor><g opacity={joined ? 1 : 0.4}><Line d="M225 72V32H325V72" dash={!joined} /><Resistor x={275} y={32} note={[57, 5]} at="start">12 Ω</Resistor></g><Resistor x={275} y={72} note={[0, 25]} color={HOT}>{done ? "X = 6 Ω" : "X = ?"}</Resistor>
            <Joints at={[[200, 72], [50, 158], [350, 158]]} />
            <Line d={`M200 72V112L${at(place)} 152`} /><Round x={200} y={112} r={13} letter="G" /><Arrow from={[mix(200, at(place), 0.6), mix(112, 156, 0.6)]} to={[at(place), 156]} />
            {place !== 40 && <Line d={`M${at(40)} 150v16`} color={HOT} dash w={2} />}<Note x={at(40)} y={188} color={HOT}>40</Note>
            {done ? t > 3.8 && <><Note x={at(50)} y={188} color={GOOD}>50</Note><Note x={200} y={234} color={GOOD}>6 Ω and 12 Ω side by side are 4 Ω: 10 cm on</Note></> : <Note x={200} y={234} color={HOT}>How far does it move with the 12 Ω?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function Ladder({ done }) {
  const names = [["1 Ω", "2 Ω"], ["½ Ω", "1 Ω"], ["¼ Ω", "½ Ω"]];
  return (
    <Scene label="An endless ladder of resistors. In each section both resistors are half as large as before." seconds={done ? 4.5 : 0} height={204} done={done} later>
      {(t) => {
        const box = part(t, 0.4, 1);
        const [gone, swap] = done ? [part(t, 1.8, 2.3), part(t, 2.3, 2.8)] : [0, 0];
        return (
          <>
            <Line d="M26 50H130M26 158H130" /><Dot x={26} y={50} r={4.5} color={HOT} /><Dot x={26} y={158} r={4.5} color={HOT} /><Note x={26} y={109} color={HOT}>{done ? "x" : "x = ?"}</Note>
            {names.map(([first, second], i) => (!i || gone < 1) && (
              <g key={first} opacity={i ? 1 - gone : 1}>
                {i > 0 && <Line d={`M${20 + i * 108} 50H${130 + i * 108}M${20 + i * 108} 158H${130 + i * 108}`} />}
                <Line d={`M${128 + i * 108} 50V158`} /><Resistor x={80 + i * 108} y={50}>{first}</Resistor><Resistor x={128 + i * 108} y={104} down note={[-14, 5]} at="end">{second}</Resistor><Joints at={[[128 + i * 108, 50], [128 + i * 108, 158]]} />
              </g>
            ))}
            {gone < 1 && <g opacity={1 - gone}><Line d="M348 50H370M348 158H370" dash /><Note x={372} y={109}>…</Note></g>}
            {done && <g opacity={box}><rect x="146" y="24" width="244" height="144" rx="8" stroke={GOOD} strokeWidth="1.8" strokeDasharray="4 5" fill="none" /><Note x={268} y={16} color={GOOD}>the same ladder, all halved</Note></g>}
            {swap > 0 && <g opacity={swap}><Line d="M128 50H268V158H128" /><Resistor x={268} y={104} down note={[18, 5]} at="start" color={GOOD}>x/2</Resistor></g>}
            {swap === 1 && <Note x={200} y={194} color={GOOD}>x = 1 + (2 beside x/2) gives x = 1.56 Ω</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function LeakyCapacitor({ done }) {
  const at = (s, share) => [178 + s * 2, 168 - share * 118];
  return (
    <Scene label="A charged capacitor with glass between its plates, and its charge against time" seconds={done ? 5 : 0} height={210} done={done} later>
      {(t) => {
        const s = done ? 100 * part(t, 0.3, 4.5) : 0;
        const left = 0.5 ** (s / 36.8);
        return (
          <>
            <rect x="44" y="40" width="60" height="128" fill="var(--bg-hover)" /><path d="M41 40V168M107 40V168" stroke={INK} strokeWidth="5" strokeLinecap="butt" /><Note x={74} y={186} size={13}>glass</Note><Note x={74} y={28} size={13}>K = 6</Note>
            {range(8).map((i) => { const on = i < Math.round(8 * left); return <g key={i} opacity={on ? 1 : 0.15}><Note x={26} y={53 + i * 15.5} color={HOT} size={15}>+</Note><Note x={122} y={53 + i * 15.5} color={INK} size={15}>−</Note></g>; })}
            {done && <g opacity={left}>{[62, 104, 146].map((y) => <Flow key={y} on={[[48, y], [102, y]]} t={t} rate={1} gap={18} />)}</g>}
            <Axes x={178} y={168} right={210} up={140} low xName="time" yName="charge" yTicks={[[50, "q₀"], [109, "½"]]} xTicks={done ? [[at(36.8, 0)[0], "36.8 s"]] : []} />
            <Line d={`M178 109H${at(done ? 36.8 : 92, 0)[0]}${done ? "V168" : ""}`} dash w={1.4} color={done ? GOOD : LINE} />
            {done && <><Line d={through(trace((x) => at(x, 0.5 ** (x / 36.8)), 0, s || 0.1, 60))} color={HOT} w={2.6} />{s >= 36.8 && <Dot x={at(36.8, 0)[0]} y={109} r={5} color={GOOD} />}<Dot x={at(s, 0)[0]} y={at(0, left)[1]} r={5} /></>}
            {done ? s === 100 && <Note x={388} y={98} at="end" color={GOOD}>RC = Kε₀ρ = 53.1 s</Note> : <><Dot x={178} y={50} r={5} /><Note x={286} y={98} color={HOT}>When is half gone?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
