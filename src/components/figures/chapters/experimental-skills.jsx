import { Arrow, Axes, Battery, Dot, Flow, Line, Note, Resistor, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, rad, range, soft, through, trace } from "../math";
import { Joints } from "./kit-physics-b";

export function WeighRuler({ done }) {
  const at = (cm) => 40 + cm * 3.2;
  const y = 92;
  return (
    <Scene label="A metre scale balances on an edge at 40 cm while 50 g hang at 10 cm" seconds={done ? 4.5 : 0} height={206} done={done} later>
      {(t) => {
        const swing = done ? 3 * Math.exp(-t) * Math.sin(4 * t) : 0; // It comes to rest
        const [c, s] = [Math.cos(rad(swing)), Math.sin(rad(swing))];
        const on = (cm) => [at(40) + (cm - 40) * 3.2 * c, y + (cm - 40) * 3.2 * s];
        const arms = done && t > 2.4;
        return (
          <>
            <g transform={`rotate(${swing} ${at(40)} ${y})`}><rect x={at(0)} y={y - 16} width="320" height="16" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="1.8" /><Line d={range(21).map((i) => `M${at(i * 5)} ${y - 16}v${i % 2 ? 4 : 7}`).join("")} w={1.3} /></g>
            <path d={`M${at(40)} ${y + 1}L${at(40) - 14} ${y + 30}H${at(40) + 14}Z`} fill="var(--bg-hover)" stroke={INK} strokeWidth="2" />
            <Line d={`M${on(10)[0]} ${on(10)[1]}v24`} /><rect x={on(10)[0] - 18} y={on(10)[1] + 24} width="36" height="24" rx="4" fill="var(--bg-tertiary)" stroke={HOT} strokeWidth="2" /><Note x={on(10)[0]} y={on(10)[1] + 41} color={INK} size={13}>50 g</Note>
            {[0, 10, 40, 100].map((cm) => <Note key={cm} x={at(cm)} y={y - 24} size={13}>{cm}</Note>)}
            {done && <><Arrow from={on(50)} to={[on(50)[0], on(50)[1] + 56]} color={GOOD} w={3} /><Note x={at(50) + 10} y={y + 46} at="start" color={GOOD}>M acts at 50</Note></>}
            {arms ? <><Arrow from={[at(10), 40]} to={[at(40), 40]} color={HOT} both w={1.8} /><Note x={at(25)} y={30} color={HOT}>30 cm</Note><Arrow from={[at(40), 40]} to={[at(50), 40]} color={GOOD} both w={1.8} /><Note x={at(45)} y={30} color={GOOD}>10 cm</Note><Note x={200} y={192} color={GOOD} size={15}>50 × 30 = M × 10, so M = 150 g</Note></> : !done && <Note x={256} y={140} color={HOT}>Mass of the scale = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TwoPins({ done }) {
  const plan = { x: 104, eye: 178 }; // Seen from above. The image is at y = 40.
  return (
    <Scene label="A pin, the image of another pin, and an eye that moves from side to side" seconds={done ? 8 : 0} height={214} done={done} later>
      {(t) => {
        const pin = mix(104, 40, soft(part(t, 3.4, 4.6)));
        const move = done ? 46 * Math.sin((TAU * t) / 3.2) : 0;
        const seen = (y) => 304 - (move * 62) / (plan.eye - y); // Where it appears to the eye
        const same = pin === 40;
        const [near, far] = [seen(pin), seen(40)];
        return (
          <>
            <Note x={104} y={16} size={13}>from above</Note><Note x={304} y={16} size={13}>what you see</Note><Line d="M202 12V200" color={SOFT} w={1.4} />
            {done && <Line d={`M${plan.x + move} ${plan.eye}L${plan.x} 40M${plan.x + move} ${plan.eye}L${plan.x} ${pin}`} dash w={1.4} />}
            <Ring x={plan.x} y={40} r={7} color={INK} /><Dot x={plan.x} y={pin} r={5.5} color={HOT} /><Note x={plan.x - 16} y={45} at="end" color={INK} size={13}>image</Note><Note x={plan.x + 16} y={pin + 5} at="start" color={HOT} size={13}>pin</Note>
            <path d={`M${plan.x + move - 13} ${plan.eye}q13 -12 26 0q-13 12 -26 0Z`} fill="var(--stage)" stroke={INK} strokeWidth="2" /><Dot x={plan.x + move} y={plan.eye - 1} r={3.5} />{!done && <Arrow from={[74, 200]} to={[134, 200]} color={LINE} both />}
            <rect x="222" y="26" width="164" height="124" rx="8" stroke={LINE} strokeWidth="1.6" fill="var(--bg-hover)" /><path d={`M${far - 4} 28V90H${far + 4}V28Z`} fill={INK} /><path d={`M${near - 4} 148V88L${near} 80L${near + 4} 88V148Z`} fill={HOT} />
            <Note x={304} y={174} color={done ? (same ? GOOD : undefined) : HOT}>{done ? (same ? "no shift: the same place" : "they shift against each other") : "Now move your head."}</Note>
            {done ? <Note x={304} y={194} size={13}>{same ? "" : "so one is nearer"}</Note> : <Note x={304} y={194} color={HOT}>What tells you the distance?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function GlassSlab({ done }) {
  const at = (cm) => 196 - (cm - 2.1) * 14.5; // Heights as on the scale of the microscope
  const stops = [[2.1, "mark on the paper"], [4.1, "mark through the glass"], [8.1, "dust on the top"]];
  return (
    <Scene label="A travelling microscope is focused on a mark, on the mark through a glass slab, and on dust on the slab" seconds={6} height={222} done={done}>
      {(t) => {
        const n = Math.min(2, Math.floor(t / 1.8));
        const read = mix(n ? stops[n - 1][0] : 2.1, stops[n][0], soft(part(t - n * 1.8, 0, 0.9)));
        const glass = t > 1.8;
        const tube = at(read) - 62; // Its lower end is always the same distance above the place in focus
        return (
          <>
            {glass && <rect x="44" y={at(8.1)} width="124" height={at(2.1) - at(8.1)} fill="var(--bg-hover)" stroke={LINE} strokeWidth="1.8" />}<Line d="M24 198H190" color={INK} w={2.4} /><Dot x={106} y={196} r={4} color={HOT} />{n === 2 && <Dot x={106} y={at(8.1) - 3} r={3.5} />}
            <path d={`M94 ${tube}V${Math.max(8, tube - 34)}H118V${tube}Z`} fill="var(--bg-tertiary)" stroke={INK} strokeWidth="2" /><Line d={`M97 ${tube}L106 ${at(read)}L115 ${tube}`} color={HOT} dash w={1.4} />
            <Line d={`M214 ${at(9.4)}V204`} w={2} />{range(8).map((i) => <Line key={i} d={`M214 ${at(2 + i)}h${i % 2 ? 6 : 10}`} w={1.4} />)}<path d={`M212 ${at(read)}l-11 -6v12Z`} fill={HOT} />
            {stops.map(([cm, name], i) => (i < n || (i === n && read === cm)) && <g key={cm}><Note x={230} y={at(cm) + 5} at="start" color={INK}>{cm.toFixed(2)}</Note>{!done && <Note x={270} y={at(cm) + 5} at="start" size={13}>{name.split(" ").slice(0, 1) + (i === 1 ? " in the glass" : i ? " on top" : " alone")}</Note>}</g>)}
            {done && t > 5 && <><Arrow from={[278, at(2.1)]} to={[278, at(8.1)]} color={INK} both w={1.8} /><Note x={286} y={at(3.1) + 5} at="start" color={INK} size={13}>real 6.00</Note><Arrow from={[348, at(4.1)]} to={[348, at(8.1)]} color={GOOD} both w={1.8} /><Note x={340} y={at(6.6) + 5} at="end" color={GOOD} size={13}>seen</Note><Note x={340} y={at(5.6) + 5} at="end" color={GOOD} size={13}>4.00</Note><Note x={300} y={36} color={GOOD} size={15}>n = 6.00 / 4.00 = 1.5</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HalfSwing({ done }) {
  return (
    <Scene label="A galvanometer with 1000 ohm in series. A shunt of 50 ohm halves its deflection." seconds={4} height={212} done={done}>
      {(t) => {
        const closed = t > 1.4;
        const turn = mix(50, 0, soft(part(t, 1.4, 2.4))); // From full deflection to the middle of the scale
        const [gx, gy] = [312, 86];
        return (
          <>
            <Line d="M36 40H232V170H36ZM132 40V170" /><Battery x={36} y={104} down note={[24, 5]}> </Battery><Resistor x={84} y={40} note={[0, -14]}>1000 Ω</Resistor>
            <Resistor x={132} y={132} down note={[-14, 5]} at="end" color={closed ? HOT : LINE}>50 Ω</Resistor><path d="M132 66V96" stroke="var(--stage)" strokeWidth="6" strokeLinecap="butt" /><Line d={closed ? "M132 66V96" : "M132 96L116 70"} color={HOT} w={2.8} /><Joints at={[[132, 66], [132, 96], [132, 40], [132, 170]]} />
            <Flow on={[[36, 170], [36, 40], [132, 40], [232, 40], [232, 170], [132, 170], [36, 170]]} t={t} rate={0.8} r={closed ? 2.2 : 2.8} />{closed && <Flow on={[[132, 40], [132, 170]]} t={t} rate={0.8} r={2.6} />}
            <Ring x={232} y={105} r={16} fill="var(--stage)" /><Note x={232} y={110} color={INK}>G</Note>
            <Line d={through(trace((a) => [gx + 68 * Math.sin(rad(a)), gy + 34 - 68 * Math.cos(rad(a))], -50, 50, 30))} color={INK} />{[-50, 0, 50].map((a, i) => <g key={a}><Line d={`M${gx + 62 * Math.sin(rad(a))} ${gy + 34 - 62 * Math.cos(rad(a))}L${gx + 72 * Math.sin(rad(a))} ${gy + 34 - 72 * Math.cos(rad(a))}`} color={INK} /><Note x={gx + 84 * Math.sin(rad(a))} y={gy + 38 - 84 * Math.cos(rad(a))} size={13}>{["0", "½", "1"][i]}</Note></g>)}
            <Line d={`M${gx} ${gy + 34}L${gx + 58 * Math.sin(rad(turn))} ${gy + 34 - 58 * Math.cos(rad(turn))}`} color={HOT} w={3} /><Dot x={gx} y={gy + 34} r={4.5} />
            {done ? <><Note x={312} y={154} color={GOOD} size={15}>G = 52.6 Ω</Note><Note x={200} y={202} color={GOOD}>a little more than 50 Ω: the battery now gives more</Note></> : <Note x={312} y={154} color={HOT}>G = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function ResonanceTube({ done }) {
  const cm = 3; // Pixels for 1 cm
  const top = 34;
  const quarter = 17.5 * cm;
  return (
    <Scene label="A tube with water in it. It sounds loud at air lengths of 16.5 cm and 51.5 cm." seconds={5} height={222} done={done}>
      {(t) => {
        const beat = Math.sin((TAU * t) / 1.25 + 0.7);
        return (
          <>
            {[[78, 16.5, 1], [210, 51.5, 3]].map(([x, long, n]) => {
              const water = top + long * cm;
              const wave = (side) => (s) => [x + side * 19 * Math.sin((Math.PI / 2) * (s / quarter)), water - s];
              const end = done ? n * quarter : long * cm;
              return (
                <g key={x}>
                  <rect x={x - 22} y={water} width="44" height={212 - water} fill={INK} fillOpacity="0.16" /><Line d={`M${x - 22} ${water}H${x + 22}`} color={INK} w={1.8} /><Line d={`M${x - 24} ${top}V212H${x + 24}V${top}`} color={INK} w={2.4} />
                  {[1, -1].map((side) => <Line key={side} d={through(trace(wave(side), 0, end, 50))} color={SOFT} w={1.6} />)}<Line d={through(trace(wave(beat), 0, end, 50))} color={HOT} w={2.6} />
                  <Arrow from={[x + 34, top]} to={[x + 34, water]} color={LINE} both w={1.5} /><Note x={x + 42} y={top + 30} at="start" clear>{long} cm</Note>
                  {done && <Line d={`M${x - 24} ${top - cm}H${x + 24}`} color={GOOD} dash w={1.8} />}
                </g>
              );
            })}
            {done ? <><Note x={300} y={24} at="start" color={GOOD}>e = 1 cm</Note><Line d="M238 31L294 21" color={GOOD} w={1.3} /><Note x={300} y={112} at="start" size={13}>16.5 + e = λ/4</Note><Note x={300} y={134} at="start" size={13}>51.5 + e = 3λ/4</Note><Note x={300} y={160} at="start" color={GOOD}>λ = 70 cm</Note></> : <><Note x={290} y={112} at="start" color={HOT}>The wave ends</Note><Note x={290} y={130} at="start" color={HOT}>a little above</Note><Note x={290} y={148} at="start" color={HOT}>the tube: e = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function ZeroError({ done }) {
  const mm = 26;
  const x = (place) => 62 + place * mm; // From the zero of the main scale
  const line = (i) => -0.4 + i * 0.9; // The vernier zero is 0.4 mm to the left
  return (
    <Scene label="A vernier with its jaws closed. Its zero is to the left of the main zero and its sixth line fits." seconds={done ? 4 : 0} height={196} done={done} later>
      {(t) => {
        const wide = done && t > 0.6;
        return (
          <>
            <Note x={20} y={20} at="start" size={13}>jaws closed</Note><Note x={388} y={20} at="end" size={13}>main scale in mm</Note>
            <Line d="M34 78H384" />{range(13).map((i) => <Line key={i} d={`M${x(i)} 78V${i % 5 ? 64 : 54}`} w={1.7} />)}{[0, 5, 10].map((i) => <Note key={i} x={x(i)} y={46}>{i}</Note>)}
            <Line d={`M${x(-0.4) - 10} 78V124H${x(line(10)) + 12}V78`} color={HOT} w={1.8} />{range(11).map((i) => <Line key={i} d={`M${x(line(i))} 78V${i % 5 ? 92 : 100}`} color={i === 6 && done ? GOOD : HOT} w={i === 6 ? 3.6 : 1.7} />)}{[0, 5, 10].map((i) => <Note key={i} x={x(line(i))} y={116} color={HOT}>{i}</Note>)}<Note x={x(line(6)) + 6} y={109} color={done ? GOOD : HOT} size={13}>6th</Note>
            {wide && <path d={`M${x(-0.4)} 79H${x(0)}V54H${x(-0.4)}Z`} fill={GOOD} fillOpacity="0.4" />}
            {done ? <>{wide && <Note x={20} y={148} at="start" color={GOOD}>zero error: −(10 − 6) × 0.01 = −0.04 cm</Note>}{t > 2 && <Note x={20} y={168} at="start">ball: 3.2 + 7 × 0.01 = 3.27 cm</Note>}{t > 3 && <Note x={20} y={188} at="start" color={GOOD} size={15}>true: 3.27 + 0.04 = 3.31 cm</Note>}</> : <><Note x={20} y={152} at="start" color={HOT}>How far to the left is the zero?</Note><Note x={20} y={174} at="start">ball: 3.2 cm and the 7th line</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function MirrorGraph({ done }) {
  const at = (u, v) => [84 + u * 4300, 172 - v * 3300]; // In 1/cm
  return (
    <Scene label="One over v against one over u for a concave mirror, with both points on the axes at 0.04" seconds={done ? 5 : 0} height={212} done={done} later>
      {(t) => {
        const u = done ? 0.02 * (1 - soft(part(t, 0.5, 3))) : 0.02;
        const v = 0.04 - u;
        const far = u < 0.0004;
        return (
          <>
            <Axes x={84} y={172} right={250} up={156} low xName="" yName="1/v" xTicks={[[at(0.04, 0)[0], "0.04"]]} yTicks={[[at(0, 0.04)[1], "0.04"]]} /><Note x={330} y={164}>1/u</Note>
            <Line d={through([at(0, 0.04), at(0.04, 0)])} color={HOT} w={2.6} />{[0.01, 0.0167, 0.025, 0.0333].map((p) => <Dot key={p} x={at(p, 0)[0]} y={at(0, 0.04 - p)[1]} r={3.6} color={LINE} />)}
            {done && <><Line d={`M${at(u, 0)[0]} 172V${at(0, v)[1]}H84`} dash w={1.4} /><Dot x={at(u, 0)[0]} y={at(0, v)[1]} r={6} color={far ? GOOD : INK} /></>}
            {done ? <><Note x={250} y={36} at="start" color={far ? GOOD : undefined}>{far ? "u → ∞, 1/u = 0" : `u = ${(1 / u).toFixed(0)} cm`}</Note><Note x={250} y={58} at="start" color={far ? GOOD : undefined}>{`v = ${(1 / v).toFixed(0)} cm${far ? " = f" : ""}`}</Note></> : <><Note x={250} y={48} at="start" color={HOT}>What is u here,</Note><Note x={250} y={66} at="start" color={HOT}>on the axis?</Note><Arrow from={[244, 46]} to={[98, 40]} w={1.8} /></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HotMetal({ done }) {
  const y = (degrees) => 176 - (degrees - 10) * 1.6;
  return (
    <Scene label="200 g of metal at 100 degrees and 150 g of water at 20 degrees reach 30 degrees together" seconds={done ? 4 : 0} height={214} done={done} later>
      {(t) => {
        const share = done ? 1 - Math.exp(-1.5 * Math.max(0, t - 0.4)) : 0;
        const settled = done && t > 3.4;
        const [metal, water] = settled ? [30, 30] : [100 - 70 * share, 20 + 10 * share];
        // The width stands for the heat per degree, so the areas are the heats: 21.4 and 150
        return (
          <>
            <Line d="M70 18V184H386" w={1.6} />{[20, 30, 100].map((d) => <g key={d}><Line d={`M66 ${y(d)}h8`} w={1.6} /><Note x={60} y={y(d) + (d === 20 ? 9 : d === 30 ? 1 : 5)} at="end" size={13}>{d} °C</Note></g>)}<Line d={`M70 ${y(30)}H380`} dash w={1.4} />
            <path d={`M96 ${y(100)}H117.4V${y(metal)}H96Z`} fill={HOT} fillOpacity="0.5" /><path d={`M170 ${y(20)}H320V${y(water)}H170Z`} fill={GOOD} fillOpacity="0.5" />
            <Line d={`M96 ${y(metal)}H117.4`} color={HOT} w={5} /><Line d={`M170 ${y(water)}H320`} color={INK} w={5} />
            <Note x={107} y={204} color={HOT}>metal</Note><Note x={245} y={204} color={INK}>water, 140 g + 10 g</Note>
            {done ? settled && <><Note x={128} y={92} at="start" color={HOT}>200 · c · 70</Note><Note x={245} y={y(30) - 12} color={GOOD}>150 · 1 · 10 = 1500 cal</Note><Note x={384} y={46} at="end" color={GOOD}>equal areas: c = 0.107</Note></> : <Note x={256} y={92} color={HOT}>What one gives, the other takes.</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SinkingBalls({ done }) {
  const balls = [[34, 5], [80, 10], [136, 15]];
  return (
    <Scene label="Three steel balls with the radii 1, 2 and 3 in castor oil" seconds={done ? 5 : 0} height={218} done={done} later>
      {(t) => {
        const share = done ? part(t, 0.3, 3) : 0;
        const at = (r2, v) => [222 + r2 * 16.5, 176 - v * 15];
        return (
          <>
            <path d="M12 26V194H170V26" fill={HOT} fillOpacity="0.12" stroke={INK} strokeWidth="2.2" /><Line d="M12 34H170" color={HOT} w={1.5} />
            {balls.map(([x, r], i) => { const deep = 13.8 * (i + 1) ** 2 * share; return <g key={r}>{done && <Line d={`M${x} 46V${46 + deep}`} color={LINE} dash w={1.4} />}<Dot x={x} y={46 + deep} r={r} />{done && share === 1 && <Note x={x + (i === 2 ? -20 : r + 5)} y={46 + deep + 5} at={i === 2 ? "end" : "start"} color={GOOD}>{(i + 1) ** 2}</Note>}</g>; })}
            <Note x={91} y={212} size={13}>{done ? "way in the same time" : "radius r, 2r and 3r"}</Note>
            {done ? (
              <>
                <Axes x={222} y={176} right={168} up={156} low xName="" yName="speed v" xTicks={[[at(1, 0)[0], "1"], [at(4, 0)[0], "4"], [at(9, 0)[0], "9"]]} /><Note x={306} y={212} size={13}>r²</Note>
                {share === 1 && <Line d={through([at(0, 0), at(9.4 * part(t, 3, 4), 9.4 * part(t, 3, 4))])} color={GOOD} w={2.6} />}{[1, 4, 9].map((k) => share === 1 && <Dot key={k} x={at(k, k)[0]} y={at(k, k)[1]} r={5} />)}
              </>
            ) : <><Note x={284} y={86} color={HOT}>Which power of r gives</Note><Note x={284} y={104} color={HOT}>a straight line?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function StretchedWire({ done }) {
  return (
    <Scene label="A wire with more and more load, and its stretch against the load" seconds={5} height={214} done={done}>
      {(t) => {
        const load = Math.min(4, Math.floor(t * 1.05)); // In kg
        const end = 104 + load * 8; // The stretch is drawn far larger than it is
        const at = (kg) => [206 + kg * 38, 176 - kg * 30];
        return (
          <>
            <Line d="M40 18H124" color={INK} w={4} /><Line d={`M82 18V${end}`} color={HOT} w={2.4} /><Line d="M60 104H104" dash w={1.4} />
            {range(load).map((i) => <rect key={i} x="60" y={end + 4 + i * 15} width="44" height="13" rx="3" fill="var(--bg-tertiary)" stroke={INK} strokeWidth="1.8" />)}<Dot x={82} y={end} r={3.5} />
            <Note x={92} y={54} at="start" size={13}>2.0 m long</Note><Note x={92} y={72} at="start" size={13}>0.40 mm thick</Note>
            <Axes x={206} y={176} right={182} up={148} low xName="load" yName="" xTicks={[[at(1)[0], "1 kg"], [at(2)[0], "2"], [at(3)[0], "3"]]} /><Note x={214} y={34} at="start" size={13}>stretch</Note>
            {load > 0 && <Line d={through([at(0), at(load)])} color={HOT} w={2.4} />}{range(load + 1).map((i) => <Dot key={i} x={at(i)[0]} y={at(i)[1]} r={4.5} />)}
            {load >= 3 && <><Line d={through([at(2), [at(3)[0], at(2)[1]], at(3)])} color={done ? GOOD : LINE} w={1.8} /><Note x={at(3)[0] + 8} y={(at(2)[1] + at(3)[1]) / 2 + 9} at="start" size={13} color={done ? GOOD : undefined}>0.80 mm</Note></>}
            {done ? t > 4 && <Note x={388} y={208} at="end" color={GOOD}>slope = gL/(AY): Y = 1.99 × 10¹¹ N/m²</Note> : <Note x={388} y={208} at="end" color={HOT}>What is in the slope?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function DyingSwing({ done }) {
  const size = (n) => 0.5 ** (n / 50);
  const at = (n, share) => [168 + n * 1.16, 170 - share * 128];
  return (
    <Scene label="A pendulum whose swings get smaller, and its amplitude against the number of swings" seconds={done ? 6 : 0} height={214} done={done} later>
      {(t) => {
        const n = done ? 180 * part(t, 0.2, 5) : 0;
        const angle = rad(30 * size(n) * Math.cos(TAU * (n / 15))); // One swing here stands for 15
        const [bx, by] = [74 + 126 * Math.sin(angle), 22 + 126 * Math.cos(angle)];
        return (
          <>
            <Line d="M44 22H104" color={INK} w={3} /><Line d="M74 22V152" dash w={1.3} /><Line d={through(trace((a) => [74 + 126 * Math.sin(a), 22 + 126 * Math.cos(a)], -rad(30 * size(n)), rad(30 * size(n)), 20))} color={SOFT} w={2} /><Line d={`M74 22L${bx} ${by}`} /><Dot x={bx} y={by} r={10} color={HOT} />
            <Note x={74} y={188} size={13}>{done ? `${Math.round(n)} swings` : "half in 50 swings"}</Note>
            <Axes x={168} y={170} right={220} up={150} low xName="" yName="amplitude" xTicks={[[at(50, 0)[0], "50"], [at(100, 0)[0], "100"], ...(done && n > 166 ? [[at(166, 0)[0], "166"]] : [])]} yTicks={[[at(0, 1)[1], "1"], [at(0, 0.5)[1], "½"], ...(done ? [[at(0, 0.1)[1], "0.1"]] : [])]} />
            {done ? <><Line d={through(trace((k) => at(k, size(k)), 0, n || 0.1, 60))} color={HOT} w={2.6} /><Dot x={at(n, 0)[0]} y={at(0, size(n))[1]} r={4.5} /></> : <><Dot x={168} y={at(0, 1)[1]} r={5} /><Dot x={at(50, 0)[0]} y={at(0, 0.5)[1]} r={5} /><Note x={300} y={76} color={HOT}>When is 1% of the</Note><Note x={300} y={94} color={HOT}>energy left?</Note></>}
            {done && n > 166 && <><Line d={`M168 ${at(0, 0.1)[1]}H${at(166, 0)[0]}V170`} color={GOOD} dash w={1.6} /><Dot x={at(166, 0)[0]} y={at(0, 0.1)[1]} r={6} color={GOOD} /></>}
            {done && t > 5 && <><Note x={386} y={80} at="end" color={GOOD}>a tenth of the amplitude</Note><Note x={386} y={98} at="end" color={GOOD}>is 1/100 of the energy</Note></>}<Note x={278} y={208} size={13}>number of swings</Note>
          </>
        );
      }}
    </Scene>
  );
}
