// The drawings above the sample questions. Orange is what the visitor chose, green is right and red
// is wrong. `t` goes from 0 to 1 after "Check answer", so every drawing is only a function of its props.

const verdict = (right) => (right ? "var(--color-success)" : "var(--color-error)");

function Figure({ label, children }) {
  return (
    <svg viewBox="0 0 400 165" role="img" aria-label={label} fill="none" className="block w-full h-[150px] sm:h-[172px] overflow-visible">
      {children}
    </svg>
  );
}

const Text = ({ children, ...props }) => <text fontSize="14" fontWeight="550" fill="var(--text-secondary)" {...props}>{children}</text>;

/* ---------- Physics: two throws with the same speed ---------- */

const START = 65;
const GROUND = 144;
const REACH = 270; // v²/g: how far a throw at 45° goes
const rad = (angle) => (angle * Math.PI) / 180;

/** The real path of a throw. After the share `t` of its time in the air the ball is at `ball`. */
function flight(angle, t = 1) {
  const range = REACH * Math.sin(2 * rad(angle));
  const height = (REACH * Math.sin(rad(angle)) ** 2) / 2;
  const ball = [START + range * t, GROUND - 4 * height * t * (1 - t)];
  return { ball, path: `M${START} ${GROUND}Q${START + (range / 2) * t} ${GROUND - 2 * height * t} ${ball.join(" ")}` };
}

export function ThrowFigure({ chosen, right, t }) {
  const first = flight(30);
  const [spot] = first.ball;
  const second = chosen && flight(chosen.value, t);
  const landed = t === 1;
  const aim = chosen && [START + 66 * Math.cos(rad(chosen.value)), GROUND - 66 * Math.sin(rad(chosen.value))];
  return (
    <Figure label="The path of the first ball, thrown at 30 degrees">
      <path d={`M-200 ${GROUND + 8}H600`} stroke="var(--border-primary)" strokeWidth="1.5" />
      <path d={first.path} stroke="var(--text-tertiary)" strokeWidth="2" />
      <Text x={START + 47} y={GROUND - 5}>30°</Text>
      <circle cx={spot} cy={GROUND} r="13" stroke={landed && right ? verdict(true) : "var(--text-tertiary)"} strokeWidth="1.5" strokeDasharray={landed && right ? undefined : "3 4"} />
      <circle cx={spot} cy={GROUND} r="6.5" fill="var(--text-primary)" />

      {!chosen && (
        <g className="aim-sweep" stroke="var(--brand-orange)" strokeWidth="2" strokeDasharray="5 5">
          <path d={`M${START} ${GROUND}h66`} />
        </g>
      )}
      {aim && t === 0 && (
        <g className="animate-fade">
          <path d={`M${START} ${GROUND}L${aim.join(" ")}`} stroke="var(--brand-orange)" strokeWidth="2" strokeDasharray="5 5" />
          <Text x={START + 86 * Math.cos(rad(chosen.value))} y={GROUND - 82 * Math.sin(rad(chosen.value))} textAnchor="middle" fill="var(--brand-text)">{chosen.value}°</Text>
        </g>
      )}
      {landed && !right && <path d={flight(60).path} stroke={verdict(true)} strokeWidth="2" strokeDasharray="5 5" className="animate-fade" />}
      {t > 0 && <path d={second.path} stroke={landed ? verdict(right) : "var(--brand-orange)"} strokeWidth="2.5" strokeLinecap="round" />}
      <circle cx={second ? second.ball[0] : START} cy={second ? second.ball[1] : GROUND} r="6.5" fill={landed ? verdict(right) : "var(--brand-orange)"} />
    </Figure>
  );
}

/* ---------- Chemistry: electron pairs round xenon ---------- */

const FLUORINE = [[-50, -22], [52, -22], [-52, 24], [50, 24]]; // The first two are behind xenon
const LOBE = "M0 0C-30 -26 -22 -64 0 -64S30 -26 0 0Z";
const PAIRS = 6;

/** A lone pair above or below the atom. It grows out of the atom. */
const LonePair = ({ grown, down }) => (
  <g transform={`scale(${grown} ${down ? -grown : grown})`}>
    <path d={LOBE} fill="var(--brand-orange)" fillOpacity="0.2" stroke="var(--brand-orange)" strokeWidth="1.5" />
    <circle cx="-5" cy="-46" r="3" fill="var(--brand-orange)" />
    <circle cx="5" cy="-46" r="3" fill="var(--brand-orange)" />
  </g>
);

const Atom = ({ x = 0, y = 0, r, children, ...props }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} stroke="var(--border-primary)" {...props} />
    <text textAnchor="middle" dy="0.35em" fontSize={r * 0.85} fontWeight="650" fill="var(--bg-primary)">{children}</text>
  </g>
);

