import { useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Dot, Line, Note, Ring } from "../figures/kit";
import { GOOD, HOT, INK, LINE, SOFT, clamp, rad, range, through } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const POWERS = 24;
const point = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];
const said = ([x, y]) => `${num(x, 2)} ${y < -0.004 ? "−" : "+"} ${num(Math.abs(y), 2)}i`;

export default function Complex({ id }) {
  const [mode, setMode] = useState("product");
  const [r, setR] = useState(1.2);
  const [d, setD] = useState(30);
  const [s, setS] = useState(1.5);
  const [e, setE] = useState(45);

  const product = mode === "product";
  const [z, w0] = [point(r, d), point(s, e)];
  const all = [r * s, (d + e) % 360];
  const zw = point(...all);
  const back = Math.abs(r - 1) < 1e-9 ? range(POWERS).map((i) => i + 1).find((n) => (n * d) % 360 === 0) : undefined; // After so many steps it is at 1 again

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="The plane of complex numbers" ratio={0.72} low={320} high={460}>
          {(w, h) => {
            const reach = product ? Math.max(2.15, r * s * 1.12) : 2.15;
            const v = view(w, h, [-reach, reach], [-reach, reach], { pad: [14, 14, 14, 14], equal: true });
            const [ox, oy] = v.at([0, 0]);
            const hold = (setLong, setTurn) => (x, y) => {
              const [nx, ny] = v.back(x, y);
              setLong(snap(clamp(Math.hypot(nx, ny), 0.2, 2), 0.05));
              setTurn((snap((Math.atan2(ny, nx) * 180) / Math.PI, 5) + 360) % 360);
            };
            const arc = (long, from, turn, color) => {
              const [x1, y1] = v.at(point(long, from));
              const [x2, y2] = v.at(point(long, from + turn));
              return turn > 0 && <path d={`M${x1} ${y1}A${long * v.sx} ${long * v.sx} 0 ${turn > 180 ? 1 : 0} 0 ${x2} ${y2}`} stroke={color} strokeWidth="3" />;
            };
            const steps = range(POWERS + 1).map((n) => point(r ** n, n * d));
            const inside = steps.filter((p) => Math.hypot(...p) < 6);
            const whole = Math.ceil(Math.max(w / 2, h / 2) / v.sx);
            return (
              <>
                {range(whole * 2 + 1).map((i) => <Line key={i} d={`M${v.X(i - whole)} 0V${h}M0 ${v.Y(i - whole)}H${w}`} color={SOFT} w={1} opacity="0.6" />)}
                <Line d={`M0 ${oy}H${w}M${ox} 0V${h}`} w={1.4} />
                <Ring x={ox} y={oy} r={v.sx} dash w={1.6} />
                <Note x={v.X(1) + 9} y={oy + 17} size={13} clear>1</Note><Note x={ox + 12} y={v.Y(1) - 6} size={13} clear>i</Note>
                {product ? (
                  <>
                    <path d={through([[ox, oy], v.at([1, 0]), v.at(z)], true)} fill={HOT} fillOpacity="0.16" stroke={HOT} strokeOpacity="0.5" />
                    <path d={through([[ox, oy], v.at(w0), v.at(zw)], true)} fill={GOOD} fillOpacity="0.16" stroke={GOOD} strokeOpacity="0.5" />
                    {arc(0.34, 0, d, HOT)}{arc(0.44, 0, e, BLUE)}{arc(0.44, e, d, HOT)}
                    <Arrow from={[ox, oy]} to={v.at(zw)} color={GOOD} w={3.4} />
                    <Arrow from={[ox, oy]} to={v.at(w0)} color={BLUE} w={2.8} />
                    <Arrow from={[ox, oy]} to={v.at(z)} color={HOT} w={2.8} />
                    <Handle x={v.X(w0[0])} y={v.Y(w0[1])} color={BLUE} onMove={hold(setS, setE)} />
                    <Note x={v.X(w0[0] * 1.1)} y={v.Y(w0[1] * 1.1) - 14} size={17} color={INK} clear>w</Note>
                    <Dot x={v.X(zw[0])} y={v.Y(zw[1])} r={6} color={GOOD} />
                    <Note x={v.X(zw[0]) + (zw[0] < 0 ? -22 : 22)} y={v.Y(zw[1]) - 10} size={17} color={INK} clear>zw</Note>
                  </>
                ) : (
                  <>
                    <Line d={through(inside.map(v.at))} color={PURPLE} w={1.8} opacity="0.7" />
                    {inside.map((p, n) => <g key={n}><Dot x={v.X(p[0])} y={v.Y(p[1])} r={n ? 5 : 4} color={n ? PURPLE : INK} />{n > 1 && n < 9 && <Note x={v.X(p[0] * 1.13)} y={v.Y(p[1] * 1.13) + 5} size={12.5} clear>{n}</Note>}</g>)}
                    <Arrow from={[ox, oy]} to={v.at(z)} color={HOT} w={2.8} />
                    {back && <Note x={w / 2} y={h - 14} size={15} color={INK} clear>{back === 1 ? "z = 1" : `Back at 1 after ${back} steps`}</Note>}
                  </>
                )}
                <Handle x={v.X(z[0])} y={v.Y(z[1])} onMove={hold(setR, setD)} />
                <Note x={v.X(z[0] * 1.1)} y={v.Y(z[1] * 1.1) - 14} size={17} color={INK} clear>z</Note>
              </>
            );
          }}
        </Stage>
      )}
      values={product ? [["z", said(z)], ["w", said(w0)], ["zw", said(zw)], ["Angle of zw", `${all[1]}°`]] : [["z", said(z)], ["z²", said(point(r * r, 2 * d))], ["z³", said(point(r ** 3, 3 * d))], ["Back at 1", back ? `after ${back}` : "–"]]}
      controls={(
        <>
          <Choice name="What to do" value={mode} set={setMode} options={[["product", "z times w"], ["powers", "Powers of z"]]} />
          <Slider name="Length of z" value={r} set={setR} min={0.2} max={2} step={0.05} show={num(r, 2)} />
          <Slider name="Angle of z" value={d} set={setD} min={0} max={355} step={5} show={`${d}°`} />
          {product && (
            <>
              <Slider name="Length of w" value={s} set={setS} min={0.2} max={2} step={0.05} show={num(s, 2)} />
              <Slider name="Angle of w" value={e} set={setE} min={0} max={355} step={5} show={`${e}°`} />
            </>
          )}
        </>
      )}
      goals={[
        ["Choose w so that it turns every z by 90° and does not stretch it.", product && s === 1 && e === 90, "$w=i$. Multiplying by $i$ is a quarter turn, and twice a quarter turn is a half turn: $i^2=-1$."],
        ["Among the powers: find a z that is not 1, but whose third power is 1.", !product && r === 1 && (d === 120 || d === 240), "$\\omega=\\frac{-1+i\\sqrt3}{2}$, a cube root of 1, or its partner $\\omega^2$. The three roots form a triangle, so $1+\\omega+\\omega^2=0$."],
        ["Find a z whose powers come back to 1 after exactly 8 steps.", !product && back === 8, "Length 1 and an angle of 45°, 135°, 225° or 315°. The $n$ roots of $z^n=1$ stand at equal distances on the circle."],
      ]}
      graph={product ? undefined : (
        <Graph label="Real and imaginary part of the powers" x={[0, POWERS]} y={[-2, 2]} xName="n" yName="Parts of zⁿ">
          {(v) => [[HOT, 0], [BLUE, 1]].map(([color, k]) => {
            const points = range(POWERS + 1).filter((n) => r ** n <= 2.001).map((n) => [n, point(r ** n, n * d)[k]]);
            return <g key={k}><Line d={through(points.map(v.at))} color={color} w={1.6} opacity="0.6" />{points.map(([n, y]) => <Dot key={n} x={v.X(n)} y={v.Y(y)} r={3.6} color={color} />)}{k > 0 && <Note x={v.X(POWERS) - 6} y={18} at="end" size={13} clear>orange: real part, blue: imaginary part</Note>}</g>;
          })}
        </Graph>
      )}
      formula={product ? `$$|zw|=|z||w|=${tex(r, 2)}\\cdot${tex(s, 2)}=${tex(r * s, 2)}\\qquad\\arg(zw)=${d}^\\circ+${e}^\\circ${d + e >= 360 ? "-360^\\circ" : ""}=${all[1]}^\\circ$$` : `$$z^n=r^n(\\cos n\\theta+i\\sin n\\theta)=${tex(r, 2)}^n(\\cos ${d}^\\circ n+i\\sin ${d}^\\circ n)$$`}
    />
  );
}
