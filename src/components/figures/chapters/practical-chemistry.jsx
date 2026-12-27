import { Dot, Line, Note, Ring, Scene } from "../kit";
import { Glass } from "../kitChem";
import { BAD, GOOD, HOT, INK, LINE, TAU, TEXT, mix, part, range, soft } from "../math";
import { Bar, From, Lines, Solid, Titration, Tube } from "./kit-chemistry-b";
import { dice } from "./shapes-chemistry-b";

/* Concentrated acid is heavier. It runs down the wall and lies under the solution. */
export function BrownRing({ done }) {
  return (
    <Scene label="Concentrated sulfuric acid runs down the wall of a test tube and lies under the solution" seconds={done ? 5.4 : 4} height={210} done={done}>
      {(t) => {
        const acid = done ? 1 : part(t, 0.4, 2.6);
        const ringed = done ? 1 : part(t, 2, 3.4);
        const border = 184 - 52 * acid;
        const top = border - 62;
        return (
          <>
            <path d={`M66 ${top}V158A26 26 0 0 0 118 158V${top}Z`} fill={LINE} fillOpacity="0.2" />
            <path d={`M66 ${Math.min(158, border)}V158A26 26 0 0 0 118 158V${Math.min(158, border)}Z`} fill={INK} fillOpacity={0.12 * acid} />
            {!done && acid > 0 && acid < 1 && <Line d={`M116 34V${border + 4}`} color={INK} w={2.4} />}
            <rect x="67" y={border - 4} width="50" height="8" rx="4" fill={HOT} fillOpacity={0.9 * ringed} />
            <Line d={`M66 ${top}H118`} w={1.5} /><Line d="M62 26H66V158A26 26 0 0 0 118 158V26H122" w={2.4} />
            <Note x={132} y={102} at="start">solution with FeSO₄</Note><Note x={132} y={168} at="start">concentrated H₂SO₄</Note>
            {ringed > 0.9 && <Note x={132} y={138} at="start" color={HOT}>brown ring</Note>}
            {done
              ? <Lines t={t} x={132} y={28} step={22} size={13} lines={[[0.6, "Fe²⁺ gives electrons to NO₃⁻: NO forms", TEXT], [2.2, "NO binds to Fe²⁺: [Fe(H₂O)₅NO]²⁺", HOT]]} />
              : ringed > 0.9 && <Note x={132} y={50} at="start" color={HOT}>Which ion makes it?</Note>}
            {done && <From t={t} at={3.8}><Note x={270} y={200} color={GOOD} size={15}>It shows NO₃⁻</Note></From>}
          </>
        );
      }}
    </Scene>
  );
}

/* Two titrations with KMnO₄. The first drop too much leaves its colour in the flask. */
const Permanganate = ({ done, label, volume, below, question, lines }) => (
  <Scene label={label} seconds={done ? 5.6 : 4.4} height={226} done={done}>
    {(t) => {
      const used = volume * (done ? 1 : part(t, 0.3, 3.4));
      return (
        <>
          <Titration t={t} used={used} full={volume} most={30} over={done ? 1 : part(t, 3.35, 3.7)} below={below} above="0.020 M KMnO₄" />
          {done ? <Lines t={t} x={206} y={36} step={26} lines={lines} /> : <Note x={206} y={62} at="start" color={HOT}>{t > 3.7 ? question : ""}</Note>}
        </>
      );
    }}
  </Scene>
);
export const OxalicTitration = ({ done }) => (
  <Permanganate done={done} label="KMnO₄ runs into 25 mL of oxalic acid until the colour stays" volume={20} below="25 mL oxalic acid" question="What is its concentration?"
    lines={[[0.4, "20 · 0.020 = 0.40 mmol", TEXT], [1.6, "2 MnO₄⁻ need 5 C₂O₄²⁻", HOT], [2.8, "0.40 · 5/2 = 1.0 mmol", TEXT], [4.2, "1.0 / 25 = 0.040 mol/L", GOOD]]} />
);
export const PureSalt = ({ done }) => (
  <Permanganate done={done} label="KMnO₄ runs into a solution of 1.00 g of impure Mohr's salt" volume={24} below="1.00 g impure salt" question="How pure is the salt?"
    lines={[[0.4, "24 · 0.020 = 0.48 mmol", TEXT], [1.6, "1 MnO₄⁻ needs 5 Fe²⁺", HOT], [2.8, "2.4 mmol · 392 = 0.941 g", TEXT], [4.2, "0.941 of 1.00 g = 94.1%", GOOD]]} />
);

