import { Dot, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TEXT, clamp, mix, part, range, soft, through, trace } from "../math";
import { Words } from "./kit-maths-a";

export function NineteenSteps({ done }) {
  const x = (i) => 24 + i * 17.6;
  return (
    <Scene label="The terms 7, 10, 13, 16 and so on as columns" seconds={done ? 5 : 0} height={188} done={done} later>
      {(t) => {
        const n = done ? Math.min(20, 4 + Math.floor(t / 0.25)) : 4;
        const end = n === 20;
        return (
          <>
            <Line d="M12 160H388" w={1.6} />
            {range(n).map((i) => {
              const tall = (7 + 3 * i) * 2;
              return <g key={i}><rect x={x(i)} y={160 - tall} width={13} height={tall} fill={end && i === 19 ? GOOD : INK} fillOpacity={end && i === 19 ? 0.6 : 0.3} />{i > 0 && <rect x={x(i)} y={160 - tall} width={13} height={6} fill={HOT} />}</g>;
            })}
            {(done ? [0, 1, 2] : [0, 1, 2, 3]).map((i) => i < n && <Note key={i} x={x(i) + 6.5} y={138 - 6 * i} size={13}>{7 + 3 * i}</Note>)}
            <Note x={x(0) + 6} y={178} size={13}>1st</Note><Note x={x(19) + 4} y={178} size={13}>20th</Note>{!done && <Note x={x(19) + 5} y={150} color={HOT} size={20}>?</Note>}
            <Note x={24} y={26} at="start" color={HOT}>+ 3 at every step</Note>
            {done && <Note x={24} y={48} at="start">{`steps: ${n - 1}`}</Note>}
            {end && <><Note x={24} y={72} at="start" color={GOOD} size={16}>7 + 19 · 3 = 64</Note><Note x={x(19) + 5} y={24} color={GOOD} size={16}>64</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HalvesInASquare({ done }) {
  const S = 176;
  // Each part takes half of the place that is left. The square has the area 16.
  let left = [0, 0, S, S];
  const parts = range(9).map((i) => {
    const [x, y, w, h] = left;
    const own = i % 2 ? [x, y, w, h / 2] : [x, y, w / 2, h];
    left = i % 2 ? [x, y + h / 2, w, h / 2] : [x + w / 2, y, w / 2, h];
    return own;
  });
  const apart = [[24, 20], [136, 108], [248, 108], [316, 152]];
  return (
    <Scene label="Pieces with the areas 8, 4, 2 and 1" seconds={done ? 5 : 0} height={214} done={done} later>
      {(t) => (
        <>
          {parts.map(([x, y, w, h], i) => {
            const share = done ? soft(part(t, 0.3 + i * 0.42, 0.9 + i * 0.42)) : 0;
            const from = apart[i] ?? [340, 160];
            if (i > 3 && share === 0) return null;
            const [px, py] = [mix(from[0], 24 + x, share), mix(from[1], 20 + y, share)];
            return <g key={i}><rect x={px} y={py} width={w} height={h} fill={HOT} fillOpacity={0.5 - i * 0.045} stroke={HOT} strokeWidth="1.6" />{i < 4 && <Note x={px + w / 2} y={py + h / 2 + 6} color={INK} size={i < 3 ? 18 : 15}>{[8, 4, 2, 1][i]}</Note>}</g>;
          })}
          {!done && <><Note x={376} y={180} size={20}>…</Note><Words x={136} y={42} lines={[["Each piece is half of the last."], ["What do all of them give?", HOT]]} /></>}
          {done && t > 1.9 && <><rect x="24" y="20" width={S} height={S} stroke={t > 4.2 ? GOOD : LINE} strokeWidth="2.6" /><Words x={224} y={60} lines={[["Each piece fills half of"], ["the place that is left."], null, t > 4.2 && ["area of the square: 16", GOOD, 15]]} /></>}
        </>
      )}
    </Scene>
  );
}

export function TwoStaircases({ done }) {
  const x = (i) => 24 + i * 17;
  const values = range(13).map((i) => 14 + 7 * i);
  return (
    <Scene label="The two-digit multiples of 7 as columns" seconds={done ? 5 : 0} height={192} done={done} later>
      {(t) => {
        const n = done ? Math.min(13, 3 + Math.floor(t / 0.13)) : 3;
        const down = done ? soft(part(t, 1.7, 3.2)) : 0;
        return (
          <>
            <Line d="M14 160H254" w={1.6} />
            {values.map((v, i) => (i < n || i === 12) && <rect key={i} x={x(i)} y={160 - v * 1.15} width={14} height={v * 1.15} fill={INK} fillOpacity="0.35" />)}
            {down > 0 && values.map((v, i) => <rect key={i} x={x(i)} y={160 - 112 * 1.15 - (1 - down) * 24} width={14} height={(112 - v) * 1.15} fill={HOT} fillOpacity={0.6 * down} />)}
            <Note x={x(0) + 7} y={178} size={13}>14</Note><Note x={x(12) + 7} y={178} size={13}>98</Note>{!done && <Note x={x(7)} y={140} size={20}>…</Note>}
            {done ? <Words x={264} y={50} gap={23} lines={[n === 13 && ["13 columns"], down > 0 && ["the same again,", HOT], down > 0 && ["the other way round", HOT], down === 1 && ["all are 112 high"], t > 4 && ["13 · 112 / 2 = 728", GOOD, 15]]} /> : <Words x={264} y={76} lines={[["14 + 21 + … + 98"], ["= ?", HOT, 17]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function ShortestSides({ done }) {
  const u = 14;
  const at = ([a, b]) => [30 + a * u, 184 - b * u];
  return (
    <Scene label="A rectangle with the sides 4x and 9/x. x changes." seconds={done ? 5 : 6} height={214} done={done}>
      {(t) => {
        const x = done ? mix(2.9, 1.5, soft(part(t, 0.3, 3.2))) : 1.85 + Math.sin((t * Math.PI) / 3 + 1.2);
        const [a, b] = [4 * x, 9 / x];
        const end = done && x === 1.5;
        return (
          <>
            <Line d={through(trace((s) => at([4 * s, 9 / s]), 0.76, 3.1, 60))} dash w={1.5} />
            <rect x={30} y={184 - b * u} width={a * u} height={b * u} fill={end ? GOOD : HOT} fillOpacity="0.2" />
            <Line d={through([at([0, 0]), at([a, 0])])} color={end ? GOOD : HOT} w={4} /><Line d={through([at([0, 0]), at([0, b])])} color={end ? GOOD : INK} w={4} /><Line d={through([at([a, 0]), at([a, b]), at([0, b])])} w={1.6} />
            <Note x={30 + (a * u) / 2} y={204} color={end ? GOOD : HOT}>{done ? `4x = ${a.toFixed(1).replace(".0", "")}` : "4x"}</Note><Note x={38} y={184 - (b * u) / 2 + 5} at="start" color={end ? GOOD : INK} clear>{done ? `9/x = ${b.toFixed(1).replace(".0", "")}` : "9/x"}</Note>
            {done ? <Words x={236} y={56} gap={23} lines={[["The area is always 36."], [`sum = ${(a + b).toFixed(1).replace(".0", "")}`, end ? GOOD : INK, 18], end && ["shortest as a square:"], end && ["6 + 6 = 12, x = 3/2", GOOD]]} /> : <Words x={236} y={76} lines={[["x makes one side longer"], ["and the other shorter."], null, ["When is 4x + 9/x", HOT], ["as small as possible?", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

/** Terms that are differences of neighbours on a line: the term k reaches from `place(k + 1)` to `place(k)`. */
function Telescope({ done, label, place, names, terms, first = terms, n, scale = 1, rest, lines, ask }) {
  const at = (v) => 26 + (348 * v) / scale;
  return (
    <Scene label={label} seconds={done ? 5.5 : 0} height={done ? 190 : 176} done={done} later>
      {(t) => {
        if (!done) {
          return (
            <>
              {first.map((words, i) => <g key={words}><rect x={86} y={18 + i * 34} width={at(place(i + 1)) - at(place(i + 2))} height={20} rx="3" fill={HOT} fillOpacity="0.45" stroke={HOT} strokeWidth="1.6" /><Note x={76} y={33 + i * 34} at="end" color={INK}>{words}</Note></g>)}
              <Note x={76} y={34 + terms.length * 34} at="end" size={18}>…</Note><Note x={200} y={164} color={HOT}>{ask}</Note>
            </>
          );
        }
        const k = Math.min(n, Math.floor(clamp((t - 0.3) / 3.6) ** 1.6 * n) + 1);
        const end = k === n && t > 4.2;
        return (
          <>
            <Line d="M20 74H380" w={1.8} />
            {range(k).map((i) => <rect key={i} x={at(place(i + 2))} y={62} width={at(place(i + 1)) - at(place(i + 2))} height={24} fill={end ? GOOD : HOT} fillOpacity={i % 2 ? 0.34 : 0.6} />)}
            {names.map((words, i) => <g key={words}><Line d={`M${at(place(i + 1))} 56v36`} w={1.6} /><Note x={at(place(i + 1))} y={110} size={13}>{words}</Note></g>)}
            <Line d={`M${at(0)} 56v36`} w={1.6} /><Note x={at(0) - 3} y={110} size={13}>0</Note>
            {terms.slice(0, 2).map((words, i) => k > i && <Note key={words} x={(at(place(i + 1)) + at(place(i + 2))) / 2} y={44} color={INK} size={13}>{words}</Note>)}
            {end && <><Line d={`M${at(0)} 50V36H${at(place(n + 1))}V50`} color={INK} w={1.6} /><Note x={at(0) - 2} y={26} at="start" color={INK} size={13}>{rest}</Note></>}
            <Words x={26} y={142} gap={24} lines={[[lines[0]], end && [lines[1], GOOD, 16]]} />
          </>
        );
      }}
    </Scene>
  );
}
export const ChainOfFractions = (p) => <Telescope {...p} label="The fractions 1/2, 1/6, 1/12 and so on as lengths" place={(k) => 1 / k} names={["1", "1/2", "1/3", "1/4"]} terms={["1/(1 · 2)", "1/(2 · 3)", "1/(3 · 4)"]} n={19} rest="1/20 is left" lines={["Every term fills the gap between two places 1/n.", "1 − 1/20 = 0.95"]} ask="19 such pieces. How long are they together?" />;
export const NearlyOne = (p) => <Telescope {...p} label="The fractions 3/4, 5/36, 7/144 and so on as lengths" place={(k) => 1 / k ** 2} names={["1", "1/4", "1/9"]} terms={["3/(1 · 4)", "5/(4 · 9)", "7/(9 · 16)"]} n={9} rest="1/100 is left" lines={["Every term fills the gap between two places 1/n².", "1 − 1/100 = 99/100"]} ask="9 such pieces. How long are they together?" />;
export const HalfIsTheEdge = (p) => <Telescope {...p} label="The fractions 1/3, 2/21, 3/91 and so on as lengths" place={(k) => 1 / (2 * (k * k - k + 1))} scale={0.5} names={["1/2", "1/6", "1/14"]} terms={["1/3", "2/21", "3/91"]} first={["k = 1", "k = 2", "k = 3"]} n={12} rest="a gap stays" lines={["Every term begins where the one before ends.", "S₁ = 1/3, S₄ = 10/21, always below 1/2"]} ask="What happens when more and more are added?" />;

export function LevelOut({ done }) {
  const draw = (x, value, color, name, t) => {
    const level = done ? soft(part(t, 1.4, 3)) : 0; // First more terms come, until the 9th stands in the middle
    const n = done ? Math.min(17, 9 + Math.floor(t / 0.13)) : 9;
    const middle = value(9) * 0.6;
    return (
      <g>
        <Line d={`M${x - 6} 136H${x + 174}`} w={1.6} />
        {range(n).map((i) => {
          const tall = mix(value(i + 1) * 0.6, middle, level);
          return <rect key={i} x={x + i * 10} y={136 - tall} width={8} height={tall} fill={i === 8 ? color : INK} fillOpacity={i === 8 ? 0.8 : 0.28} />;
        })}
        <Note x={x + 84} y={154} color={color} size={13}>{`9th term ${name}`}</Note>
      </g>
    );
  };
  return (
    <Scene label="The first terms of two arithmetic progressions as columns. The 9th is marked." seconds={done ? 5 : 0} height={done ? 204 : 186} done={done} later>
      {(t) => (
        <>
          {draw(18, (n) => 10 * n - 2, HOT, "a₉", t)}{draw(216, (n) => 4 * n + 7, HOT, "b₉", t)}
          {done ? <>{t > 3 && <Note x={200} y={18}>17 terms together = 17 · the middle one</Note>}{t > 3.6 && <Note x={200} y={186} color={GOOD} size={16}>a₉ : b₉ = (5 · 17 + 3) : (2 · 17 + 9) = 88 : 43</Note>}</> : <Note x={200} y={178}>You know the ratio of the sums, not of the terms.</Note>}
        </>
      )}
    </Scene>
  );
}

export function EvenStepsThenFactors({ done }) {
  const add = [1, 4, 19];
  return (
    <Scene label="Three columns with equal steps. 1, 4 and 19 are put on top of them." seconds={done ? 5 : 5} height={204} done={done}>
      {(t) => {
        const d = done ? mix(1, 3, soft(part(t, 0.4, 2.4))) : 2.4 + 1.6 * Math.sin((t * 2 * Math.PI) / 5);
        const end = done && d === 3;
        return (
          <>
            <Line d="M20 178H230" w={1.6} />
            {[5 - d, 5, 5 + d].map((v, i) => {
              const x = 40 + i * 66;
              return (
                <g key={i}>
                  <rect x={x} y={178 - v * 5.4} width={42} height={v * 5.4} fill={INK} fillOpacity="0.3" stroke={INK} strokeWidth="1.6" /><rect x={x} y={178 - (v + add[i]) * 5.4} width={42} height={add[i] * 5.4} fill={HOT} fillOpacity="0.4" stroke={HOT} strokeWidth="1.6" />
                  {!done && <Note x={x + 21} y={196} color={HOT} size={13}>{`+ ${add[i]}`}</Note>}
                  {end && <><Note x={x + 21} y={196} color={INK}>{v}</Note><Note x={x + 21} y={170 - (v + add[i]) * 5.4} color={GOOD} size={16}>{v + add[i]}</Note></>}
                </g>
              );
            })}
            {done ? <Words x={250} y={44} gap={23} lines={[["5 − d, 5, 5 + d"], [`first · last = ${Math.round((6 - d) * (24 + d))}`, INK], ["middle² = 9² = 81", INK], [`d = ${d.toFixed(1).replace(".0", "")}`, end ? GOOD : HOT, 17], end && ["3, 9, 27: always · 3", GOOD]]} /> : <Words x={250} y={62} lines={[["Three numbers with"], ["equal steps, sum 15."], null, ["With 1, 4, 19 on top:", HOT], ["equal factors", HOT]]} />}
          </>
        );
      }}
    </Scene>
  );
}

export function OneMoreMakesASquare({ done }) {
  return (
    <Scene label="Points for the first terms 0, 3 and 8 of the sequence" seconds={done ? 5.5 : 0} height={done ? 210 : 170} done={done} later>
      {(t) => {
        if (!done) {
          return (
            <>
              {[["a₁ = 0", 0], ["a₂ = 0 + 2√1 + 1 = 3", 3], ["a₃ = 3 + 2√4 + 1 = 8", 8]].map(([words, n], row) => <g key={words}><Note x={24} y={36 + row * 36} at="start" color={INK}>{words}</Note>{range(n).map((i) => <Dot key={i} x={222 + i * 20} y={31 + row * 36} r={6} color={HOT} />)}</g>)}
              <Note x={24} y={148} at="start" color={HOT} size={16}>a₅₀ = ?</Note>
            </>
          );
        }
        const n = Math.min(7, 2 + Math.floor(t / 0.8));
        return (
          <>
            {range(n * n).map((k) => {
              const [r, c] = [Math.floor(k / n), k % n];
              const layer = Math.max(r, c);
              return k === 0
                ? <circle key="one" cx={36} cy={178} r="7" stroke={GOOD} strokeWidth="2.2" />
                : <Dot key={`${r}-${c}`} x={36 + c * 25} y={178 - r * 25} r={7.5} color={layer === n - 1 ? HOT : INK} opacity={layer === n - 1 ? 1 : 0.55} />;
            })}
            {n > 1 && <Line d={through([[23, 178 - (n - 1) * 25 + 12.5], [36 + (n - 1) * 25 - 12.5, 178 - (n - 1) * 25 + 12.5], [36 + (n - 1) * 25 - 12.5, 191]])} color={SOFT} />}
            <Words x={226} y={46} gap={24} lines={[[`a${"₁₂₃₄₅₆₇"[n - 1]} = ${n * n - 1}`, HOT, 18], ["One more point (green)", TEXT], ["makes it a full square:", TEXT], [`${n * n - 1} + 1 = ${n}²`, INK, 16], t > 4.6 && ["a₅₀ = 50² − 1 = 2499", GOOD, 15]]} />
          </>
        );
      }}
    </Scene>
  );
}
