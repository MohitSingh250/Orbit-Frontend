import { useState } from "react";
import { lessMotion } from "../../utils/motion";
import { Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, rad } from "../figures/math";
import { Bench, Handle, Slider, Stage } from "./parts";
import useTime from "./useRoom";

const H = Math.sqrt(3) / 2;
const T = 1 / Math.sqrt(3);
// Where the pairs of electrons go when they want to be as far apart as they can. Lone pairs take the last places.
const PLACES = {
  2: [[1, 0, 0], [-1, 0, 0]],
  3: [[H, -0.5, 0], [-H, -0.5, 0], [0, 1, 0]],
  4: [[T, -T, T], [-T, -T, -T], [T, T, -T], [-T, T, T]],
  5: [[0, 1, 0], [0, -1, 0], [H, 0, -0.5], [-H, 0, -0.5], [0, 0, 1]],
  6: [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 1, 0]],
};
const HYBRID = { 2: "sp", 3: "sp²", 4: "sp³", 5: "sp³d", 6: "sp³d²" };
const HYBRID_TEX = { 2: "sp", 3: "sp^2", 4: "sp^3", 5: "sp^3d", 6: "sp^3d^2" };
// Name, angle, example, middle atom, other atoms, whether the dipoles do not cancel
const SHAPES = {
  20: ["Linear", "180°", "BeCl₂", "Be", "Cl", false], 21: ["Bent", "119°", "SO₂", "S", "O", true], 22: ["Bent", "104.5°", "H₂O", "O", "H", true], 23: ["Linear", "180°", "XeF₂", "Xe", "F", false],
  30: ["Flat triangle", "120°", "BF₃", "B", "F", false], 31: ["Pyramid", "107°", "NH₃", "N", "H", true], 32: ["T-shape", "87.5°", "ClF₃", "Cl", "F", true],
  40: ["Tetrahedron", "109.5°", "CH₄", "C", "H", false], 41: ["See-saw", "102° and 173°", "SF₄", "S", "F", true], 42: ["Flat square", "90°", "XeF₄", "Xe", "F", false],
  50: ["Double pyramid on a triangle", "120° and 90°", "PCl₅", "P", "Cl", false], 51: ["Pyramid on a square", "85°", "BrF₅", "Br", "F", true],
  60: ["Octahedron", "90°", "SF₆", "S", "F", false],
};
const MOST_LONE = { 2: 3, 3: 2, 4: 2, 5: 1, 6: 0 };
const PULL = 0.046; // How far a lone pair pushes the bonds away. It brings water to 104.5°
const TURN = 0.6; // Degrees for a pixel

