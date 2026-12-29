import { useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Arrow, Dot, Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, through, trace } from "../figures/math";
import { Bench, Choice, Graph, Handle, Slider, Stage } from "./parts";
import { image } from "./science";

const [BLUE, PURPLE] = ["var(--accent-blue)", "var(--accent-purple)"];
const TALL = 3; // The candle in cm
const EDGE = 48;
// What it is, whether light turns back, and the sign of the focal length
const KINDS = {
  convex: ["Convex lens", "lens", 1],
  concave: ["Concave lens", "lens", -1],
  concaveMirror: ["Concave mirror", "mirror", -1],
  convexMirror: ["Convex mirror", "mirror", 1],
};

export default function Lens({ id }) {
  const [kind, setKind] = useState("convex");
  const [size, setSize] = useState(12); // The focal length without its sign
  const [far, setFar] = useState(30); // The distance of the candle
  const [tried, setTried] = useState({}); // For each kind the nearest and farthest place of the candle

  const [, type, sign] = KINDS[kind];
  const mirror = type === "mirror";
  const [f, u] = [sign * size, -far];
  const { v, m } = image(type, f, u);
  const spreads = kind === "concave" || kind === "convexMirror";
  const [near, wide] = tried[kind] || [far, far];
  const place = (to) => {
    setFar(to);
    setTried({ ...tried, [kind]: [Math.min(near, to), Math.max(wide, to)] });
  };
  const real = Number.isFinite(v) && (mirror ? v < 0 : v > 0);
  const what = !Number.isFinite(v) ? "None, the light comes out parallel" : `${real ? "Real" : "Virtual"}, ${m < 0 ? "upside down" : "upright"}`;

  return (
    <Bench
      id={id}
      stage={(
        <Stage label={`A candle in front of a ${KINDS[kind][0].toLowerCase()}`} ratio={0.54}>
          {(w, h) => {
            const c = view(w, h, [-EDGE, EDGE], [-9.5, 9.5], { pad: [8, 8, 10, 24] });
            const way = mirror ? -1 : 1; // Where the light goes afterwards
            const [ox, oy] = [c.X(0), c.Y(0)];
            // Two rays from the tip of the candle: one parallel to the axis, one through the middle
            const rays = [[TALL, HOT], [0, BLUE]].map(([start, color]) => {
              const slope = (mirror ? TALL : -TALL) / far - (Number.isFinite(v) ? start / v : 0); // So that it meets the tip of the image
              return { start, color, y: (x) => start + slope * x };
            });
            const bend = 26;
            const top = c.Y(8.6);
            const low = c.Y(-8.6);
            const inside = Math.abs(v) < EDGE;
            const tip = Math.max(-9.2, Math.min(9.2, m * TALL));
            return (
              <>
                <Line d={`M8 ${oy}H${w - 8}`} w={1.4} />
                {[["F", size], ["2F", 2 * size]].flatMap(([name, at]) => (mirror ? [-at * Math.sign(-f)] : [-at, at]).map((x) => <g key={name + x}><Dot x={c.X(x)} y={oy} r={3} color={LINE} /><Note x={c.X(x)} y={oy + 18} size={13} clear>{name}</Note></g>))}
                {mirror
                  ? <Line d={`M${ox + sign * bend} ${top}Q${ox - sign * bend} ${oy} ${ox + sign * bend} ${low}`} color={INK} w={3} />
                  : <path d={sign > 0 ? `M${ox} ${top}Q${ox + 22} ${oy} ${ox} ${low}Q${ox - 22} ${oy} ${ox} ${top}Z` : `M${ox - 12} ${top}H${ox + 12}Q${ox - 6} ${oy} ${ox + 12} ${low}H${ox - 12}Q${ox + 6} ${oy} ${ox - 12} ${top}Z`} fill="var(--accent-blue)" fillOpacity="0.16" stroke={INK} strokeWidth="1.8" />}
                {rays.map(({ start, color, y }) => (
                  <g key={color}>
                    <Line d={`M${c.X(u)} ${c.Y(TALL)}L${ox} ${c.Y(start)}L${c.X(way * EDGE)} ${c.Y(y(way * EDGE))}`} color={color} w={2} opacity="0.45" />
                    <Line d={`M${c.X(u)} ${c.Y(TALL)}L${ox} ${c.Y(start)}L${c.X(way * EDGE)} ${c.Y(y(way * EDGE))}`} color={color} w={2.4} className="lab-flow" />
                    {!real && Number.isFinite(v) && <Line d={`M${ox} ${c.Y(start)}L${c.X(v)} ${c.Y(m * TALL)}`} color={color} w={1.6} dash />}
                  </g>
                ))}
                {inside && <Arrow from={[c.X(v), oy]} to={[c.X(v), c.Y(tip)]} color={PURPLE} w={3} />}
                {inside && <Note x={c.X(v)} y={c.Y(tip) + (tip < 0 ? 18 : -9)} size={13} clear>image</Note>}
                {!inside && Number.isFinite(v) && <Note x={w / 2} y={h - 8} size={13}>The image is outside of the picture, at {num(v, 0)} cm</Note>}
                <Arrow from={[c.X(u), oy]} to={[c.X(u), c.Y(TALL)]} color={INK} w={3} />
                <Handle x={c.X(u)} y={c.Y(TALL)} onMove={(x) => place(snap(clamp(-c.back(x, 0)[0], 2, 45), 0.2))} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["Candle, u", `${num(u)} cm`], ["Image, v", Number.isFinite(v) ? `${num(v)} cm` : "far away"], ["Size, m", Number.isFinite(m) ? `${num(m, 2)} ×` : "–"], ["Image", what]]}
      controls={(
        <>
          <Choice name="On the bench" value={kind} set={setKind} options={Object.entries(KINDS).map(([key, [name]]) => [key, name])} />
          <Slider name="Distance of the candle" value={far} set={place} min={2} max={45} step={0.2} show={`${num(far)} cm`} />
          <Slider name="Focal length" value={size} set={setSize} min={8} max={20} show={`${num(f, 0)} cm`} />
        </>
      )}
      goals={[
        ["Make a real image that is exactly as large as the candle.", Math.abs(m + 1) < 0.025, "The candle is at $2f$, and so is the image. For a lens, $4f$ is the shortest distance between a candle and its real image."],
        ["Make an upright image that is 3 times as large.", Math.abs(m - 3) < 0.11, "The candle is inside the focal length, at $\\frac23f$. The image is virtual: no light really gets there."],
        ["Take a concave lens or a convex mirror and move the candle from 5 cm to 40 cm. Can the image ever be larger?", spreads && near <= 5 && wide >= 40, "Never. The image is always virtual, upright and smaller, and it stays between the focus and the middle."],
      ]}
      graph={(
        <Graph label="Place of the image for each place of the candle" x={[-45, 0]} y={[-60, 60]} xName="Candle, u in cm" yName="Image, v in cm">
          {(g) => {
            const curve = (a, b) => through(trace((x) => [x, clamp(image(type, f, x).v, -60, 60)], a, b, 80).filter(([, y]) => Math.abs(y) < 60).map(g.at));
            const jump = spreads ? null : -size;
            return (
              <>
                {jump === null ? <Line d={curve(-45, -0.2)} color={HOT} w={2.4} /> : <><Line d={curve(-45, jump - 0.4)} color={HOT} w={2.4} /><Line d={curve(jump + 0.4, -0.2)} color={HOT} w={2.4} /><Line d={`M${g.X(jump)} ${g.Y(-60)}V${g.Y(60)}`} dash w={1.5} /><Note x={g.X(jump) - 8} y={g.Y(-52)} at="end" size={13} clear>focus</Note></>}
                {Math.abs(v) <= 60 && <Dot x={g.X(u)} y={g.Y(v)} r={6} />}
              </>
            );
          }}
        </Graph>
      )}
      formula={mirror
        ? `$$\\frac1v=\\frac1f-\\frac1u=\\frac1{${f}}-\\frac1{${tex(u)}}\\qquad m=-\\frac vu=${tex(m, 2)}$$`
        : `$$\\frac1v=\\frac1f+\\frac1u=\\frac1{${f}}+\\frac1{${tex(u)}}\\qquad m=\\frac vu=${tex(m, 2)}$$`}
    />
  );
}
