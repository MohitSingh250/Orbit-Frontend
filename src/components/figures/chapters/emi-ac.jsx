import { Arrow, Axes, Battery, Capacitor, Dot, Flow, Line, Note, Resistor, Scene } from "../kit";
import { GOOD, HOT, INK, LINE, SOFT, TAU, mix, part, range, soft, through, trace } from "../math";
import { Round } from "./kit-physics-b";

/** A coil on a wire that goes to the right. `x`, `y` is its middle and it is 48 long. */
const Coil = ({ x, y, color = LINE, down, children, note = [0, -18], at }) => (
  <g>
    <g transform={`translate(${x} ${y}) rotate(${down ? 90 : 0})`}><path d="M-24 0H24" stroke="var(--stage)" strokeWidth="5" strokeLinecap="butt" /><path d={`M-24 0${"a6 8 0 0 1 12 0".repeat(4)}`} stroke={color} strokeWidth="2.2" /></g>
    <Note x={x + note[0]} y={y + note[1]} at={at}>{children}</Note>
  </g>
);

export function TenTurns({ done }) {
  return (
    <Scene label="A coil of 10 turns with a magnetic flux through it that gets smaller" seconds={5} height={202} done={done}>
      {(t) => {
        const left = 1 - 0.8 * part(t, 0.4, 4.4);
        const n = done ? Math.min(10, Math.floor(part(t, 0.6, 4.2) * 10.001)) : 0;
        return (
          <>
            {[-22, 0, 22].map((d) => <g key={d} opacity={left}><Line d={`M20 ${88 + d}H340`} color={INK} w={1 + 2.4 * left} /><path d="M0 0L-10 5V-5Z" fill={INK} transform={`translate(358 ${88 + d})`} /><Line d={`M340 ${88 + d}H350`} color={INK} w={1 + 2.4 * left} /></g>)}
            {range(10).map((i) => <g key={i}><ellipse cx={74 + i * 26} cy={88} rx="9" ry="46" fill="none" stroke={i < n ? GOOD : HOT} strokeWidth="2.6" />{done && i < n && <Note x={74 + i * 26} y={34} color={GOOD} size={12}>4 V</Note>}</g>)}
            <Note x={200} y={160}>{done ? "each turn loses 0.2 Wb in 0.05 s: 4 V" : "0.2 Wb less in 0.05 s through each turn"}</Note>
            <Note x={200} y={186} color={done ? GOOD : HOT} size={15}>{done ? `${n} turns in a row: ${n * 4} V` : "10 turns: emf = ?"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function MainsPeak({ done }) {
  const at = (s, volts) => [56 + s * 150, 104 - volts * 0.235];
  return (
    <Scene label="The voltage of the mains against time. Its rms value is 220 V." seconds={done ? 4.6 : 0} height={208} done={done} later>
      {(t) => {
        const now = done ? 2 * part(t, 0.2, 4) : 0;
        const wave = (s) => at(s, 311 * Math.sin(TAU * s));
        return (
          <>
            <Axes x={56} y={104} right={330} up={94} down={88} xName="time" yName="voltage" />
            <Line d={`M56 ${at(0, 220)[1]}H372`} dash w={1.6} color={INK} /><Note x={48} y={at(0, 220)[1] + 5} at="end" color={INK} size={13}>220 V</Note>
            <Line d={through(trace(wave, 0, 2, 120))} color={done ? SOFT : HOT} w={2.4} />{done && now > 0 && <Line d={through(trace(wave, 0, now, 120))} color={HOT} w={2.6} />}
            {done && now > 0.25 && <><Line d={`M56 ${at(0, 311)[1]}H${at(0.25, 0)[0]}`} color={GOOD} dash w={1.6} /><Dot x={at(0.25, 0)[0]} y={at(0, 311)[1]} r={5} color={GOOD} /><Note x={48} y={at(0, 311)[1] + 3} at="end" color={GOOD} size={13}>311 V</Note></>}
            {done ? now === 2 && <Note x={216} y={200} color={GOOD}>as much heat as from a steady 220 V</Note> : <Note x={at(1.25, 0)[0]} y={24} color={HOT}>peak = ?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function SmallTransformer({ done }) {
  const right = done ? 1 : 0;
  return (
    <Scene label="A transformer with 1000 turns at 200 V on one side and 10 V on the other side" seconds={4} height={210} done={done}>
      {(t) => {
        const beat = Math.sin((TAU * t) / 2);
        return (
          <>
            <path d="M120 24H280V180H120ZM158 62V142H242V62Z" fill="var(--bg-hover)" fillRule="evenodd" stroke={LINE} strokeWidth="1.8" />
            <g opacity={0.35 + 0.65 * Math.abs(beat)}><Arrow from={beat > 0 ? [168, 43] : [232, 43]} to={beat > 0 ? [232, 43] : [168, 43]} color={INK} /><Arrow from={beat > 0 ? [232, 161] : [168, 161]} to={beat > 0 ? [168, 161] : [232, 161]} color={INK} /></g>
            {range(20).map((i) => <path key={i} d={`M116 ${64 + i * 4}Q139 ${68 + i * 4} 162 ${64 + i * 4}`} stroke={HOT} strokeWidth="1.7" />)}<Line d="M116 64H66M116 140H66" color={HOT} />
            {right ? <path d="M238 100Q261 104 284 100" stroke={GOOD} strokeWidth="2.4" /> : <rect x="236" y="64" width="50" height="78" rx="6" stroke={HOT} strokeWidth="1.8" strokeDasharray="4 5" fill="var(--stage)" fillOpacity="0.6" />}<Line d={right ? "M284 100H334M280 112H334" : "M286 74H334M286 132H334"} color={done ? GOOD : HOT} />
            <Note x={60} y={96} at="end">200 V</Note><Note x={60} y={116} at="end" size={13}>1000</Note><Note x={344} y={done ? 111 : 108} at="start">10 V</Note>{!done && <Note x={261} y={109} color={HOT} size={16}>?</Note>}
            <Note x={200} y={202} color={done ? GOOD : undefined}>{done ? "0.2 V in each turn: 50 turns (1 line is 50 turns)" : "the same flux goes through every turn"}</Note>
          </>
        );
      }}
    </Scene>
  );
}

export function Resonance({ done }) {
  return (
    <Scene label="A resistor of 10 ohm, a coil and a capacitor of 50 ohm each in series at 100 V" seconds={done ? 8 : 0} height={done ? 232 : 170} done={done} later>
      {(t) => {
        const wave = (size, shift) => (s) => [44 + s * 300, 172 - size * Math.sin(TAU * (2 * s + t / 4) + shift)];
        const [coil, capacitor, all] = [wave(50, Math.PI / 2), wave(-50, Math.PI / 2), wave(10, 0)]; // 100 V is 10 pixels
        return (
          <>
            <Line d="M44 44H356V96H44Z" />{done && <Flow on={[[44, 96], [44, 44], [356, 44], [356, 96], [44, 96]]} t={-Math.cos((TAU * t) / 4) * 0.5} rate={1} />}
            <Resistor x={104} y={44} note={[0, -14]}>10 Ω</Resistor><Coil x={200} y={44} color={done ? GOOD : HOT}>50 Ω</Coil><Capacitor x={296} y={44} note={[0, -20]}>50 Ω</Capacitor><Round x={200} y={96} letter="~" /><Note x={224} y={88} at="start">100 V</Note>
            {done ? (
              <>
                <Line d="M44 172H350" w={1.4} /><Line d={through(trace(coil, 0, 1, 90))} color={GOOD} w={2.6} /><Line d={through(trace(capacitor, 0, 1, 90))} color={INK} w={2} /><Line d={through(trace(all, 0, 1, 90))} color={HOT} w={2.4} />
                <Note x={352} y={127} at="start" color={GOOD} size={13}>coil</Note><Note x={352} y={176} at="start" color={HOT} size={13}>supply</Note><Note x={352} y={225} at="start" color={INK} size={13}>cap.</Note>
                <Note x={34} y={126} at="end" color={GOOD} size={13}>500</Note><Note x={34} y={176} at="end" size={13}>0</Note><Note x={60} y={90} at="start" color={GOOD}>I = 10 A</Note>
              </>
            ) : <Note x={200} y={150} color={HOT}>How much is across the coil?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function GrowingCurrent({ done }) {
  const at = (s, amps) => [180 + s * 110, 172 - amps * 66];
  const amps = (s) => 2 * (1 - Math.exp(-2 * s));
  return (
    <Scene label="A coil of 3 henry and 6 ohm at a battery of 12 V, and the growing current" seconds={done ? 5 : 0} height={206} done={done} later>
      {(t) => {
        const s = done ? mix(0, Math.LN2 / 2, soft(part(t, 0.6, 3.6))) : Math.LN2 / 2;
        const now = amps(s);
        const slope = 4 - 2 * now;
        const [x, y] = at(s, now);
        const d = 0.3;
        return (
          <>
            <Line d="M36 40H126V172H36Z" />{done && <Flow on={[[36, 110], [36, 40], [126, 40], [126, 172], [36, 172], [36, 118]]} t={now * t * 0.2} rate={1} />}
            <Battery x={36} y={106} down note={[-2, 34]} at="end"> </Battery><Note x={46} y={132} at="start">12 V</Note><Resistor x={126} y={78} down note={[-14, 5]} at="end">6 Ω</Resistor><Coil x={126} y={134} down note={[12, 5]} at="start">3 H</Coil>
            <Axes x={180} y={172} right={208} up={152} low xName="time" yName="current" yTicks={[[at(0, 1)[1], "1 A"], [at(0, 2)[1], "2 A"]]} />
            <Line d={through(trace((k) => at(k, amps(k)), 0, 1.75, 80))} color={done ? SOFT : HOT} w={2.4} /><Line d={`M180 ${at(0, 2)[1]}H384`} dash w={1.3} />
            {done && <Line d={through(trace((k) => at(k, amps(k)), 0, s || 0.001, 60))} color={HOT} w={2.8} />}
            <Line d={through([at(s - d * 0.6, now - slope * d * 0.6), at(s + d, now + slope * d)])} color={done ? GOOD : HOT} w={2.4} dash={!done} /><Dot x={x} y={y} r={5.5} color={done && s > 0.346 ? GOOD : INK} />
            {done ? <><Note x={388} y={112} at="end" color={GOOD} size={15}>{`${slope.toFixed(1)} A/s`}</Note><Note x={388} y={134} at="end" size={13}>{`resistance ${(6 * now).toFixed(0)} V`}</Note><Note x={388} y={151} at="end" size={13}>{`inductance ${(12 - 6 * now).toFixed(0)} V`}</Note></> : <Note x={388} y={128} at="end" color={HOT}>How steep is it here?</Note>}
          </>
        );
      }}
    </Scene>
  );
}

export function AddCapacitor({ done }) {
  const [x, y, r] = [100, 160, 112];
  return (
    <Scene label="Resistance and reactances as arrows at right angles" seconds={done ? 4 : 0} height={206} done={done} later>
      {(t) => {
        const down = done ? soft(part(t, 0.6, 2.6)) : 0;
        const end = [x + r, y - r * (1 - down)];
        const angle = Math.atan(1 - down);
        return (
          <>
            <Arrow from={[x, y]} to={[x + r, y]} color={INK} w={3} /><Note x={x + r / 2} y={y + 20} color={INK}>R</Note>
            <Arrow from={[x + r, y]} to={[x + r, y - r]} color={HOT} w={3} /><Note x={x + r + 12} y={y - r + 12} at="start" color={HOT}>coil, R</Note>
            {done ? down > 0 && <><Arrow from={[x + r + 7, y - r]} to={[x + r + 7, y - r + r * down]} color={INK} w={3} /><Note x={x + r + 18} y={y - r + 42} at="start" color={INK}>capacitor, R</Note></> : <><Arrow from={[330, y - r]} to={[330, y]} color={INK} w={3} /><Note x={342} y={y - r + 12} at="start" color={INK}>cap.</Note><Note x={330} y={y + 20} size={13}>comes in</Note></>}
            <Arrow from={[x, y]} to={end} color={done && down === 1 ? GOOD : LINE} w={3} />{down < 0.8 && <Note x={x + r / 2 - 12} y={y - (r / 2) * (1 - down) - 12} at="end">Z</Note>}
            {angle > 0.08 && <><Line d={through(trace((a) => [x + 34 * Math.cos(a), y - 34 * Math.sin(a)], 0, angle, 20))} w={1.6} /><Note x={x + 46} y={y - 9} at="start">φ</Note></>}
            {done ? <><Note x={16} y={26} at="start" size={15} color={down === 1 ? GOOD : undefined}>{`cos φ = ${Math.cos(angle).toFixed(2)}`}</Note>{down === 1 && <Note x={16} y={48} at="start" color={GOOD}>√2 times as large as 0.71</Note>}</> : <Note x={16} y={26} at="start" color={HOT}>What happens to cos φ = R/Z?</Note>}
          </>
        );
      }}
    </Scene>
  );
}
