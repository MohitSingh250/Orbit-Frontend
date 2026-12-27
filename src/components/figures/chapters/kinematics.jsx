import { Arrow, Axes, Dot, Floor, Line, Note, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, rad, through, trace } from "../math";

export function LastSecond({ done }) {
  const m = 2.4; // 1 m in px
  return (
    <Scene label="A stone falls from rest. In the last second it falls 35 m." seconds={done ? 5 : 0} height={234} done={done} later>
      {(t) => {
        const time = Math.min(4, t);
        const y = done ? 16 + 5 * time * time * m : 34;
        return (
          <>
            <Floor y={208} />
            {done ? (
              <>
                <Line d="M120 16V208" dash color={SOFT} w={1.5} />
                {[0, 1, 2, 3, 4].map((s) => s <= time && (
                  <g key={s}>
                    <Line d={`M108 ${16 + 5 * s * s * m}h24`} color={s > 2 ? GOOD : LINE} w={1.8} /><Note x={98} y={16 + 5 * s * s * m + [-1, 8, 5, 5, -6][s]} at="end" size={13}>{s} s</Note>
                    {s > 0 && <Note x={144} y={16 + 5 * (s - 0.5) ** 2 * m + 7} at="start" color={s === 4 ? GOOD : undefined}>{[5, 15, 25, 35][s - 1]} m</Note>}
                  </g>
                ))}
                {time === 4 && <><Line d="M262 16V208" color={GOOD} w={1.6} /><Line d="M256 16h12M256 208h12" color={GOOD} w={1.6} /><Note x={274} y={106} at="start" color={GOOD} size={15}>5 + 15 + 25</Note><Note x={274} y={126} at="start" color={GOOD} size={15}>+ 35 = 80 m</Note></>}
              </>
            ) : (
              <>
                <Line d="M120 34V84M120 104V208" dash color={LINE} w={1.5} /><Line d="M108 92l24 -8M108 104l24 -8" w={1.8} />
                <Line d="M108 128h24M108 208h24" color={HOT} /><Arrow from={[146, 129]} to={[146, 207]} both w={1.8} /><Note x={158} y={173} at="start" color={HOT}>last second: 35 m</Note>
                <Note x={140} y={39} at="start">starts from rest</Note><Line d="M300 34V208" w={1.5} /><Line d="M294 34h12M294 208h12" w={1.5} /><Note x={312} y={126} at="start" color={HOT}>h = ?</Note>
              </>
            )}
            <Dot x={120} y={y - (time === 4 ? 6 : 0)} r={7} color={HOT} />
          </>
        );
      }}
    </Scene>
  );
}

export function BoatSlowsDown({ done }) {
  const [px, py] = [(x) => 56 + x * 15, (v) => 130 - v * 10.5];
  return (
    <Scene label="A boat at 10 m/s switches off its engine and gets slower" seconds={done ? 6 : 0} height={done ? 234 : 130} done={done} later>
      {(t) => {
        const time = done ? 2 * Math.max(0, t - 0.2) : 0; // Two seconds pass in each second
        const x = 20 * (1 - Math.exp(-0.5 * time));
        const v = 10 - 0.5 * x;
        const [bx, by] = [px(x), done ? 194 : 78];
        return (
          <>
            {done && (
              <>
                <Axes x={56} y={130} right={326} up={118} yName="v in m/s" xTicks={[[px(20), "20"]]} yTicks={[[py(10), "10"]]} />
                <Line d={`M56 ${py(10)}L${px(20)} 130`} color={SOFT} w={2} /><Line d={`M56 ${py(10)}L${px(x)} ${py(v)}`} color={HOT} w={3} /><Dot x={px(x)} y={py(v)} /><Note x={px(10)} y={148} size={13}>x in m</Note>
                <Note x={px(8.5)} y={py(9) + 4} at="start" color={INK}>each metre takes 0.5 m/s away</Note>
              </>
            )}
            <g transform={`translate(${bx} ${by + 1.5 * Math.sin(3 * t)})`} stroke={INK} strokeWidth="2.2" fill="var(--bg-tertiary)"><path d="M-26 -8H26L16 8H-18Z" /><path d="M-10 -8V-20H6L12 -8" /></g>
            <Line d={through(trace((s) => [s, by + 6 + 2.5 * Math.sin(s / 9 + t)], 10, 390, 90))} color={LINE} w={1.8} />
            {v > 0.7 && <Arrow from={[bx + 32, by - 14]} to={[bx + 32 + v * 5, by - 14]} />}
            {done ? <Note x={px(x) + (x > 14 ? -36 : 42)} y={by - (x > 14 ? 12 : 22)} at={x > 14 ? "end" : "start"} color={HOT}>{v.toFixed(1)} m/s</Note> : <><Note x={150} y={64} at="start" color={HOT}>10 m/s</Note><Note x={330} y={62} color={HOT}>stops after ? m</Note><Line d="M330 70V94" color={HOT} dash /><Note x={200} y={120}>the water slows it: a = −0.5 v</Note></>}
            {done && t > 4.4 && <Note x={200} y={228} color={GOOD} size={15}>10 ÷ 0.5 = 20 m, but it never quite arrives</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function ParabolaPath({ done }) {
  const m = 9.2;
  const flight = 2 * Math.sqrt(3); // With u = 20 m/s at 60°
  const at = (time) => [44 + 10 * time * m, 176 - (10 * Math.sqrt(3) * time - 5 * time * time) * m];
  return (
    <Scene label="A ball is thrown and follows the path y = √3 x − x²/20" seconds={done ? 4.4 : 0} height={done ? 226 : 202} done={done} later>
      {(t) => {
        const time = done ? Math.min(flight, t) : 0;
        const [x, y] = at(time);
        return (
          <>
            <Axes x={44} y={176} right={344} up={162} xName="x" yName="y" low />
            {done ? (
              <>
                <Line d={through(trace(at, 0, flight, 60))} color={SOFT} w={2} /><Line d={through(trace(at, 0, time || 0.01, 60))} color={HOT} w={2.8} />
                <Arrow from={[44, 176]} to={[44 + 82 * Math.cos(rad(60)), 176 - 82 * Math.sin(rad(60))]} color={GOOD} w={3} /><Arrow from={[44, 176]} to={[85, 176]} color={INK} w={3} />
                <Note x={116} y={108} at="start" color={GOOD} size={15}>20 m/s</Note><Line d="M66 176A22 22 0 0 0 55 157" color={GOOD} w={1.6} /><Note x={72} y={164} at="start" color={GOOD}>60°</Note><Note x={64} y={195} size={13} color={INK}>10 m/s</Note>
                {time < flight && <Arrow from={[x, y]} to={[x + 41, y]} color={INK} />}
                <Dot x={x} y={y} r={6.5} color={HOT} />
                <Note x={200} y={219} color={GOOD}>√3 is tan θ, and 1/20 gives 10 m/s along x</Note>
              </>
            ) : (
              <>
                <Arrow from={[44, 176]} to={[96, 124]} /><Dot x={44} y={176} r={6.5} color={HOT} /><Line d="M74 176A30 30 0 0 0 65 155" color={HOT} w={1.6} /><Note x={82} y={166} at="start" color={HOT}>θ = ?</Note><Note x={104} y={122} at="start" color={HOT}>u = ?</Note>
                <Note x={250} y={72} color={INK} size={17}>y = √3 x − x²/20</Note>
              </>
            )}
          </>
        );
      }}
    </Scene>
  );
}
