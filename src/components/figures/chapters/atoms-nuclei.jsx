import { Arrow, Axes, Dot, Line, Note, Ring, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, range, soft, through, trace } from "../math";
import { Charge, Photon } from "./kit-physics-b";

/* Places spread evenly through a ball of radius `r`, the ones at the back first. */
const packed = (n, r) => range(n).map((i) => {
  const far = r * Math.cbrt((i + 1) / n);
  const z = 1 - 2 * ((i * 0.7548777 + 0.4) % 1);
  const a = TAU * ((i * 0.5698403) % 1);
  const flat = Math.sqrt(1 - z * z);
  return [far * flat * Math.cos(a), far * flat * Math.sin(a), far * z];
}).sort((p, q) => p[2] - q[2]);
export function TwoNuclei({ done }) {
  const nuclei = [{ n: 27, r: 28, x: 96, wide: 9 }, { n: 125, r: 52, x: 282, wide: 25 }]; // With the size of a nucleon it is 36 to 60, so 3 to 5
  return (
    <Scene label="27 nucleons and 125 nucleons" seconds={done ? 4 : 0} height={206} done={done} later>
      {(t) => (
        <>
          {nuclei.map(({ n, r, x, wide }) => {
            const share = done ? soft(part(t, 0.4, 2.2)) : 0;
            const step = n === 27 ? 11 : 7.6;
            return (
              <g key={n}>
                {packed(n, r).map(([px, py], i) => {
                  const [gx, gy] = [((i % wide) - (wide - 1) / 2) * step, (Math.floor(i / wide) - (n / wide - 1) / 2) * step];
                  return <circle key={i} cx={x + mix(gx, px, share)} cy={92 + mix(gy, py, share)} r={mix(3.2, 8, share)} fill={i % 2 ? HOT : INK} stroke="var(--stage)" strokeWidth="1" />;
                })}
                <Note x={x} y={24}>A = {n}</Note>
                {done && share === 1 && <><Arrow from={[x, 172]} to={[x + r + 8, 172]} color={GOOD} both w={1.8} /><Line d={`M${x + r + 8} 92V172M${x} 164V176`} color={GOOD} dash w={1.3} /><Note x={x + r / 2 + 4} y={190} color={GOOD}>{n === 27 ? "3 R₀" : "5 R₀"}</Note></>}
              </g>
            );
          })}
          {done ? t > 2.6 && <Note x={207} y={177} color={GOOD} size={13}>equally dense</Note> : <Note x={200} y={176} color={HOT}>How large are they, and how dense?</Note>}

        </>
      )}
    </Scene>
  );
}

