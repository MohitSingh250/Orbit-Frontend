import { useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { lessMotion } from "../../utils/motion";
import { Arrow, Line, Note } from "../figures/kit";
import { BAD, HOT, INK, LINE, SOFT, TAU, clamp, mix, range, soft, through } from "../figures/math";
import { Bench, Choice, Handle, Slider, Stage } from "./parts";
import useTime from "./useRoom";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const F = [[0.25, 0.15], [0.25, 0.9], [0.8, 0.9], [0.8, 0.74], [0.43, 0.74], [0.43, 0.6], [0.7, 0.6], [0.7, 0.45], [0.43, 0.45], [0.43, 0.15]]; // The letter shows when the plane is flipped
const LONG = 1.6; // Seconds of the movement

export default function Matrix({ id }) {
  const [a, setA] = useState(1.5);
  const [b, setB] = useState(-0.5);
  const [c, setC] = useState(0.5);
  const [d, setD] = useState(1);
  const [look, setLook] = useState("f");
  const [t, setT] = useState(LONG);
  const [running, setRunning] = useState(false);
  useTime(running, (passed) => {
    const next = Math.min(LONG, t + passed);
    setT(next);
    if (next >= LONG) setRunning(false);
  });
  const change = (set) => (value) => {
    set(value);
    setT(LONG);
    setRunning(false);
  };
  const s = soft(t / LONG);
  const [ma, mb, mc, md] = [mix(1, a, s), mix(0, b, s), mix(0, c, s), mix(1, d, s)]; // The matrix of this moment
  const move = ([x, y]) => [ma * x + mb * y, mc * x + md * y];
  const det = snap(a * d - b * c, 0.0001);
  const half = (a + d) / 2;
  const root = half * half - det;
  const own = root < -1e-9 ? [] : [half + Math.sqrt(Math.max(0, root)), half - Math.sqrt(Math.max(0, root))]; // The eigenvalues
  const ways = own.map((k) => (Math.abs(b) + Math.abs(a - k) > 1e-6 ? [b, k - a] : Math.abs(c) + Math.abs(d - k) > 1e-6 ? [k - d, c] : null));

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="The plane, moved by a matrix" ratio={0.64} low={290} high={440}>
          {(w, h) => {
            const v = view(w, h, [-3.4, 3.4], [-2.2, 2.2], { pad: [0, 0, 0, 0], equal: true });
            const [ox, oy] = v.at([0, 0]);
            const line = (p, q) => through([v.at(move(p)), v.at(move(q))]);
            const net = range(17).map((i) => line([i - 8, -8], [i - 8, 8]) + line([-8, i - 8], [8, i - 8])).join("");
            const still = range(9).map((i) => `M${v.X(i - 4)} 0V${h}M0 ${v.Y(i - 4)}H${w}`).join("");
            const place = (one, two) => (x, y) => {
              const [nx, ny] = v.back(x, y);
              change(one)(snap(clamp(nx, -2, 2), 0.1));
              change(two)(snap(clamp(ny, -2, 2), 0.1));
            };
            const [i1, j1] = [move([1, 0]), move([0, 1])];
            const turned = ma * md - mb * mc < 0;
            const color = turned ? PURPLE : BLUE;
            return (
              <>
                <Line d={still} color={SOFT} w={1} opacity="0.55" />
                <Line d={net} color={color} w={1.2} opacity="0.5" />
                {!running && ways.map((way, i) => way && <g key={i}><Line d={through([v.at([way[0] * 40, way[1] * 40]), v.at([way[0] * -40, way[1] * -40])])} color={INK} w={1.6} dash opacity="0.75" /></g>)}
                <path d={through([[0, 0], [1, 0], [1, 1], [0, 1]].map((p) => v.at(move(p))), true)} fill={color} fillOpacity="0.26" stroke={color} strokeWidth="1.6" />
                {look === "f" ? <path d={through(F.map((p) => v.at(move(p))), true)} fill={INK} opacity="0.85" />
                  : <path d={through(range(60).map((i) => v.at(move([Math.cos((i / 60) * TAU), Math.sin((i / 60) * TAU)]))), true)} fill={HOT} fillOpacity="0.14" stroke={HOT} strokeWidth="2" />}
                <Arrow from={[ox, oy]} to={v.at(i1)} color={HOT} w={3.4} />
                <Arrow from={[ox, oy]} to={v.at(j1)} color={LINE} w={3.4} />
                {!running && <><Handle x={v.X(a)} y={v.Y(c)} onMove={place(setA, setC)} /><Handle x={v.X(b)} y={v.Y(d)} color="var(--text-secondary)" onMove={place(setB, setD)} /></>}
                <Note x={v.X(i1[0]) + 14} y={v.Y(i1[1]) + 22} color={INK} size={15} clear>1st column</Note>
                <Note x={v.X(j1[0]) - 8} y={v.Y(j1[1]) - 16} color={INK} size={15} clear>2nd column</Note>
                {Math.abs(det) < 0.005 && <Note x={w / 2} y={h - 14} color={BAD} size={15} clear>The whole plane is pressed {a || b || c || d ? "onto one line" : "into one point"}</Note>}
              </>
            );
          }}
        </Stage>
      )}
      values={[["Determinant", num(det, 2)], ["Areas become", `${num(Math.abs(det), 2)} ×`], ["Trace", num(a + d, 1)], ["Eigenvalues", own.length ? own.map((k) => num(k, 2)).join(", ") : "none real"]]}
      controls={(
        <>
          <div className="grid grid-cols-2 gap-x-5 gap-y-4">
            <Slider name="a" value={a} set={change(setA)} min={-2} max={2} step={0.1} show={num(a)} />
            <Slider name="b" value={b} set={change(setB)} min={-2} max={2} step={0.1} show={num(b)} />
            <Slider name="c" value={c} set={change(setC)} min={-2} max={2} step={0.1} show={num(c)} />
            <Slider name="d" value={d} set={change(setD)} min={-2} max={2} step={0.1} show={num(d)} />
          </div>
          <button type="button" onClick={() => { if (lessMotion()) return setT(t ? 0 : LONG); if (t >= LONG) setT(0); return setRunning(!running); }} className="btn btn-primary w-full min-h-[44px]">{running ? "Stop" : "Move the plane"}</button>
          <Choice quiet name="Show" value={look} set={setLook} options={[["f", "A letter"], ["circle", "A circle"]]} />
          <p className="text-[13px] text-faint">Dashed lines keep their direction. They belong to the eigenvalues.</p>
        </>
      )}
      goals={[
        ["Press the whole plane onto one line.", Math.abs(det) < 0.005 && Boolean(a || b || c || d), "The columns are parallel, $ad-bc=0$. Many points land on the same place, so there is no way back: the matrix has no inverse."],
        ["Turn the plane by 90° without stretching it.", a === 0 && d === 0 && Math.abs(b) === 1 && c === -b, "$\\begin{pmatrix}0&-1\\\\1&0\\end{pmatrix}$ or its partner for the other way. Every direction changes, so there is no real eigenvalue."],
        ["Flip the plane like a mirror, so that all areas stay as large as they are.", Math.abs(det + 1) < 0.005, "The determinant is $-1$: its size is the factor of the areas, its sign says whether the letter can still be read."],
      ]}
      formula={`$$A=\\begin{pmatrix}${tex(a)}&${tex(b)}\\\\${tex(c)}&${tex(d)}\\end{pmatrix}\\qquad\\det A=(${tex(a)})(${tex(d)})-(${tex(b)})(${tex(c)})=${tex(det, 2)}$$\n\n$$\\lambda^2-(${tex(a + d)})\\lambda+(${tex(det, 2)})=0$$`}
    />
  );
}
