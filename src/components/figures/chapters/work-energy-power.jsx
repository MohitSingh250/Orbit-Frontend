import { Arrow, Axes, Dot, Floor, Line, Note, Scene } from "../kit";
import { BAD, GOOD, HOT, INK, LINE, SOFT, mix, part, soft, through, trace } from "../math";

export function MomentumSquare({ done }) {
  const [x, y, a] = [70, 176, 120];
  return (
    <Scene label="The momentum of a body grows by 20 percent. The kinetic energy goes with its square." seconds={done ? 4 : 0} height={218} done={done} later>
      {(t) => {
        const more = done ? 24 * soft(part(t, 0.4, 1.6)) : 0;
        const corner = part(t, 2.2, 2.6);
        return (
          <>
            {done && <><path d={`M${x + a} ${y}h${more}v${-a}h${-more}Z`} fill={GOOD} fillOpacity="0.4" /><path d={`M${x} ${y - a}h${a}v${-more}h${-a}Z`} fill={GOOD} fillOpacity="0.4" /><path d={`M${x + a} ${y - a}h${more}v${-more}h${-more}Z`} fill={GOOD} fillOpacity="0.85" /></>}
            <rect x={x} y={y - a} width={a} height={a} fill={HOT} fillOpacity="0.2" stroke={HOT} strokeWidth="2.2" />{done && <path d={`M${x} ${y}h${a + more}v${-a - more}h${-a - more}Z`} stroke={GOOD} strokeWidth="2" />}
            <Note x={x + a / 2} y={y - a / 2 - 4} color={HOT}>area:</Note><Note x={x + a / 2} y={y - a / 2 + 15} color={HOT}>p²</Note>
            <Note x={x + a / 2} y={y + 22}>momentum p</Note><Note x={x - 10} y={y - a / 2 + 5} at="end">p</Note>
            {!done && <><Note x={226} y={78} at="start">kinetic energy = p²/2m</Note><Note x={226} y={110} at="start" color={HOT}>side p: 20% longer</Note><Note x={226} y={134} at="start" color={HOT}>area: ? % larger</Note></>}
            {done && t > 1.8 && <><Note x={232} y={y - a / 2} at="start" color={GOOD}>20% at the side</Note><Note x={232} y={y - a / 2 - 26} at="start" color={GOOD}>20% on top</Note></>}
            {done && corner === 1 && <Note x={232} y={y - a / 2 - 52} at="start" color={GOOD}>4% in the corner</Note>}
            {done && t > 3 && <Note x={232} y={y - a / 2 + 32} at="start" color={GOOD} size={17}>in all 44%</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SteadyPower({ done }) {
  const [px, py] = [(s) => 62 + s * 60, (x) => 138 - x * 13.5];
  return (
    <Scene label="A car starts from rest. Its engine gives the same power all the time." seconds={done ? 4.4 : 0} height={done ? 232 : 130} done={done} later>
      {(t) => {
        const s = 4 * part(t, 0.2, 4.2); // Time of the car
        const way = s ** 1.5;
        const x = done ? 44 + way * 34 : 70;
        const y = done ? 212 : 84;
        const push = s > 0 ? Math.min(60, 34 / Math.sqrt(s)) : 60; // The force is P/v
        return (
          <>
            <Floor y={y} />
            <g transform={`translate(${x} ${y - 1})`} stroke={INK} strokeWidth="2" fill="var(--bg-tertiary)"><path d="M-20 -6V-13L-11 -15L-6 -23H8L14 -15L20 -13V-6Z" /><circle cx="-11" cy="-5" r="4.5" /><circle cx="11" cy="-5" r="4.5" /></g>
            {done
              ? <>
                  <Axes x={62} y={138} right={312} up={124} xName="time" yName="distance" low />
                  <Line d={through(trace((v) => [px(v), py((v * v) / 2)], 0, 4, 40))} color={LINE} dash w={1.6} /><Line d={through(trace((v) => [px(v), py(2 * v)], 0, 4, 2))} color={LINE} dash w={1.6} />
                  <Line d={through(trace((v) => [px(v), py(v ** 1.5)], 0, 4, 50))} color={SOFT} w={2} /><Line d={through(trace((v) => [px(v), py(v ** 1.5)], 0, s || 0.01, 50))} color={GOOD} w={3} /><Dot x={px(s)} y={py(way)} />
                  <Note x={px(2.05)} y={py(4.1) - 14} at="end" size={13}>t</Note><Note x={px(2.6)} y={py(3.38) + 16} at="start" size={13}>t²</Note>
                  {s === 4 && <Note x={px(4) + 12} y={py(8) + 5} at="start" color={GOOD} size={16}>t<tspan dy="-6" fontSize="12">3/2</tspan></Note>}
                  <Note x={62} y={174} at="start" size={13}>force = P/v: it gets smaller</Note>
                  {s > 0 && s < 4 && <Arrow from={[x + 22, y - 12]} to={[x + 22 + push, y - 12]} />}
                </>
              : <><Note x={70} y={46} color={HOT}>power P</Note><Arrow from={[100, 72]} to={[150, 72]} /><Line d="M250 52V84" color={HOT} dash /><Note x={250} y={42} color={HOT}>distance after the time t ?</Note><Arrow from={[70, 108]} to={[250, 108]} color={LINE} both w={1.4} /></>}
          </>
        );
      }}
    </Scene>
  );
}

export function HillAndValley({ done }) {
  const U = (x) => x ** 3 - 6 * x * x + 9 * x;
  const [px, py] = [(x) => 52 + x * 74, (u) => 168 - u * 30];
  const ball = (x) => [px(x), py(U(x)) - 7];
  return (
    <Scene label="A particle with the potential energy U = x³ − 6x² + 9x" seconds={done ? 6 : 0} height={done ? 224 : 200} done={done} later>
      {(t) => {
        // First it swings a little about the valley, then it gets 4 J and reaches the top of the hill
        const x = t < 3 ? 3 + 0.3 * Math.sin((Math.PI * t) / 0.75) : mix(3, 1, soft(part(t, 3.2, 5.2)));
        return (
          <>
            <Axes x={52} y={168} right={330} up={148} xName="x in m" yName="U in J" low xTicks={[1, 2, 3].map((v) => [px(v), String(v)])} yTicks={done ? [[py(4), "4"]] : []} />
            {!done && <><Note x={200} y={62} color={INK} size={16}>U = x³ − 6x² + 9x</Note>{[1, 2, 3].map((v) => <Note key={v} x={px(v)} y={152} color={HOT} size={16}>?</Note>)}<Note x={200} y={98} color={HOT}>a hill, a valley, or neither</Note></>}
            {done && (
              <>
                <Line d={through(trace((v) => [px(v), py(U(v))], 0, 4.08, 80))} color={INK} w={2.6} />
                <Line d={`M52 ${py(4)}H${px(1)}V168`} dash color={SOFT} w={1.5} />
                <Dot x={ball(x)[0]} y={ball(x)[1]} r={7} color={t < 3 ? GOOD : HOT} />
                <Note x={px(1) + 14} y={py(4) - 10} at="start" color={BAD}>hill: it rolls away</Note><Note x={px(3) - 1} y={py(2)} color={GOOD}>valley: stable</Note>
                {t > 5.2 && <><Arrow from={[px(3) - 60, 168]} to={[px(3) - 60, py(4) + 12]} color={GOOD} both w={1.8} /><Note x={px(3) - 50} y={py(3.1)} at="start" color={GOOD} size={15}>4 J</Note></>}
                <Note x={200} y={216} color={GOOD} size={15}>Stable at 3 m, and the hill is 4 J higher</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}
