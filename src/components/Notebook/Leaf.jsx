import { useLayoutEffect, useRef } from "react";

const STRIPS = 11;
const LAG = 0.42; // how much later the paper at the spine follows the outer edge
const RAD = Math.PI / 180;
const strips = Array.from({ length: STRIPS }, (_, i) => i);

const smooth = (t) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};
/** The angle of a strip when the page is turned by `p`, from 0 to 1. */
const angle = (p, i) => 180 * smooth(p * (1 + LAG) - LAG * (1 - (i + 0.5) / STRIPS));
/** Light from the upper left. 1 is the light on a page that lies flat. */
const light = (a) => (0.62 * Math.sin(a * RAD) + 0.78 * Math.cos(a * RAD)) / 0.78;
const veil = (l) => (l >= 1 ? `rgba(255,246,235,${((l - 1) * 0.2).toFixed(3)})` : `rgba(8,6,5,${Math.min(0.72, (1 - l) * 0.62).toFixed(3)})`);

/** A page that is being turned: narrow strips, each a little steeper than the one before, so that the paper bends. `draw` gets the function that shows it at a moment from 0 to 1. */
export default function Leaf({ front, back, draw }) {
  const leaf = useRef(null);
  const shadow = useRef(null);

  useLayoutEffect(() => {
    const width = leaf.current.offsetWidth / STRIPS;
    draw.current = (p) => {
      let [x, z] = [0, 0];
      strips.forEach((i) => {
        const [before, now, after] = [i ? angle(p, i - 1) : angle(p, 0), angle(p, i), angle(p, Math.min(STRIPS - 1, i + 1))];
        const strip = leaf.current.children[i];
        strip.style.transform = `translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${(-now).toFixed(2)}deg)`;
        const [a, b] = [(now + before) / 2, (now + after) / 2];
        strip.children[0].lastChild.style.background = `linear-gradient(90deg, ${veil(light(a))}, ${veil(light(b))})`;
        strip.children[1].lastChild.style.background = `linear-gradient(270deg, ${veil(-light(a))}, ${veil(-light(b))})`;
        x += Math.cos(now * RAD) * width;
        z += Math.sin(now * RAD) * width;
      });
      shadow.current.style.setProperty("--edge", `${x.toFixed(1)}px`);
      shadow.current.style.setProperty("--high", `${z.toFixed(1)}px`);
    };
    return () => {
      draw.current = null;
    };
  }, [draw]);

  return (
    <div className="nb-turning" aria-hidden="true" inert>
      <div ref={shadow} className="nb-shadow"><i /><i /></div>
      <div ref={leaf} className="nb-leaf">
        {strips.map((i) => (
          <div key={i} className="nb-strip" style={{ width: `${100 / STRIPS}%` }} data-last={i === STRIPS - 1 || undefined}>
            <div className="nb-face"><div className="nb-print nb-print-right" style={{ width: `${STRIPS * 100}%`, left: `${-i * 100}%` }}>{front}</div><i /></div>
            <div className="nb-face nb-back"><div className="nb-print nb-print-left" style={{ width: `${STRIPS * 100}%`, left: `${-(STRIPS - 1 - i) * 100}%` }}>{back}</div><i /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