/* H₂S with and without acid. Only CuS falls out as long as there is little S²⁻. */
export function AcidFirst({ done }) {
  return (
    <Scene label="A solution with Cu²⁺ and Zn²⁺ gets H₂S, once with HCl and once without" seconds={done ? 5 : 0} height={216} done={done} later>
      {(t) => {
        const fall = done ? part(t, 0.6, 3.4) : 0;
        const glasses = [{ x: 108, name: "with HCl", h: 6, s: 1 }, { x: 292, name: "without acid", h: 1, s: 6 }];
        return glasses.map(({ x, name, h, s }, k) => (
          <g key={name}>
            <Note x={x} y={24} color={k ? TEXT : INK} size={15}>{name}</Note>
            <Glass x={x} y={156} w={160} h={118} level={0.86} color={LINE} deep={0.12} />
            {done && range(h).map((i) => <Note key={i} x={x - 58 + 23 * i + (k ? 58 : 0)} y={k ? 126 : 76 + 26 * dice(i, 0.5698)} size={13}>H⁺</Note>)}
            {done && k === 0 && <Note x={x + 58} y={122} size={13} color={HOT}>S²⁻</Note>}
            {done && k === 1 && range(s).map((i) => fall < 0.25 + 0.1 * i && <Note key={i} x={x - 56 + 22 * i} y={76 + 32 * dice(i, 0.7549)} size={13} color={HOT}>S²⁻</Note>)}
            <Solid x={x - (k ? 36 : 0)} y={154} w={k ? 74 : 110} h={88} share={fall} n={k ? 20 : 26} color={HOT} />
            {k === 1 && <Solid x={x + 38} y={154} w={74} h={88} share={fall} n={20} color={INK} />}
            {done ? (
              <From t={t} at={3.4}>
                {k ? <><Note x={x - 38} y={176} color={HOT}>CuS</Note><Note x={x + 38} y={176} color={INK}>ZnS</Note><Note x={x} y={204} color={BAD}>all fall together</Note></> : <><Note x={x} y={176} color={HOT}>CuS</Note><Note x={x - 36} y={124} color={INK} clear>Zn²⁺</Note><Note x={x} y={204} color={GOOD}>Zn²⁺ stays in solution</Note></>}
              </From>
            ) : <><Note x={x - 34} y={104} color={HOT}>Cu²⁺</Note><Note x={x + 34} y={104} color={INK}>Zn²⁺</Note><Note x={x} y={134} size={13}>+ H₂S</Note><Note x={x} y={184} color={HOT}>What falls out?</Note></>}
          </g>
        ));
      }}
    </Scene>
  );
}