export function XenonFigure({ chosen, right, t }) {
  const grown = [Math.min(1, t * 2.2), Math.max(0, Math.min(1, t * 2.2 - 1.2))];
  const room = chosen?.value ?? 0;
  const done = t === 1;
  return (
    <Figure label="Xenon with four fluorine atoms round it">
      <g transform="translate(92 80)">
        <path d="M-50 -22L52 -22L50 24L-52 24Z" fill="var(--text-primary)" fillOpacity="0.05" />
        {FLUORINE.slice(0, 2).map(([x, y]) => <path key={x} d={`M0 0L${x} ${y}`} stroke="var(--text-tertiary)" strokeWidth="4" strokeDasharray="2 3" />)}
        <LonePair grown={grown[1]} down />
        {FLUORINE.slice(0, 2).map(([x, y]) => <Atom key={x} x={x} y={y} r="13" fill="var(--text-tertiary)">F</Atom>)}
        {FLUORINE.slice(2).map(([x, y]) => <path key={x} d={`M0 0L${x - 3} ${y - 5}L${x + 3} ${y + 5}Z`} fill="var(--text-secondary)" />)}
        <LonePair grown={grown[0]} />
        <Atom r="20" fill="var(--text-primary)">Xe</Atom>
        {FLUORINE.slice(2).map(([x, y]) => <Atom key={x} x={x} y={y} r="15" fill="var(--text-secondary)">F</Atom>)}
      </g>

      <Text x="196" y="42">Electron pairs</Text>
      {Array.from({ length: PAIRS }, (_, i) => {
        const bond = i < 4;
        const here = bond ? 1 : grown[i - 4];
        const fits = i < room;
        const color = !chosen || (bond && !done) ? "var(--text-primary)" : done ? verdict(fits) : "var(--brand-orange)";
        return (
          <g key={i} transform={`translate(${196 + i * 33} 58)`}>
            {(fits || (!chosen && bond) || here > 0) && (
              <rect width="26" height="40" rx="8" stroke={!chosen ? "var(--border-primary)" : done ? verdict(fits) : fits ? "var(--brand-orange)" : "var(--border-primary)"} strokeWidth="1.5" strokeDasharray={bond || fits ? undefined : "3 3"} />
            )}
            {here > 0 && <g transform={`translate(13 20) scale(${here})`} fill={color}><circle cy="-7" r="3.5" /><circle cy="7" r="3.5" /></g>}
          </g>
        );
      })}
      <Text x="196" y="122" fill={done ? verdict(right) : chosen ? "var(--brand-text)" : undefined}>
        {!chosen ? "4 are bonds with F. Any more?" : done ? `6 pairs, room for ${room}` : `Your answer has room for ${room}`}
      </Text>
    </Figure>
  );
}

/* ---------- Maths: where a curve meets the axis ---------- */

const X = (x) => 200 + x * 62;
const Y = (y) => 126 - y * 48;
const curve = (x) => x * x - 3 * Math.abs(x) + 2;
const EDGE = 2.9;
const CURVE = Array.from({ length: 117 }, (_, i) => -EDGE + i * 0.05);
const ROOTS = [1, 2, -1, -2]; // In the order in which people find them

export function GraphFigure({ chosen, right, t }) {
  const pen = -EDGE + 2 * EDGE * (0.04 + 0.96 * t);
  const points = [...CURVE.filter((x) => x < pen), pen];
  const guessed = ROOTS.slice(0, chosen?.value ?? 0);
  const done = t === 1;
  const plural = (n) => `${n} ${n === 1 ? "solution" : "solutions"}`;
  return (
    <Figure label="The curve y = x² − 3|x| + 2 and the x-axis">
      <path d={`M8 ${Y(0)}H392M${X(0)} 158V10`} stroke="var(--border-primary)" strokeWidth="1.5" />
      {[-2, -1, 1, 2].map((x) => <Text key={x} x={X(x)} y={Y(0) + 32} textAnchor="middle" fill="var(--text-tertiary)">{String(x).replace("-", "−")}</Text>)}
      <Text x={X(0) + 12} y="18">y = x² − 3|x| + 2</Text>
      {chosen && <Text x="20" y="18" fill={done ? verdict(right) : "var(--brand-text)"}>{done ? plural(4) : `${plural(chosen.value)}?`}</Text>}
      <polyline points={points.map((x) => `${X(x)},${Y(curve(x))}`).join(" ")} stroke="var(--text-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {!done && <circle cx={X(pen)} cy={Y(curve(pen))} r="4.5" fill="var(--text-primary)" />}
      {ROOTS.map((x) => {
        const mine = guessed.includes(x);
        const met = t > 0 && x <= pen;
        if (!mine && !met) return null;
        return (
          <g key={x} transform={`translate(${X(x)} ${Y(0)})`}>
            <circle r="10" stroke={met ? verdict(mine) : "var(--brand-orange)"} strokeWidth="1.75" strokeDasharray={met && mine ? undefined : "3 3"} />
            {met && <circle r="5" fill={verdict(mine)} />}
          </g>
        );
      })}
    </Figure>
  );
}
