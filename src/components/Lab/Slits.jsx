import { useId, useState } from "react";
import { num, snap, tex, view } from "../../utils/lab";
import { Line, Note } from "../figures/kit";
import { HOT, INK, LINE, clamp, range, through, trace } from "../figures/math";
import { Bench, Handle, Slider, Stage } from "./parts";
import { lightColor, slits } from "./science";

const HALF = 8; // mm of the screen above and below the middle
const BLUE = "var(--accent-blue)";
const FIRST = slits(600, 0.5, 1).width;

export default function Slits({ id }) {
  const name = useId();
  const [nm, setNm] = useState(600);
  const [gap, setGap] = useState(0.5);
  const [far, setFar] = useState(1);
  const [film, setFilm] = useState(0);
  const [y, setY] = useState(0.5);
  const { width, shift, waves, light } = slits(nm, gap, far, film);
  const at = waves(y);
  const color = lightColor(nm);
  const order = Math.abs(at);
  const near = (part) => Math.abs((order % 1) - part);
  const word = near(0) < 0.06 || near(1) < 0.06 ? "bright" : near(0.5) < 0.06 ? "dark" : "in between";

  return (
    <Bench
      id={id}
      stage={(
        <Stage label="Light goes through two slits to a screen" ratio={0.62} low={280} high={450}>
          {(w, h) => {
            const v = view(w, h, [0, 1], [-HALF, HALF], { pad: [20, 118, 16, 16] });
            const [wall, screen] = [v.X(0) + 34, v.X(1)];
            const middle = v.Y(0);
            const open = 12 + gap * 34;
            const [one, two] = [middle - open, middle + open];
            const point = v.Y(y);
            const bright = clamp(v.Y(shift), 0, h);
            return (
              <>
                <defs>
                  <linearGradient id={name} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={v.Y(shift)} y2={v.Y(shift - width)} spreadMethod="repeat">
                    {range(9).map((i) => <stop key={i} offset={i / 8} stopColor={color} stopOpacity={Math.cos((Math.PI * i) / 8) ** 2} />)}
                  </linearGradient>
                  <clipPath id={`${name}-right`}><rect x={wall + 3} y="0" width={Math.max(0, screen - wall - 3)} height={h} /></clipPath>
                </defs>
                {[one, two].map((from) => range(9).map((i) => <circle key={`${from}-${i}`} cx={wall} cy={from} r={14 + i * 22} stroke={color} strokeWidth="1.2" opacity={0.42 - i * 0.042} clipPath={`url(#${name}-right)`} className="lab-wave" style={{ "--turn": i }} />))}
                <Line d={`M12 ${middle}H${screen}`} dash w={1.3} />
                <Line d={`M${wall} 12V${one - 5}M${wall} ${one + 5}V${two - 5}M${wall} ${two + 5}V${h - 12}`} color={INK} w={4} />
                {film > 0 && <rect x={wall + 4} y={one - 10} width={3 + film * 1.6} height="20" rx="2" fill={BLUE} fillOpacity="0.55" />}
                <Line d={`M${wall} ${one}L${screen} ${point}`} color={HOT} w={2.2} className="lab-flow" />
                <Line d={`M${wall} ${two}L${screen} ${point}`} color={BLUE} w={2.2} className="lab-flow" />
                <rect x={screen} y="12" width="40" height={h - 24} fill="#000" />
                <rect x={screen} y="12" width="40" height={h - 24} fill={`url(#${name})`} />
                <Line d={through(trace((s) => [screen + 50 + 42 * light(s), v.Y(s)], -HALF, HALF, 260))} color={INK} w={1.6} />
                <Line d={`M${screen + 40} ${bright}h8`} w={3} color={HOT} />
                <Note x={wall + 8} y={h - 16} at="start" size={12.5} clear>two slits, {num(gap, 2)} mm apart</Note>
                <Note x={screen - 8} y={24} at="end" size={12.5} clear>screen, {num(far)} m away</Note>
                <Line d={`M${screen} ${point}h40`} color={INK} w={1.5} />
                <Handle x={screen} y={point} onMove={(_, py) => setY(snap(clamp(v.back(0, py)[1], -HALF, HALF), 0.05))} />
              </>
            );
          }}
        </Stage>
      )}
      values={[["Your point", `${num(y, 2)} mm`], ["Path difference", `${num(at, 2)} λ`], ["It is", word], ["Fringe width", `${num(width, 2)} mm`]]}
      controls={(
        <>
          <Slider name="Wavelength" value={nm} set={setNm} min={400} max={700} step={10} show={`${nm} nm`} />
          <Slider name="Between the slits" value={gap} set={setGap} min={0.2} max={1} step={0.05} show={`${num(gap, 2)} mm`} />
          <Slider name="To the screen" value={far} set={setFar} min={0.5} max={2} step={0.1} show={`${num(far)} m`} />
          <Slider name="Film over the upper slit, n = 1.5" value={film} set={setFilm} min={0} max={6} step={0.1} show={film ? `${num(film)} µm` : "none"} />
          <Slider name="Your point on the screen" value={y} set={setY} min={-HALF} max={HALF} step={0.05} show={`${num(y, 2)} mm`} />
        </>
      )}
      goals={[
        ["Without a film, put your point on the second dark line from the middle.", film === 0 && Math.abs(order - 1.5) < 0.045, "The path difference is $1.5\\lambda$ there, so $y=\\dfrac{3\\lambda D}{2d}$. The first dark line is at $0.5\\lambda$."],
        ["Make the lines twice as far apart as at the start.", Math.abs(width / FIRST - 2) < 0.03, "$\\beta=\\dfrac{\\lambda D}{d}$: twice the distance or half the gap. The colour alone cannot do it, visible light goes only up to about 700 nm."],
        ["Lay a film over the slit so that the middle line moves by exactly 3 fringes.", film > 0 && Math.abs(shift / width - 3) < 0.04, "$(n-1)t=3\\lambda$. Now change the distance to the screen: the shift is still 3 fringes, because $D$ and $d$ do not matter for this."],
      ]}
      formula={`$$\\beta=\\frac{\\lambda D}{d}=\\frac{${nm}\\times10^{-9}\\times${tex(far)}}{${tex(gap, 2)}\\times10^{-3}}=${tex(width, 2)}\\text{ mm}\\qquad \\Delta=\\frac{yd}{D}${film ? "-(n-1)t" : ""}=${tex(at, 2)}\\,\\lambda$$`}
    />
  );
}