export function FreeIt({ done }) {
  const at = (energy) => 34 - energy * 11.4;
  return (
    <Scene label="The energy levels of hydrogen, to scale. The electron is in the state n = 2." seconds={done ? 3.6 : 0} height={212} done={done} later>
      {(t) => {
        const lift = done ? soft(part(t, 0.6, 2.4)) : 0;
        return (
          <>
            <rect x="80" y="10" width="190" height="24" fill="var(--bg-hover)" /><Line d={`M80 34H270`} color={INK} w={2} /><Note x={70} y={38} at="end">free</Note><Note x={280} y={38} at="start">0 eV</Note>
            {[1, 2, 3, 4].map((n) => <Line key={n} d={`M80 ${at(-13.6 / n ** 2)}H270`} color={n > 2 ? SOFT : INK} w={2} />)}
            <Note x={70} y={at(-3.4) + 5} at="end">n = 2</Note><Note x={70} y={at(-13.6) + 5} at="end">n = 1</Note><Note x={280} y={at(-13.6) + 5} at="start">−13.6 eV</Note>
            {done && <Note x={280} y={at(-3.4) + 5} at="start">−3.4 eV</Note>}
            {done && <Arrow from={[210, at(-3.4)]} to={[210, mix(at(-3.4), at(0), lift)]} color={GOOD} w={3} />}<Charge x={176} y={mix(at(-3.4), 22, lift) - (lift ? 0 : 9)} r={8} />
            {done ? lift === 1 && <><Note x={175} y={104} color={GOOD} size={15}>3.4 eV set it free</Note><Note x={175} y={124} size={13}>(10.2 eV is the step from n = 1 to 2)</Note></> : <><Arrow from={[210, at(-3.4) - 3]} to={[210, at(0) + 3]} /><Note x={222} y={at(-1.7) + 5} at="start" color={HOT} clear>?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function FirstLines({ done }) {
  const at = (n) => 26 + (13.6 / n ** 2) * 11.6;
  return (
    <Scene label="The levels n = 1, 2 and 3 of hydrogen, to scale" seconds={done ? 4 : 0} height={212} done={done} later>
      {(t) => (
        <>
          {[1, 2, 3].map((n) => <g key={n}><Line d={`M66 ${at(n)}H196`} color={INK} /><Note x={56} y={at(n) + (n === 3 ? 1 : 5) + (n === 2 ? 4 : 0)} at="end">n = {n}</Note></g>)}
          {done
            ? [["Lyman, 2 → 1", 2, 1, 98, 9, 134, "5 parts"], ["Balmer, 3 → 2", 3, 2, 160, 48.6, 52, "27 parts"]].map(([name, a, b, x, wave, y, words], i) => {
              const share = part(t, 0.3 + i * 1.6, 1 + i * 1.6);
              const out = part(t, 0.8 + i * 1.6, 1.8 + i * 1.6);
              return share > 0 && (
                <g key={name}>
                  <Arrow from={[x, at(a)]} to={[x, mix(at(a), at(b), share)]} color={i ? HOT : GOOD} w={2.6} />
                  {out > 0 && <Line d={through(trace((s) => [226 + s, y - 12 * Math.sin((TAU * s) / wave)], 0, 146 * out, 220))} color={i ? HOT : GOOD} w={2.2} />}
                  {out === 1 && <><Note x={226} y={y - 22} at="start" size={13}>{name}</Note><Line d={`M226 ${y + 18}v8M${226 + wave} ${y + 18}v8M226 ${y + 22}h${wave}`} color={i ? HOT : GOOD} w={1.6} /><Note x={236 + wave} y={y + 27} at="start" color={i ? HOT : GOOD} size={13}>{words}</Note></>}
                </g>
              );
            })
            : <><Note x={226} y={82} at="start" color={HOT}>First line of Lyman?</Note><Note x={226} y={106} at="start" color={HOT}>First line of Balmer?</Note></>}
          {done && t > 3.5 && <Note x={388} y={200} at="end" color={GOOD} size={15}>5 : 27</Note>}
        </>
      )}
    </Scene>
  );
}

export function Fission({ done }) {
  return (
    <Scene label="A nucleus with 240 nucleons splits into two nuclei with 120 nucleons each" seconds={4} height={206} done={done}>
      {(t) => {
        const share = soft(part(t, 0.6, 3));
        const d = 62 * share;
        const [low, high] = [70, 146]; // The energy of a nucleon before and after, 0.9 MeV apart
        return (
          <>
            {share < 0.35
              ? <><ellipse cx="112" cy="92" rx={46 + d * 0.8} ry={46 - d * 0.5} fill="var(--bg-hover)" stroke={HOT} strokeWidth="2.4" /><Note x={112} y={97} color={INK}>240</Note></>
              : [-1, 1].map((side) => <g key={side}><Ring x={112 + side * d} y={92} r={36.5} color={HOT} fill="var(--bg-hover)" w={2.4} /><Note x={112 + side * d} y={97} color={INK}>120</Note></g>)}
            <Note x={112} y={162} size={13}>{share < 0.35 ? "7.6 MeV hold each nucleon" : "8.5 MeV hold each nucleon"}</Note>
            {done ? (
              <>
                <Line d={`M244 ${low}H384`} color={INK} /><Line d={`M244 ${high}H384`} color={GOOD} /><Note x={384} y={low - 16} at="end" size={13}>−7.6 MeV</Note><Note x={384} y={high + 18} at="end" size={13}>−8.5 MeV</Note>
                {range(12).map((i) => <Dot key={i} x={252 + i * 11} y={mix(low, high, soft(part(t, 1 + i * 0.12, 1.8 + i * 0.12))) - 5} r={4} color={HOT} />)}
                {t > 3.4 && <><Note x={314} y={112} color={GOOD} size={13}>each falls 0.9 MeV</Note><Note x={200} y={192} color={GOOD} size={15}>240 × 0.9 = 216 MeV</Note></>}
              </>
            ) : <Note x={200} y={192} color={HOT}>How much energy is set free?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function LostMass({ done }) {
  const parts = [["p", -1, -1], ["n", 1, -1], ["n", -1, 1], ["p", 1, 1]];
  return (
    <Scene label="Two protons and two neutrons join and make a helium nucleus" seconds={done ? 4 : 2.8} height={196} done={done}>
      {(t) => {
        const share = soft(part(t, 0.4, 2.2));
        const far = mix(50, 13, share);
        const flash = done ? part(t, 2.1, 3.2) : 0;
        return (
          <>
            {flash > 0 && range(6).map((i) => { const a = (i * TAU) / 6 + 0.3; return <Photon key={i} x={112 + (34 + 46 * flash) * Math.cos(a)} y={90 + (34 + 46 * flash) * Math.sin(a)} turn={(a * 360) / TAU} long={26} wave={8} color={GOOD} opacity={flash < 1 ? 1 : 0.55} />; })}
            {parts.map(([name, dx, dy], i) => <g key={i}><Dot x={112 + dx * far} y={90 + dy * far} r={17} color={name === "p" ? HOT : INK} stroke="var(--stage)" strokeWidth="1.5" /><Note x={112 + dx * far} y={95 + dy * far} color="var(--bg-primary)" size={15}>{name}</Note></g>)}
            <Note x={228} y={44} at="start" size={13}>p 1.0073 u, n 1.0087 u</Note><Note x={228} y={66} at="start">apart: 4.0320 u</Note><Note x={228} y={90} at="start" color={share === 1 ? INK : undefined}>together: 4.0015 u</Note>
            {done ? flash === 1 && <><Note x={228} y={118} at="start" color={GOOD}>0.0305 u are gone:</Note><Note x={228} y={137} at="start" color={GOOD}>28.4 MeV</Note><Note x={228} y={164} at="start" color={GOOD} size={15}>7.10 MeV for each</Note></> : <Note x={228} y={122} at="start" color={HOT}>Where is the rest?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function HeliumIon({ done }) {
  const atoms = [{ name: "H, n = 1", core: "+", x: 88, r: 40, turn: 1 }, { name: "He⁺, n = 2", core: "2+", x: 270, r: 80, turn: 0.5 }];
  return (
    <Scene label="A hydrogen atom in the state n = 1 and a helium ion in the state n = 2" seconds={done ? 6 : 0} height={214} done={done} later>
      {(t) => (
        <>
          {atoms.map(({ name, core, x, r, turn }, i) => {
            const a = (TAU * t * turn) / 3 + 0.6; // The same speed on a circle twice as large
            const [ex, ey] = [x + r * Math.cos(a), 96 - r * Math.sin(a)];
            return (
              <g key={name}>
                {done && <Ring x={x} y={96} r={r} dash w={1.5} color={i ? GOOD : LINE} />}<Dot x={x} y={96} r={12} color={HOT} /><Note x={x} y={101} color="var(--brand-ink)" size={13}>{core}</Note>
                {done ? <><Arrow from={[ex, ey]} to={[ex - 34 * Math.sin(a), ey - 34 * Math.cos(a)]} color={INK} /><Charge x={ex} y={ey} r={7} /></> : <><Charge x={x + 58} y={62} r={7} /><Line d={`M${x + 12} 89L${x + 50} 67`} dash w={1.5} /></>}
                <Note x={x} y={i && done ? 200 : 170}>{name}</Note>
              </g>
            );
          })}
          {done ? <><Note x={92} y={200} color={GOOD}>same speed, same energy</Note><Note x={270} y={140} color={GOOD}>twice the radius</Note></> : <Note x={200} y={200} color={HOT}>What is not the same?</Note>}
        </>
      )}
    </Scene>
  );
}

export function Positronium({ done }) {
  return (
    <Scene label="A hydrogen atom, and an electron with a positron and no nucleus" seconds={done ? 6 : 0} height={206} done={done} later>
      {(t) => {
        const r = 44; // The Bohr radius
        const [a, b] = [(TAU * t) / 3 + 0.5, (TAU * t) / 6 + 0.5];
        return (
          <>
            {done && <Ring x={86} y={92} r={r} dash w={1.4} />}<Dot x={86} y={92} r={11} color={HOT} /><Note x={86} y={97} color="var(--brand-ink)">+</Note><Charge x={86 + r * Math.cos(done ? a : 0.5)} y={92 - r * Math.sin(done ? a : 0.5)} r={7} />
            <Note x={86} y={174}>hydrogen</Note>
            {done ? (
              <>
                <Ring x={268} y={92} r={r} dash w={1.4} /><Line d={`M${268 + r * Math.cos(b)} ${92 - r * Math.sin(b)}L${268 - r * Math.cos(b)} ${92 + r * Math.sin(b)}`} color={GOOD} w={1.8} /><Dot x={268} y={92} r={3} color={LINE} />
                <Charge x={268 + r * Math.cos(b)} y={92 - r * Math.sin(b)} r={7} /><Charge x={268 - r * Math.cos(b)} y={92 + r * Math.sin(b)} r={7} plus />
                <Line d={`M86 92L${86 + r * Math.cos(a)} ${92 - r * Math.sin(a)}`} w={1.6} /><Note x={86} y={30}>distance a₀</Note><Note x={268} y={30} color={GOOD}>distance 2a₀</Note><Note x={86} y={194}>−13.6 eV</Note><Note x={268} y={194} color={GOOD}>−6.8 eV</Note>
              </>
            ) : <><Charge x={226} y={92} r={8} plus /><Charge x={310} y={92} r={8} /><Line d="M236 92H301" dash w={1.5} /><Note x={268} y={82} color={HOT}>?</Note><Note x={200} y={200} color={HOT}>Equal masses: both of them move</Note></>}
            <Note x={268} y={174}>positronium</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function AtomHitsAtom({ done }) {
  return (
    <Scene label="A hydrogen atom flies at another one that is at rest" seconds={done ? 5 : 1.8} height={196} done={done}>
      {(t) => {
        const hit = 1.8;
        const after = Math.min(2.2, Math.max(0, t - hit));
        const x1 = 46 + 84 * Math.min(t, hit) + 42 * after; // After the hit both go on at half the speed
        const x2 = 246 + 42 * after;
        const together = t >= hit;
        return (
          <>
            <Line d="M14 84H386" dash w={1.3} color={SOFT} />
            {[[x1, false], [x2, together && done]].map(([x, up], i) => <g key={i}>{up && <Ring x={x} y={84} r={31} color={GOOD} dash w={1.8} />}<Ring x={x} y={84} r={22} color={i ? INK : HOT} fill="var(--bg-hover)" w={2.2} /><Note x={x} y={89} color={INK}>H</Note></g>)}
            {!together && <><Arrow from={[x1 - 20, 46]} to={[x1 + 40, 46]} /><Note x={x1 + 8} y={36} color={HOT}>v</Note><Note x={246} y={46}>at rest</Note></>}
            {together && done && <><Arrow from={[x1 + 10, 40]} to={[x1 + 40, 40]} /><Note x={x1} y={45} at="end" color={HOT}>both with v/2</Note></>}
            {done ? (
              <>
                <Line d="M60 132H340V156H60Z" w={1.8} /><path d={together ? "M61 133H200V155H61Z" : "M61 133H339V155H61Z"} fill={HOT} fillOpacity="0.5" />{together && <path d="M200 133H339V155H200Z" fill={GOOD} fillOpacity="0.55" />}
                {together ? <><Note x={130} y={176} size={13}>still moving: 10.2 eV</Note><Note x={274} y={176} color={GOOD} size={13}>to n = 2: 10.2 eV</Note><Note x={200} y={149} color={INK}>K = 20.4 eV</Note></> : <Note x={200} y={149} color={INK}>K</Note>}
              </>
            ) : <><Note x={200} y={148} color={HOT}>The step to n = 2 must come from K.</Note><Note x={200} y={168} color={HOT}>Can all of K be used?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function BloodSample({ done }) {
  const at = (h, share) => [186 + h * 5.6, 166 - share * 126];
  return (
    <Scene label="Salt with 64000 decays per second is put into the blood. A sample of 2 cubic centimetres is taken after 30 hours." seconds={done ? 5 : 0} height={208} done={done} later>
      {(t) => {
        const h = done ? 30 * part(t, 0.3, 3.6) : 0;
        const share = 0.5 ** (h / 15);
        return (
          <>
            <path d="M36 40H124V150A16 16 0 0 1 108 166H52A16 16 0 0 1 36 150Z" fill={HOT} fillOpacity="0.16" stroke={INK} strokeWidth="2.2" /><Note x={80} y={30}>all the blood</Note>
            {range(32).map((i) => <Dot key={i} x={50 + (i % 6) * 12 + (Math.floor(i / 6) % 2) * 3} y={58 + Math.floor(i / 6) * 17} r={3.2} color={HOT} opacity={(i * 13) % 32 < Math.round(32 * share) ? 1 : 0.14} />)}
            <Note x={80} y={190} color={done && h === 30 ? GOOD : HOT}>{done && h === 30 ? "5 litres" : "volume = ?"}</Note>
            <Axes x={186} y={166} right={204} up={148} low xName="" yName="decays in 1 s" xTicks={[[at(15, 0)[0], "15 h"], [at(30, 0)[0], "30 h"]]} />
            {done ? <><Line d={through(trace((x) => at(x, 0.5 ** (x / 15)), 0, h || 0.1, 60))} color={HOT} w={2.6} /><Dot x={at(h, 0)[0]} y={at(0, share)[1]} r={5} /></> : <><Dot x={186} y={at(0, 1)[1]} r={5} /><Note x={at(30, 0)[0]} y={140} at="middle" color={HOT}>?</Note></>}
            <Note x={196} y={at(0, 1)[1] + 18} at="start" size={13}>{done ? "" : "64000"}</Note>
            {done && h >= 15 && <Note x={at(15, 0.5)[0] + 8} y={at(0, 0.5)[1] - 4} at="start" size={13}>32000</Note>}{done && h === 30 && <><Note x={at(30, 0.25)[0] - 4} y={at(0, 0.25)[1] - 12} at="start" color={GOOD} size={13}>16000</Note><Note x={290} y={204} color={GOOD}>3.2 from each cm³</Note></>}
            {!done && <Note x={290} y={204}>6.4 from 2 cm³ after 30 h</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function MadeAndLost({ done }) {
  const at = (days, share) => [50 + days * 9.6, 172 - share * 128];
  return (
    <Scene label="A reactor makes a radioactive isotope with a half-life of 8 days. Its amount grows towards a limit." seconds={done ? 5 : 0} height={210} done={done} later>
      {(t) => {
        const days = done ? 33 * part(t, 0.3, 4.4) : 0;
        const amount = (d) => 1 - 0.5 ** (d / 8);
        return (
          <>
            <Axes x={50} y={172} right={336} up={160} low xName="days" yName="amount" xTicks={done ? [[at(8, 0)[0], "8"], [at(16, 0)[0], "16"]] : [[at(8, 0)[0], "8"]]} yTicks={[[at(0, 1)[1], "100%"], [at(0, 0.8)[1], "80%"]]} />
            <Line d={`M50 ${at(0, 1)[1]}H376`} dash w={1.4} /><Line d={`M50 ${at(0, 0.8)[1]}H${done ? at(18.6, 0)[0] : 376}`} color={done ? GOOD : HOT} dash w={1.6} />
            {done ? (
              <>
                <Line d={through(trace((d) => at(d, amount(d)), 0, days || 0.1, 80))} color={HOT} w={2.8} /><Dot x={at(days, 0)[0]} y={at(0, amount(days))[1]} r={5} />
                {[[8, "50%"], [16, "75%"]].map(([d, words]) => days >= d && <g key={d}><Dot x={at(d, 0)[0]} y={at(0, amount(d))[1]} r={4} color={LINE} /><Note x={at(d, 0)[0] - 8} y={at(0, amount(d))[1] - 6} at="end" size={13}>{words}</Note></g>)}
                {days >= 18.6 && <><Line d={`M${at(18.6, 0)[0]} ${at(0, 0.8)[1]}V172`} color={GOOD} dash w={1.6} /><Dot x={at(18.6, 0)[0]} y={at(0, 0.8)[1]} r={5.5} color={GOOD} /><Note x={at(18.6, 0)[0] + 10} y={148} at="start" color={GOOD} size={15}>18.6 days</Note></>}
                {days === 33 && <Note x={210} y={206} color={GOOD}>The more there is, the more is lost</Note>}
              </>
            ) : <><Dot x={50} y={172} r={5} /><Note x={226} y={112} color={HOT}>steady making, growing loss</Note><Note x={226} y={134} color={HOT}>When is it 80%?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