/* Both solutions come together and warm up by 6.8 K. */
export function Neutralisation({ done }) {
  return (
    <Scene label="100 mL of HCl and 100 mL of NaOH are mixed, and the thermometer rises by 6.8 K" seconds={done ? 5.4 : 4.4} height={210} done={done}>
      {(t) => {
        const poured = done ? 1 : part(t, 0.4, 2);
        const warm = done ? 1 : soft(part(t, 1.6, 3.6));
        return (
          <>
            {[[42, "HCl"], [168, "NaOH"]].map(([x, name], i) => (
              <g key={name}>
                <Glass x={x} y={74} w={56} h={56} level={0.75 * (1 - poured)} color={i ? INK : HOT} deep={0.2} />
                <Note x={x} y={15} size={13}>{name}</Note>
                {poured > 0 && poured < 1 && <Line d={i ? "M140 26Q124 40 122 150" : "M70 26Q86 40 88 150"} color={i ? INK : HOT} w={2.4} />}
              </g>
            ))}
            <Glass x={105} y={190} w={104} h={100} level={0.36 + 0.36 * poured} deep={0.1 + 0.16 * warm} />
            <Line d="M105 84V176" color={LINE} w={8} /><Line d="M105 84V176" color="var(--stage)" w={4.5} /><Line d={`M105 ${176}V${150 - 44 * warm}`} color={HOT} w={3.5} /><Dot x={105} y={178} r={6} color={HOT} />
            <Note x={166} y={122} at="start" color={HOT} size={15}>+{(6.8 * warm).toFixed(1)} K</Note>
            {done
              ? <Lines t={t} x={232} y={48} step={26} lines={[[0.4, "100 g + 100 g = 200 g", TEXT], [1.6, "200 · 4.2 · 6.8 = 5712 J", TEXT], [2.8, "for 0.10 mol of water", HOT], [4, "57.1 kJ per mole", GOOD]]} />
              : <><Note x={232} y={48} at="start">100 mL of each,</Note><Note x={232} y={68} at="start">1.0 M</Note><Note x={232} y={158} at="start" color={HOT}>How much heat</Note><Note x={232} y={178} at="start" color={HOT}>per mole of water?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

/* Two flasks on a cross, seen from above. The same amount of sulfur hides it each time. */
export function HiddenCross({ done }) {
  return (
    <Scene label="A cross under a flask, seen from above. A cloud of sulfur hides it." seconds={done ? 6 : 4} height={208} done={done}>
      {(t) => {
        const time = done ? 160 * part(t, 0.3, 5) : 40 * part(t, 0.3, 3);
        return [{ x: 104, c: "0.10 M", hides: 40 }, { x: 296, c: "0.025 M", hides: 160 }].map(({ x, c, hides }, k) => {
          const cloud = !done && k ? 0 : Math.min(1, time / hides);
          const over = cloud === 1;
          return (
            <g key={c}>
              <Line d={`M${x - 24} 62L${x + 24} 110M${x + 24} 62L${x - 24} 110`} color={INK} w={6} />
              <circle cx={x} cy="86" r="56" fill={HOT} fillOpacity={0.12 * cloud} />
              <circle cx={x} cy="86" r="56" fill="var(--bg-tertiary)" fillOpacity={cloud ** 1.5} />
              {range(26).map((i) => i / 26 < cloud && <Dot key={i} x={x + 48 * Math.sqrt(dice(i, 0.7549)) * Math.cos(TAU * dice(i, 0.5698))} y={86 + 48 * Math.sqrt(dice(i, 0.7549)) * Math.sin(TAU * dice(i, 0.5698))} r={2.4} color={HOT} />)}
              <Ring x={x} y={86} r={57} w={2.4} />
              <Note x={x} y={20} color={INK}>{c}</Note>
              <Note x={x} y={168} size={17} color={over ? (k ? GOOD : HOT) : TEXT}>{!done && k ? "? s" : `${Math.round(Math.min(time, hides))} s`}</Note>
              <Note x={x} y={194} size={13}>{over ? "the cross is hidden" : ""}</Note>
            </g>
          );
        });
      }}
    </Scene>
  );
}

/* Carbonate needs two steps, hydrogencarbonate only the second one. 1 mL of acid is 9 pixels. */
export function TwoIndicators({ done }) {
  const k = 9;
  return (
    <Scene label="HCl runs into Na₂CO₃ and NaHCO₃: 10 mL until phenolphthalein loses its colour, 15 mL more with methyl orange" seconds={done ? 5.4 : 5} height={226} done={done}>
      {(t) => {
        const first = done ? 10 : 10 * part(t, 0.3, 2);
        const second = done ? 15 : 15 * part(t, 2.6, 4.6);
        const used = first + second;
        return (
          <>
            <Titration t={t} x={60} used={used} full={25} most={30} over={done ? 1 : part(t, 1.9, 2.2)} from={[0.4, 0.06]} above="0.10 M HCl" />
            {!done && <><Note x={176} y={52} at="start">phenolphthalein:</Note><Note x={176} y={74} at="start" color={HOT}>{`${first.toFixed(0)} mL`}</Note>{t > 2.4 && <><Note x={176} y={112} at="start">methyl orange:</Note><Note x={176} y={134} at="start" color={HOT}>{`${second.toFixed(0)} mL more`}</Note></>}{t > 4.6 && <Note x={176} y={174} at="start" color={HOT}>How much is NaHCO₃?</Note>}</>}
            {done && (
              <>
                <From t={t} at={0.2}><Note x={176} y={30} at="start" size={13}>10 mL: CO₃²⁻ becomes HCO₃⁻</Note><Bar x={176} y={48} w={10 * k} color={HOT} /></From>
                <From t={t} at={1.3}><Note x={176} y={84} at="start" size={13}>15 mL: all HCO₃⁻ becomes CO₂</Note><Bar x={176} y={102} w={10 * k} color={HOT} /><Bar x={176 + 10 * k + 2} y={102} w={5 * k} color={LINE} /></From>
                <From t={t} at={2.4}><rect x={176 + 10 * k + 2} y="94" width={5 * k} height="16" rx="3" fill={GOOD} fillOpacity="0.4" stroke={GOOD} strokeWidth="1.5" /><Note x={176 + 5 * k} y={128} size={13} color={HOT}>from CO₃²⁻</Note><Note x={260} y={128} at="start" size={13} color={GOOD}>there at the start</Note></From>
                <Lines t={t} x={176} y={160} step={24} lines={[[3.2, "5 mL · 0.10 M = 0.50 mmol", TEXT], [4, "in 25 mL: 0.020 mol/L", TEXT], [4.6, "0.020 · 84 = 1.68 g/L", GOOD]]} />
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

/* The same white solid twice: with too much NaOH it dissolves, with too much ammonia it stays. */
export function OneBaseOnly({ done }) {
  return (
    <Scene label="A white solid in two test tubes, one with NaOH and one with ammonia" seconds={5} height={212} done={done}>
      {(t) => (
        <>
          {[[62, "NaOH"], [160, "NH₃"]].map(([x, name], i) => {
            const more = part(t, 2.2, 4);
            return (
              <g key={name}>
                <Tube x={x} y={158} w={44} h={126} level={0.42 + 0.24 * more} color={LINE} deep={0.14} words={INK}>{name}</Tube>
                <g opacity={i ? 1 : 1 - part(t, 2.6, 4)}><Solid x={x} y={157} w={44} h={52} r={21} share={part(t, 0.3, 1.8)} n={30} color={INK} /></g>
                {t > 2.2 && t < 4 && <Dot x={x} y={mix(20, 74, (t * 1.6) % 1)} r={3.4} color={HOT} />}
              </g>
            );
          })}
          <Note x={111} y={202} color={HOT}>{t < 2.2 ? "a white solid forms" : "and now more of the base"}</Note>
          {done ? (
            <>
              <Note x={216} y={36} at="start" size={13}>with more:</Note><Note x={330} y={36} size={13}>NaOH</Note><Note x={374} y={36} size={13}>NH₃</Note>
              {[["Mg(OH)₂", 0, 0], ["Zn(OH)₂", 1, 1], ["Al(OH)₃", 1, 0]].map(([name, a, b], i) => <From key={name} t={t} at={0.5 + i * 1.2}><Note x={216} y={68 + 32 * i} at="start" color={i === 2 ? GOOD : INK} size={15}>{name}</Note>{[[330, a], [374, b]].map(([x, clear]) => <g key={x}>{clear ? <Ring x={x} y={63 + 32 * i} r={7} color={i === 2 ? GOOD : LINE} /> : <Dot x={x} y={63 + 32 * i} r={7} color={i === 2 ? GOOD : INK} />}</g>)}</From>)}
              <Note x={216} y={168} at="start" size={13}>ring: it dissolves, dot: it stays</Note>
              <From t={t} at={4}><Note x={216} y={194} at="start" color={GOOD} size={15}>[Al(OH)₄]⁻ forms, so Al³⁺</Note></From>
            </>
          ) : t > 4 && <><Note x={220} y={92} at="start" color={INK}>gone in NaOH,</Note><Note x={220} y={112} at="start" color={INK}>still there in NH₃</Note><Note x={220} y={144} at="start" color={HOT}>Which metal ion is it?</Note></>}
        </>
      )}
    </Scene>
  );
}