export default function Shapes({ id }) {
  const [bonds, setBonds] = useState(4);
  const [lone, setLone] = useState(0);
  const [turn, setTurn] = useState(24);
  const [tilt, setTilt] = useState(16);
  const [spinning, setSpinning] = useState(() => !lessMotion());
  useTime(spinning, (passed) => setTurn(((turn + 180 + 24 * passed) % 360) - 180));

  const all = bonds + lone;
  const [name, angle, example, middle, outer, polar] = SHAPES[bonds * 10 + lone];
  const places = PLACES[all];
  const push = places.slice(bonds).reduce((sum, p) => sum.map((x, i) => x + p[i]), [0, 0, 0]);
  const [cy, sy, cx, sx] = [Math.cos(rad(turn)), Math.sin(rad(turn)), Math.cos(rad(tilt)), Math.sin(rad(tilt))];
  const parts = places.map((p, i) => {
    const isLone = i >= bonds;
    const [x, y, z] = isLone ? p : p.map((c, k) => c - PULL * push[k]);
    const long = Math.hypot(x, y, z);
    const [a, b] = [(x * cy + z * sy) / long, (z * cy - x * sy) / long]; // Around the axis that points up
    return { isLone, x: a, y: (y / long) * cx - b * sx, z: (y / long) * sx + b * cx };
  }).sort((p, q) => p.z - q.z);
  const hold = (set) => (value) => {
    setSpinning(false);
    set(value);
  };

  return (
    <Bench
      id={id}
      stage={(
        <Stage label={`The molecule ${example}`} ratio={0.62} low={300} high={420}>
          {(w, h) => {
            const [mx, my] = [w / 2, h / 2 - 6];
            const long = Math.min(w, h) * 0.32;
            const [px, py] = [turn / TURN, tilt / TURN];
            const ball = (x, y, r, kind, words) => (
              <g>
                <circle cx={x} cy={y} r={r} fill={`url(#lab-atom-${kind})`} />
                <Note x={x} y={y + r * 0.3} size={r * 0.8} color="#16181d">{words}</Note>
              </g>
            );
            return (
              <>
                <defs>
                  {[["in", "#ffd9ad", "#f08a2c"], ["out", "#f2f6fb", "#8fa6bf"]].map(([kind, light, dark]) => <radialGradient key={kind} id={`lab-atom-${kind}`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={dark} /></radialGradient>)}
                </defs>
                <Handle x={px} y={py} onMove={(x, y) => { setSpinning(false); setTurn(((((Math.round(x * TURN) + 180) % 360) + 360) % 360) - 180); setTilt(clamp(Math.round(y * TURN), -90, 90)); }}>
                  <circle cx={mx - px} cy={my - py} r={long * 1.42} fill="transparent" />
                </Handle>
                <g style={{ pointerEvents: "none" }}>
                  {parts.filter((p) => p.z < 0).concat(null, parts.filter((p) => p.z >= 0)).map((p, i) => {
                    if (!p) return <g key="middle">{ball(mx, my, 25, "in", middle)}</g>;
                    const near = 1 + 0.22 * p.z;
                    const [x, y] = [mx + p.x * long * near, my - p.y * long * near];
                    if (!p.isLone) return <g key={i}><Line d={`M${mx + p.x * 22} ${my - p.y * 22}L${x} ${y}`} color={LINE} w={7 * near} />{ball(x, y, 19 * near, "out", outer)}</g>;
                    const [lx, ly] = [mx + p.x * long * 0.52 * near, my - p.y * long * 0.52 * near];
                    const flat = Math.max(0.35, Math.hypot(p.x, p.y));
                    return (
                      <g key={i} transform={`translate(${lx} ${ly}) rotate(${(Math.atan2(-p.y, p.x) * 180) / Math.PI})`}>
                        <ellipse rx={long * 0.34 * flat} ry={long * 0.2} fill="color-mix(in srgb, var(--accent-purple) 28%, transparent)" stroke="var(--accent-purple)" strokeWidth="1.8" />
                        {[-6, 6].map((dy) => <circle key={dy} cx={long * 0.1 * flat} cy={dy} r="3.4" fill={INK} />)}
                      </g>
                    );
                  })}
                </g>
                <Note x={18} y={30} at="start" size={20} color={INK}>{example}</Note>
                <Note x={18} y={52} at="start" color={HOT}>{name}</Note>
                <Note x={w / 2} y={h - 12} size={13} clear>Drag it to turn it. Purple: lone pairs</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={[["Shape", name], ["Angle", angle], ["Hybridisation", HYBRID[all]], ["Dipole", polar ? "not zero" : "zero"]]}
      controls={(
        <>
          <Slider still name="Bonds" value={bonds} set={(to) => { setBonds(to); setLone(Math.min(lone, MOST_LONE[to])); }} min={2} max={6} />
          <Slider still name="Lone pairs" value={lone} set={(to) => setLone(Math.min(to, MOST_LONE[bonds]))} min={0} max={3} />
          <p className="text-[13px] text-muted">{MOST_LONE[bonds] === 0 ? "With six bonds there is no room for a lone pair." : `With ${bonds} bonds there is room for ${MOST_LONE[bonds]} lone ${MOST_LONE[bonds] === 1 ? "pair" : "pairs"}.`}</p>
          <Slider quiet name="Turn" value={Math.round(turn)} set={hold(setTurn)} min={-180} max={180} show={`${Math.round(turn)}°`} />
          <Slider quiet name="Tilt" value={tilt} set={hold(setTilt)} min={-90} max={90} show={`${tilt}°`} />
        </>
      )}
      goals={[
        ["Build a molecule in the shape of a flat square.", bonds === 4 && lone === 2, "Six pairs, two of them lone. The lone pairs take opposite places, so they are as far apart as they can be: $\\text{XeF}_4$, $sp^3d^2$."],
        ["Build a bent molecule whose angle is smaller than 109.5°.", bonds === 2 && lone === 2, "Four pairs as in methane, but two are lone. They need more room and press the bonds together, to 104.5° in water."],
        ["Build a molecule that is straight although it has lone pairs.", bonds === 2 && lone === 3, "$\\text{XeF}_2$ and $\\text{I}_3^-$: the three lone pairs share the triangle in the middle, and the two bonds stand above and below it."],
      ]}
      formula={`$$\\text{pairs}=\\tfrac12(V+M-C+A)=${all}\\quad\\Rightarrow\\quad ${HYBRID_TEX[all]}\\qquad ${bonds}\\text{ bonds}+${lone}\\text{ lone}$$\n\nRepulsion: lone–lone > lone–bond > bond–bond.`}
    />
  );
}
