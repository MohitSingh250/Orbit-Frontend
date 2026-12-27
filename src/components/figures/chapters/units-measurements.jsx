import { Arrow, Block, Dot, Floor, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, clamp, mix, part, rad, range, soft, through, trace } from "../math";
import { Bars } from "./kit-physics-a";

const DIGITS = [["0", 62], [".", 86], ["0", 110], ["0", 146], ["4", 186], ["6", 222], ["0", 258], ["0", 294]];
export function CountDigits({ done }) {
  return (
    <Scene label="The length 0.004600 m, written in large digits" seconds={done ? 5 : 0} height={done ? 178 : 130} done={done} later>
      {(t) => {
        const seen = done ? Math.floor(clamp((t - 0.4) / 0.9, 0, 4)) : 0;
        return (
          <>
            {DIGITS.map(([digit, x], i) => {
              const count = i - 3; // The first digit that counts is the 4
              const color = done && count > 0 && count <= seen ? GOOD : done && i < 4 && t > 0.6 ? LINE : INK;
              return (
                <g key={i}>
                  <Note x={x} y={72} size={40} color={color}>{digit}</Note>
                  {digit !== "." && <Line d={`M${x - 12} 84h24`} color={color === INK ? LINE : color} />}
                  {!done && digit !== "." && <Note x={x} y={106} color={HOT}>?</Note>}
                  {done && count > 0 && count <= seen && <Note x={x} y={106} color={GOOD} size={15}>{count}</Note>}
                </g>
              );
            })}
            <Note x={322} y={72} at="start" size={24}>m</Note>
            {done && t > 0.6 && <Note x={106} y={22}>only fix the place</Note>}
            {done && seen > 0 && <Note x={240} y={22} color={GOOD}>were measured</Note>}
            {done && t > 5 - 0.4 && <Note x={200} y={154} color={GOOD} size={18}>4.600 × 10⁻³ m</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** A box seen from the front. `d` moves the back to the right and up. */
const box = (x, y, w, h, d) => `M${x} ${y}h${w}v${-h}h${-w}ZM${x} ${y - h}l${d} ${-d}h${w}l${-d} ${d}M${x + w} ${y}l${d} ${-d}v${-h}`;
export function CubeErrors({ done }) {
  const [x, y, a, d, e] = [40, 150, 82, 31, 13]; // The error e is drawn much larger than 1%
  return (
    <Scene label="A cube with a mass known to 2% and a side known to 1%" seconds={done ? 5 : 0} height={205} done={done} later>
      {(t) => {
        const grow = (i) => (done ? e * soft(part(t, 1.2 + i * 0.8, 1.8 + i * 0.8)) : 0);
        const [wide, high, deep] = [0, 1, 2].map(grow);
        return (
          <>
            <Floor y={y} from={20} to={done ? 185 : 210} />
            {wide > 0 && <path d={box(x, y, a + wide, a + high, d + deep * 0.6)} stroke={HOT} strokeWidth="2" fill={HOT} fillOpacity="0.14" />}
            <Line d={box(x, y, a, a, d)} color={INK} />
            <Note x={x + a / 2} y={y - a / 2 + 5} color={INK}>m ± 2%</Note>
            <Note x={x + a / 2} y={184}>side ± 1%</Note>
            {done
              ? <><Bars x={246} y={44} rows={[["m", 56, "2%"], ["side", 28, "1%"], ["side ", 28, "1%"], ["side  ", 28, "1%"]]} grow={part(t, 0.4, 3.6)} />{t > 3.8 && <Note x={246} y={166} at="start" color={GOOD} size={16}>in all 5%</Note>}</>
              : <Note x={300} y={96} color={HOT} size={16}>m / L³ ± ? %</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function FiftyDivisions({ done }) {
  const mm = 7;
  const x0 = 24;
  return (
    <Scene label="A vernier scale with 50 divisions next to 49 divisions of the main scale" seconds={done ? 4 : 0} height={done ? 232 : 130} done={done} later>
      {(t) => {
        const open = soft(part(t, 0.3, 1.6));
        const wide = 290; // 1 mm under the lens
        return (
          <>
            <Note x={200} y={20}>main scale: 49 divisions of 1 mm</Note>
            <Line d={`M12 62H388`} />
            <Line d={range(52).map((i) => `M${x0 + i * mm} 62v${i % 10 === 0 ? -22 : i % 5 === 0 ? -16 : -10}`).join("")} w={1.4} />
            <Line d={range(51).map((i) => `M${x0 + i * mm * 0.98} 62v${i % 10 === 0 ? 22 : i % 5 === 0 ? 16 : 10}`).join("")} color={HOT} w={1.4} />
            <Note x={200} y={104} color={HOT}>vernier scale: 50 divisions</Note>
            {done && (
              <g opacity={part(t, 0.2, 0.6)}>
                <rect x={x0 - 4} y="48" width="16" height="28" rx="3" stroke={GOOD} strokeWidth="1.8" />
                <path d={`M${x0 - 4} 76L${mix(x0 - 4, 34, open)} ${mix(76, 126, open)}M${x0 + 12} 76L${mix(x0 + 12, 84, open)} ${mix(76, 126, open)}`} stroke={GOOD} strokeWidth="1.2" />
                <rect x="14" y={mix(76, 126, open)} width="372" height={open * 98} rx="6" stroke={GOOD} strokeWidth="1.8" fill="var(--stage)" />
              </g>
            )}
            {done && open === 1 && (
              <>
                {t > 3 && <path d={`M${46 + wide * 0.98} 142h${wide * 0.02}v60h${-wide * 0.02}Z`} fill={GOOD} fillOpacity="0.5" />}
                <Line d="M26 172H374" /><Line d={`M46 172v-30M${46 + wide} 172v-30`} w={2.4} />
                <Line d={`M46 172v30M${46 + wide * 0.98} 172v30`} color={HOT} w={2.4} />
                {t > 1.9 && <Note x={190} y={156}>1 mm</Note>}
                {t > 2.4 && <Note x={190} y={194} color={HOT}>49/50 mm = 0.98 mm</Note>}
                {t > 3 && <Note x={346} y={160} at="start" color={GOOD}>0.02</Note>}
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

/** A screw gauge that opens. 1 mm is 22 px, on the scale and between the jaws. */
export function ScrewGauge({ done }) {
  const [mm, axis, zero, R] = [22, 82, 148, 56];
  return (
    <Scene label="A screw gauge with closed jaws, and then with a wire between the jaws" seconds={7} height={210} done={done}>
      {(t) => {
        const turn = soft(part(t, 2, 4.6));
        const read = mix(-0.04, 3.78, turn);
        const edge = zero + read * mm;
        const jaw = 30 + (read + 0.04) * mm;
        const line = (((read / 0.5) % 1) + 1) % 1 * 50; // The division on the reference line
        const closed = turn === 0;
        return (
          <>
            <path d={`M10 ${axis - 15}H30V${axis + 15}H25C25 152 118 172 128 ${axis + 17}H144C142 200 10 200 10 ${axis + 15}Z`} stroke={LINE} strokeWidth="2.2" fill="var(--bg-tertiary)" />
            {t > 2 && <circle cx={30 + 1.91 * mm} cy={mix(-50, axis, soft(part(t, 3.8, 5)))} r={1.91 * mm} stroke={HOT} strokeWidth="2.4" fill="var(--bg-tertiary)" />}
            <path d={`M${jaw} ${axis - 15}H128V${axis + 15}H${jaw}Z`} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />
            <path d={`M128 ${axis - 17}H${edge + 20}V${axis + 17}H128Z`} stroke={INK} strokeWidth="2.2" fill="var(--stage)" />
            <Line d={`M${zero - 8} ${axis}H${edge}`} color={INK} w={1.6} />
            <Line d={range(9).filter((i) => zero + (i * mm) / 2 < edge).map((i) => `M${zero + (i * mm) / 2} ${axis}v${i % 2 ? 9 : -9}`).join("")} color={INK} w={1.6} />
            <path d={`M${edge} ${axis - R}H${edge + 58}V${axis + R}H${edge}Z`} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />
            {range(50).map((i) => {
              const away = ((i - line + 75) % 50) - 25; // Larger numbers are above the line
              const angle = away * 7.2;
              if (Math.abs(angle) > 72) return null;
              const y = axis - R * Math.sin(rad(angle));
              const hot = done && closed && t > 0.8 && away > -0.01 && away < 4.01;
              return <g key={i}><Line d={`M${edge} ${y}h${i % 5 ? 9 : 16}`} color={hot ? GOOD : LINE} w={hot ? 2.6 : 1.5} />{i % 5 === 0 && Math.abs(angle) < 62 && <Note x={edge + 38} y={y + 4.5} color={INK} size={13}>{i}</Note>}</g>;
            })}
            <Line d={`M${edge} ${axis}h22`} color={HOT} w={2.6} />
            {closed && <Note x={230} y={64} at="start" color={HOT}>jaws closed: line 46</Note>}
            {closed && done && t > 0.8 && <><Note x={230} y={92} at="start" color={GOOD}>4 lines past zero:</Note><Note x={230} y={112} at="start" color={GOOD}>zero error −0.04 mm</Note></>}
            {t > 5 && <Note x={388} y={162} at="end" color={HOT}>3.5 mm and line 28</Note>}
            {done ? t > 5.6 && <Note x={388} y={188} at="end" color={GOOD} size={15}>3.78 + 0.04 = 3.82 mm</Note> : t > 5.6 && <Note x={388} y={188} at="end" color={HOT} size={15}>thickness: ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function TimedSwings({ done }) {
  return (
    <Scene label="A pendulum of 100.0 cm is timed over 20 swings: 40.0 s" seconds={6} height={215} done={done}>
      {(t) => {
        const angle = 0.3 * Math.cos((TAU * t) / 2); // The true period of 2 s
        const [x, y] = [86 + 150 * Math.sin(angle), 20 + 150 * Math.cos(angle)];
        const swings = Math.floor(t / 2 + 0.001);
        return (
          <>
            <Line d="M52 20H120" w={4} /><Line d="M86 20V176" dash color={SOFT} w={1.5} />
            <Line d={`M86 20L${x} ${y}`} color={INK} /><Dot x={x} y={y} r={9} color={HOT} />
            <Note x={86} y={204}>{swings ? `${swings} of 20 swings` : "20 swings"}</Note>
            <Note x={176} y={34} at="start" color={INK}>length 100.0 ± 0.1 cm</Note>
            <Note x={176} y={56} at="start" color={INK}>20 swings 40.0 ± 0.1 s</Note>
            {done
              ? <><Bars x={232} y={92} rows={[["length", 30, "0.1%"], ["time", 75, "0.25%"], ["time ", 75, "0.25%"]]} grow={part(t, 0.6, 3.6)} />{t > 4 && <Note x={232} y={182} at="start" color={GOOD} size={16}>in all 0.6%</Note>}</>
              : <Note x={176} y={104} at="start" color={HOT} size={16}>g ± ? %</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function WireErrors({ done }) {
  return (
    <Scene label="A wire is stretched by a load. Its length, its diameter and its stretch are measured." seconds={5} height={220} done={done}>
      {(t) => {
        const pull = 16 * soft(part(t, 0.4, 1.6));
        return (
          <>
            <Line d="M36 20H104" w={4} /><Line d={`M70 20V${138 + pull}`} color={INK} w={2.6} />
            <Block x={70} y={158 + pull} w={48} h={40}>W</Block>
            <Line d="M98 138h24" dash w={1.5} />{pull > 3 && <Line d={`M98 ${138 + pull}h24`} color={HOT} w={1.5} />}
            <Note x={154} y={42} at="start">length 2.000 ± 0.001 m</Note>
            <Note x={154} y={64} at="start">diameter 0.50 ± 0.01 mm</Note>
            <Note x={154} y={86} at="start">stretch 1.25 ± 0.01 mm</Note>
            {done
              ? <><Bars x={226} y={114} rows={[["length", 1.5, "0.05%"], ["2 × diameter", 104, "4%"], ["stretch", 21, "0.8%"]]} grow={part(t, 1.6, 4)} />{t > 4.2 && <Note x={226} y={204} at="start" color={GOOD} size={16}>in all 4.85%</Note>}</>
              : <Note x={154} y={126} at="start" color={HOT} size={16}>which one matters most?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

/** The outline of a drop that is long and flat in turn. Its volume stays the same. */
const dropShape = (x, y, r, phase) => {
  const s = 1 + 0.16 * Math.cos(phase);
  return through(trace((a) => [x + (r / Math.sqrt(s)) * Math.cos(a), y + r * s * Math.sin(a)], 0, TAU, 48), true);
};
export function TremblingDrop({ done }) {
  const period = done ? 0.75 : 1.5;
  return (
    <Scene label="A liquid drop that becomes long and flat in turn" seconds={6} height={210} done={done}>
      {(t) => {
        const drops = done ? [[86, 15, period, "radius r"], [250, 60, 8 * period, "radius 4r"]] : [[200, 56, period, "surface tension S, density ρ, radius r"]];
        return (
          <>
            {drops.map(([x, r, T, words]) => (
              <g key={words}>
                <circle cx={x} cy={88} r={r} stroke={SOFT} strokeWidth="1.5" strokeDasharray="4 5" />
                <path d={dropShape(x, 88, r, (TAU * t) / T)} stroke={HOT} strokeWidth="2.4" fill={HOT} fillOpacity="0.18" />
                <Note x={x} y={184}>{words}</Note>
              </g>
            ))}
            {!done && <><Line d="M200 88H256" w={1.6} /><Dot x={200} y={88} r={3} /><Note x={228} y={80}>r</Note></>}
            {done && <><Note x={86} y={204} color={GOOD}>{`swings: ${Math.floor(t / period + 0.001)}`}</Note><Note x={250} y={204} color={GOOD}>{`swings: ${Math.floor(t / 8 / period + 0.001)}`}</Note><Note x={86} y={24} color={INK}>T</Note><Note x={334} y={24} color={GOOD} size={15}>8 T</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function LensErrors({ done }) {
  const cm = 3.7;
  const [axis, lens] = [92, 142];
  const [object, image] = [lens - 30 * cm, lens + 60 * cm];
  return (
    <Scene label="A lens with an object at 30.0 cm and its image at 60.0 cm" seconds={done ? 4 : 3} height={done ? 210 : 178} done={done}>
      {(t) => {
        const go = part(t, 0.2, 2.2) * 90;
        const ray = (side) => {
          const first = Math.min(go, 30) / 30;
          const second = clamp((go - 30) / 60);
          return through([[object, axis], [mix(object, lens, first), axis + side * 46 * first], ...(second ? [[mix(lens, image, second), axis + side * 46 * (1 - second)]] : [])]);
        };
        return (
          <>
            <Line d="M12 92H388" color={SOFT} w={1.5} />
            <path d={`M${lens} 36Q${lens + 15} 92 ${lens} 148Q${lens - 15} 92 ${lens} 36Z`} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)" />
            {[-1, 1].map((side) => <Line key={side} d={ray(side)} color={HOT} w={1.8} />)}
            <path d={`M${object - 2 * cm} 92h${4 * cm}`} stroke={INK} strokeWidth="9" strokeLinecap="butt" opacity="0.35" /><path d={`M${image - 4 * cm} 92h${8 * cm}`} stroke={INK} strokeWidth="9" strokeLinecap="butt" opacity="0.35" />
            <Dot x={object} y={axis} r={4.5} /><Dot x={image} y={axis} r={4.5} />
            <Note x={76} y={22} color={INK} size={13}>30.0 ± 0.2 cm</Note><Note x={270} y={22} color={INK} size={13}>60.0 ± 0.4 cm</Note>
            <Note x={200} y={170} size={13}>grey: the errors, drawn 10 times too large</Note>
            {done && t > 2.4 && (
              <><path d={`M${lens + 20 * cm - 1.33 * cm} 92h${2.66 * cm}`} stroke={GOOD} strokeWidth="14" strokeLinecap="butt" opacity="0.5" /><Dot x={lens + 20 * cm} y={axis} r={4} color={GOOD} /><Note x={lens + 20 * cm} y={115} color={GOOD} size={13}>F</Note>
                <Note x={200} y={198} color={GOOD} size={15}>f = 20 ± 0.13 cm, that is 0.67%</Note></>
            )}
          </>
        );
      }}
    </Scene>
  );
}
