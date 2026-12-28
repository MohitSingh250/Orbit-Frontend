import { useEffect, useRef } from "react";
import useFrame from "../../hooks/useFrame";
import useWidth from "../../hooks/useWidth";
import { clamp, range } from "../figures/math";

const LIFE = 4.8; // seconds from the chimney until nothing is left of a puff
/** How thick the smoke is: `strands` that turn around each other, each made of `puffs`. */
const SMOKE = {
  upcoming: { strands: 2, puffs: 96, alpha: 0.15, sway: 1 },
  live: { strands: 3, puffs: 104, alpha: 0.15, sway: 1.35 },
  ended: { strands: 1, puffs: 84, alpha: 0.12, sway: 0.75 },
};

/** A soft round puff in one colour, drawn once and then copied. */
function puff(colour) {
  const image = document.createElement("canvas");
  image.width = 64;
  image.height = 64;
  const pen = image.getContext("2d");
  const light = pen.createRadialGradient(32, 32, 0, 32, 32, 32);
  light.addColorStop(0, `rgba(${colour}, 1)`);
  light.addColorStop(0.45, `rgba(${colour}, 0.42)`);
  light.addColorStop(1, `rgba(${colour}, 0)`);
  pen.fillStyle = light;
  pen.fillRect(0, 0, 64, 64);
  return image;
}

/**
 * The smoke of the contest lamp. It leaves the chimney as thin strands that bend, get wider and are gone at the top.
 * A mouse that passes by blows it to the side.
 */
export default function LampSmoke({ phase }) {
  const canvas = useRef(null);
  const colours = useRef(null);
  const air = useRef({ gust: 0, wind: 0 });
  const width = useWidth(canvas);

  useEffect(() => {
    const room = canvas.current.closest("section");
    if (!room) return undefined;
    const blow = (e) => {
      if (e.pointerType === "mouse") air.current.gust = clamp(air.current.gust + e.movementX * 0.012, -1, 1);
    };
    room.addEventListener("pointermove", blow, { passive: true });
    return () => room.removeEventListener("pointermove", blow);
  }, []);

  useFrame(canvas, ({ time, passed, still }) => {
    if (!width || !canvas.current) return; // Not measured yet, or already gone
    const height = canvas.current.clientHeight;
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.current.width !== Math.round(width * sharp) || canvas.current.height !== Math.round(height * sharp)) {
      canvas.current.width = Math.round(width * sharp);
      canvas.current.height = Math.round(height * sharp);
    }
    colours.current ??= { grey: puff("222, 214, 204"), warm: puff("255, 186, 122") };
    air.current.gust *= Math.exp(-1.6 * passed);
    air.current.wind += (air.current.gust - air.current.wind) * Math.min(1, passed * 2.6);

    const { strands, puffs, alpha, sway } = SMOKE[phase];
    const now = still ? 40 : time;
    const pen = canvas.current.getContext("2d");
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.clearRect(0, 0, width, height);
    range(strands).forEach((strand) => range(puffs).forEach((i) => {
      const age = (now / LIFE + i / puffs + strand * 0.37) % 1;
      const born = now - age * LIFE;
      if (born < 0) return; // The first smoke has to rise too
      // Every puff keeps the bend it got at the chimney, so the bends travel up with the smoke.
      const bend = Math.sin(born * 2.3 + strand * 1.1) + 0.5 * Math.sin(born * 4.1 + strand * 2.3 + 1) + 0.4 * Math.sin(now * 0.5 + age * 3);
      const x = width / 2 + width * (bend * sway * 0.095 * age ** 1.1 + air.current.wind * 0.42 * age ** 1.5 + 0.05 * age);
      const y = height * (1 - 0.93 * age ** 0.9);
      const size = height * (0.038 + 0.13 * age);
      const strength = Math.min(1, age * 16) * (1 - age) ** 1.7;
      pen.globalAlpha = alpha * strength;
      pen.drawImage(colours.current.grey, x - size, y - size, size * 2, size * 2);
      if (age < 0.24 && phase !== "ended") {
        pen.globalAlpha = alpha * strength * (1 - age / 0.24) * 0.9;
        pen.drawImage(colours.current.warm, x - size, y - size, size * 2, size * 2);
      }
    }));
  });

  return <canvas ref={canvas} data-phase={phase} className="lamp-smoke" />;
}
