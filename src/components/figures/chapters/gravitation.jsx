import { Arrow, Axes, Dot, Line, Note, Scene } from "../kit";
import { BAD, GOOD, HOT, INK, LINE, SOFT, follow, mix, part, soft, through, trace } from "../math";

const Ball = ({ x, y, r }) => <circle cx={x} cy={y} r={r} fill="var(--bg-hover)" stroke={LINE} strokeWidth="2" />;

export function QuarterWeight({ done }) {
  const [cx, y, R] = [82, 150, 62];
  const weight = (d) => [cx + d * R, y - 112 / (d * d)]; // d is the distance to the centre in radii of the Earth
  return (
    <Scene label="A body high above the Earth, where its weight is one quarter" seconds={done ? 4.4 : 0} height={226} done={done} later>
      {(t) => {
        const d = done ? mix(1, 2, soft(part(t, 0.5, 3))) : 1;
        const [x, top] = weight(d);
        return (
          <>
            <Ball x={cx} y={y} r={R} /><Dot x={cx} y={y} r={3} color={LINE} />
            <Arrow from={[cx, y]} to={[388, y]} color={LINE} w={1.6} />
            <Line d={`M${cx + R} ${y}V${y - 118}`} w={1.6} /><Note x={cx + R + 8} y={26} at="start" size={13}>weight</Note>
            <Note x={cx + R / 2} y={y + 19} size={13}>R</Note><Note x={388} y={y + 19} at="end" size={13}>distance from the centre</Note>
            {done
              ? <>
                  <Line d={through(trace(weight, 1, 4.8, 60))} color={SOFT} w={2} /><Line d={through(trace(weight, 1, d, 40))} color={HOT} w={2.8} />
                  <Line d={`M${x} ${y}V${top}`} color={d === 2 ? GOOD : HOT} w={4} />
                  <Arrow from={[x, y]} to={[x - 9 - 60 / (d * d), y]} color={INK} w={3} /><Dot x={x} y={y} r={7} color={HOT} />
                  {d === 2 && <><Note x={x + 10} y={top - 4} at="start" color={GOOD} size={15}>¼ at twice the distance</Note><Arrow from={[cx + R, 190]} to={[x, 190]} color={GOOD} both w={1.6} /><Note x={(cx + R + x) / 2} y={210} color={GOOD} size={15}>h = R</Note></>}
                </>
              : <><Dot x={cx + R} y={y} r={7} color={HOT} /><Line d={`M${cx + R} ${y}V${y - 112}`} color={HOT} w={4} /><Note x={cx + R + 8} y={64} at="start" color={HOT}>all of it on the ground</Note><Note x={260} y={118} at="start" color={HOT}>¼ of it at h = ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function DeepMine({ done }) {
  const [cx, cy, R] = [104, 106, 84];
  return (
    <Scene label="The Earth cut open, with a mine that goes down one quarter of the radius" seconds={done ? 4.4 : 0} height={222} done={done} later>
      {(t) => {
        const r = done ? mix(1, 0.75, soft(part(t, 0.5, 3))) : 0.75;
        const y = cy - r * R;
        return (
          <>
            <Ball x={cx} y={cy} r={R} />
            {done && <circle cx={cx} cy={cy} r={r * R} fill={HOT} fillOpacity="0.22" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" />}
            <path d={`M${cx} ${cy - R - 1}V${cy - 0.75 * R}`} stroke="var(--stage)" strokeWidth="11" strokeLinecap="butt" /><Line d={`M${cx - 6} ${cy - R}V${cy - 0.75 * R + 5}H${cx + 6}V${cy - R}`} w={1.6} />
            <Dot x={cx} y={cy} r={3} color={LINE} /><Line d={`M${cx} ${cy}H${cx + R}`} w={1.4} dash /><Note x={cx + R / 2} y={cy + 18} size={13}>R</Note>
            <Dot x={cx} y={y} r={6} color={HOT} />
            {done && <Arrow from={[cx, y]} to={[cx, y + 60 * r]} color={INK} />}
            {done
              ? <>
                  <Axes x={232} y={166} right={152} up={128} xName="from the centre" yName="weight" low />
                  <Line d={`M232 166L352 66`} color={SOFT} w={2} /><Line d={`M352 66L${232 + 120 * r} ${166 - 100 * r}`} color={HOT} w={3} /><Line d={`M352 66V166`} dash color={SOFT} w={1.5} />
                  <Line d={`M232 ${166 - 100 * r}H${232 + 120 * r}V166`} dash color={GOOD} w={1.5} /><Dot x={232 + 120 * r} y={166 - 100 * r} />
                  <Note x={362} y={70} at="start" size={13}>1</Note>
                  {t > 3 && <><Note x={240} y={84} at="start" color={GOOD} size={15}>75%</Note><Note x={200} y={214} color={GOOD}>Only the inner ball pulls: ¾ of R, ¾ of the weight</Note></>}
                </>
              : <><Note x={166} y={34} at="start" color={INK}>the mine is R/4 deep</Note><Note x={214} y={92} at="start">100% on the ground</Note><Note x={214} y={118} at="start" color={HOT}>? % in the mine</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

// Thrown straight up at 2/3 of the escape speed. Lengths in R, and G M = 1. It is at the top after 2.094 units of time.
const rise = follow([1, (2 / 3) * Math.SQRT2], ([r, v], dt) => { const w = v - dt / (r * r); return [r + w * dt, w]; }, 2.094, 0.002);
export function TwoThirdsUp({ done }) {
  const [ground, R] = [188, 100];
  const steady = (time) => { const v = (2 / 3) * Math.SQRT2; const s = Math.min(time, v); return v * s - (s * s) / 2; }; // With the g of the ground all the way
  return (
    <Scene label="A body is thrown straight up from a planet at two thirds of the escape speed" seconds={done ? 4.4 : 0} height={232} done={done} later>
      {(t) => {
        const time = done ? 2.094 * part(t, 0.3, 3.4) : 0;
        const y = ground - (rise(time)[0] - 1) * R;
        const low = ground - steady(time) * R;
        return (
          <>
            <circle cx="150" cy={ground + R} r={R} fill="var(--bg-hover)" stroke={LINE} strokeWidth="2" /><Note x={150} y={220}>planet, radius R</Note>
            {!done && <><Arrow from={[150, ground - 7]} to={[150, ground - 64]} /><Note x={162} y={136} at="start" color={HOT}>⅔ of the escape speed</Note><Line d="M120 60H180" color={HOT} dash /><Note x={192} y={65} at="start" color={HOT}>highest point: h = ?</Note><Dot x={150} y={ground - 7} r={7} color={HOT} /></>}
            {done && (
              <>
                <Line d={`M150 ${ground}V${y}`} color={HOT} dash w={1.6} /><Line d={`M110 ${ground}V${low}`} color={BAD} dash w={1.6} />
                <Dot x={150} y={y - 6} r={7} color={HOT} /><Dot x={110} y={low - 6} r={5.5} color={BAD} />
                {time > 0.95 && <><Note x={98} y={low - 14} at="end" color={BAD} size={13}>with a steady g:</Note><Note x={98} y={low + 3} at="end" color={BAD} size={13}>only 4R/9</Note></>}
                {t > 3.4 && <><Line d={`M156 ${y}H206`} color={GOOD} w={1.6} /><Arrow from={[196, ground]} to={[196, y]} color={GOOD} both w={1.6} /><Note x={208} y={146} at="start" color={GOOD} size={15}>h = 4R/5</Note><Note x={208} y={78} at="start">up here the pull is weaker,</Note><Note x={208} y={97} at="start">so it goes higher</Note></>}
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}

export function FieldIsZero({ done }) {
  const px = (x) => 46 + x * 300;
  return (
    <Scene label="Two bodies of masses m and 9m, and a point between them where the pulls cancel" seconds={done ? 4.6 : 0} height={done ? 206 : 150} done={done} later>
      {(t) => {
        const x = mix(0.5, 0.25, soft(part(t, 0.4, 2.6)));
        const [left, right] = [1 / (x * x), 9 / (1 - x) ** 2];
        const still = t > 2.6;
        return (
          <>
            <Line d={`M${px(0)} 72H${px(1)}`} dash color={SOFT} w={1.5} />
            <Dot x={px(0)} y={72} r={12} color={INK} /><Dot x={px(1)} y={72} r={25} color={INK} />
            <Note x={px(0)} y={106} color={INK}>m</Note><Note x={px(1)} y={116} color={INK}>9m</Note>
            <Arrow from={[px(0), 24]} to={[px(1), 24]} color={LINE} both w={1.4} /><Note x={px(0.5)} y={18} size={13}>d</Note>
            {done
              ? <>
                  <Arrow from={[px(x), 64]} to={[px(x) - left * 2.1, 64]} color={still ? GOOD : HOT} w={3} /><Arrow from={[px(x), 80]} to={[px(x) + right * 2.1, 80]} color={still ? GOOD : HOT} w={3} />
                  <Dot x={px(x)} y={72} r={5.5} color={still ? GOOD : HOT} />
                  {still && <><Note x={px(0.25)} y={106} color={GOOD}>d/4 from m</Note><Note x={200} y={146}>The pulls cancel, but the potentials add:</Note></>}
                  {t > 3.3 && <Note x={200} y={172} color={GOOD} size={15}>−Gm/(d/4) − 9Gm/(3d/4)</Note>}
                  {t > 3.8 && <Note x={200} y={197} color={GOOD} size={15}>= −(4 + 12) Gm/d = −16 Gm/d</Note>}
                </>
              : <><rect x={px(0.12)} y="58" width={px(0.8) - px(0.12)} height="28" rx="14" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" /><Note x={px(0.46)} y={112} color={HOT}>somewhere here the field is zero</Note><Note x={px(0.46)} y={134} color={HOT}>potential there: ?</Note></>}
          </>
        );
      }}
    </Scene>
  );
}

export function Cavity({ done }) {
  const [cx, cy, R] = [112, 112, 96]; // 2 km are 96 px
  return (
    <Scene label="An asteroid with a round cavity that reaches from the surface to the centre. A stone falls through it." seconds={done ? 4.6 : 0} height={224} done={done} later>
      {(t) => {
        const share = done ? part(t, 0.4, 3.6) : 0;
        const y = cy - R + 6 + (R - 6) * share ** 2; // Steady acceleration
        return (
          <>
            <Ball x={cx} y={cy} r={R} />
            <circle cx={cx} cy={cy - R / 2} r={R / 2} fill="var(--stage)" stroke={INK} strokeWidth="2" />
            {done && [-28, -14, 14, 28].map((dx) => [-24, 4].map((dy) => <Arrow key={`${dx}${dy}`} from={[cx + dx, cy - R / 2 + dy - 6]} to={[cx + dx, cy - R / 2 + dy + 14]} color={GOOD} w={1.6} />))}
            <Dot x={cx} y={cy} r={3.5} color={done && share === 1 ? GOOD : LINE} /><Note x={cx - 8} y={cy + 17} at="end" size={13}>centre</Note>
            <Dot x={cx} y={y} r={6} color={HOT} />
            <Line d={`M${cx} ${cy}L${cx + 0.8 * R} ${cy + 0.6 * R}`} w={1.4} dash /><Note x={cx + 30} y={cy + 50} size={13}>2 km</Note>
            {done
              ? <>
                  <Note x={222} y={48} at="start" color={GOOD}>The field in the cavity is</Note><Note x={222} y={68} at="start" color={GOOD}>the same everywhere:</Note><Note x={222} y={92} at="start" color={GOOD} size={15}>0.01 m/s²</Note>
                  <Note x={222} y={134} at="start" color={INK}>{Math.round(632 * share)} s</Note><Note x={222} y={154} at="start" color={INK}>{Math.round(2000 * share ** 2)} m fallen</Note>
                </>
              : <><Note x={222} y={60} at="start">0.02 m/s² on the surface</Note><Note x={222} y={86} at="start" color={INK}>the stone starts at rest</Note><Note x={222} y={112} at="start" color={HOT}>at the centre after ? s</Note></>}
          </>
        );
      }}
    </Scene>
  );
}
