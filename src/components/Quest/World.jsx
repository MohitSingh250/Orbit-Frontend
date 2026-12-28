import { useContext, useEffect, useMemo, useRef } from "react";
import { ThemeContext } from "../../context/ThemeContext";
import useFrame from "../../hooks/useFrame";
import useWidth from "../../hooks/useWidth";
import { lessMotion } from "../../utils/motion";
import { chance, makeWorld } from "../../utils/worlds";

const SHADES = 7;
const RING = 1.4; // The ring of levels, measured in worlds
const near = (value, target, step) => value + (target - value) * Math.min(1, step);
const smooth = (x) => x * x * (3 - 2 * x);
const hex = (text) => [1, 3, 5].map((at) => parseInt(text.trim().slice(at, at + 2), 16));

/** Turns places of a world to the viewer. The third number is how near a place is, from -1 to 1. */
function viewer(yaw, pitch, roll) {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)];
  return (x, y, z) => {
    const side = x * cy + z * sy;
    const deep = z * cy - x * sy;
    const up = y * cp - deep * sp;
    const close = y * sp + deep * cp;
    const grow = 1 / (1 - close * 0.17);
    return [(side * cr - up * sr) * grow, (up * cr + side * sr) * grow, close];
  };
}

/** One canvas with a world of dots, and everything that moves in it. */
function createView(canvas, count, assembled) {
  const paint = canvas.getContext("2d");
  const [from, now, screen] = [new Float32Array(count * 3), new Float32Array(count * 3), new Float32Array(count * 3)];
  const shade = new Uint8Array(count);
  const colour = { shown: null, target: null, ink: null, brand: null, gold: null, line: null };
  const mouse = { x: 0, y: 0, power: 0, inside: false, drag: null };
  const turn = { yaw: 0.6, speed: 0.16, lean: 0, tilt: [0.3, 0.2] };
  let world = null;
  let morph = assembled ? 9 : 0;
  let share = 0;
  let frames = 0;
  for (let i = 0; i < count * 3; i++) from[i] = (chance(i) - 0.5) * 5;

  const readColours = () => {
    const style = getComputedStyle(canvas);
    colour.target = hex(style.getPropertyValue("--world")); // Not `color`: that one can still be on its way to the new value
    colour.shown ||= colour.target;
    colour.ink = hex(style.getPropertyValue("--text-primary"));
    [colour.brand, colour.gold, colour.line] = ["--brand-orange", "--gold", "--text-tertiary"].map((name) => style.getPropertyValue(name));
  };

  const drawRing = (levels, front, time, cx, cy, size) => {
    const see = viewer(turn.yaw * 0.3, 0.3 + turn.lean * 0.4, 0.2);
    const place = (angle) => {
      const [x, y, z] = see(RING * Math.cos(angle), 0, RING * Math.sin(angle));
      return [cx + x * size, cy - y * size, z / RING];
    };
    paint.strokeStyle = colour.line;
    paint.globalAlpha = front ? 0.4 : 0.2;
    paint.lineWidth = 1;
    paint.beginPath();
    let pen = false;
    for (let k = 0; k <= 120; k++) {
      const [x, y, z] = place((k / 120) * 2 * Math.PI);
      if (z >= 0 !== front) pen = false;
      else if (pen) paint.lineTo(x, y);
      else {
        paint.moveTo(x, y);
        pen = true;
      }
    }
    paint.stroke();
    levels.forEach(({ gift, done, next }, i) => {
      const [x, y, z] = place((i / levels.length) * 2 * Math.PI);
      if (z >= 0 !== front) return;
      const grow = (size / 150) ** 0.5 * (1 + z * 0.25);
      const r = (next ? 5 : gift ? 4.6 : done ? 4 : 2.6) * grow;
      paint.globalAlpha = (done || next ? 1 : 0.65) * (front ? 1 : 0.6);
      paint.fillStyle = next ? colour.brand : gift ? colour.gold : done ? `rgb(${colour.shown.map(Math.round)})` : colour.line;
      paint.beginPath();
      if (gift) {
        paint.moveTo(x, y - r * 1.2);
        paint.lineTo(x + r, y);
        paint.lineTo(x, y + r * 1.2);
        paint.lineTo(x - r, y);
      } else paint.arc(x, y, r, 0, 2 * Math.PI);
      paint.fill();
      if (!next) return;
      const wave = (time * 0.5) % 1;
      paint.strokeStyle = colour.brand;
      paint.globalAlpha = 0.7 * (1 - wave);
      paint.lineWidth = 1.5;
      paint.beginPath();
      paint.arc(x, y, r + wave * 14 * grow, 0, 2 * Math.PI);
      paint.stroke();
    });
  };

  const draw = ({ shown, levels, live, target, time, passed, still }) => {
    if (world !== shown) {
      if (world) {
        from.set(now);
        morph = 0;
      }
      if (still || !world) turn.tilt = [...shown.tilt];
      world = shown;
    }
    if (still) morph = 9;
    if (!colour.target || still || frames % 14 === 0) readColours();
    frames += 1;

    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    const resized = canvas.width !== Math.round(width * sharp) || canvas.height !== Math.round(height * sharp);
    const recoloured = colour.shown.some((c, k) => Math.abs(c - colour.target[k]) > 1);
    // A world that nobody looks at keeps its last picture.
    if (!live && !still && frames > 2 && morph > 1.4 && !resized && !recoloured && Math.abs(share - target) < 0.002) return;
    if (!width || !height) return;
    if (resized) {
      canvas.width = Math.round(width * sharp);
      canvas.height = Math.round(height * sharp);
    }

    morph += passed;
    share = still ? target : near(share, target, passed * 2.5);
    colour.shown = still ? colour.target : colour.shown.map((c, k) => near(c, colour.target[k], passed * 5));
    turn.tilt = turn.tilt.map((v, k) => near(v, shown.tilt[k], passed * 3));
    mouse.power = near(mouse.power, mouse.inside && !mouse.drag ? 1 : 0, passed * 6);
    if (!mouse.drag) {
      turn.yaw += turn.speed * passed;
      turn.speed = near(turn.speed, 0.16, passed * 1.4);
      turn.lean = near(turn.lean, 0, passed * 1.4);
    }

    const size = Math.min(width / (levels ? 3.1 : 2.3), height / (levels ? 2.45 : 2.3));
    const [cx, cy] = [width / 2, height / 2];
    paint.setTransform(sharp, 0, 0, sharp, 0, 0);
    paint.clearRect(0, 0, width, height);
    if (levels) drawRing(levels, false, time, cx, cy, size);

    const see = viewer(turn.yaw, turn.tilt[0] + turn.lean, turn.tilt[1]);
    const reach = size * 0.42;
    for (let i = 0; i < count; i++) {
      let [x, y, z] = world.at(i, time);
      const k = Math.min(1, Math.max(0, (morph - chance(i, 3) * 0.45) / 0.95));
      if (k < 1) {
        const s = smooth(k);
        const out = 1 + 0.5 * Math.sin(Math.PI * k) * chance(i, 4);
        x = (from[i * 3] + (x - from[i * 3]) * s) * out;
        y = (from[i * 3 + 1] + (y - from[i * 3 + 1]) * s) * out;
        z = (from[i * 3 + 2] + (z - from[i * 3 + 2]) * s) * out;
      }
      now[i * 3] = x;
      now[i * 3 + 1] = y;
      now[i * 3 + 2] = z;
      let [px, py, pz] = i < world.facing ? [x, y, z] : see(x, y, z);
      if (world.bend && pz < 0) {
        const d = Math.hypot(px, py) || 0.001;
        const bent = (d + Math.sqrt(d * d + 4 * world.bend * world.bend * Math.min(1, -pz * 1.6))) / 2;
        px *= bent / d;
        py *= bent / d;
      }
      let [sx, sy] = [cx + px * size, cy - py * size];
      if (mouse.power > 0.02) {
        const [dx, dy] = [sx - mouse.x, sy - mouse.y];
        const d = Math.hypot(dx, dy);
        if (d < reach && d > 0.1) {
          const push = ((1 - d / reach) ** 2 * reach * 0.32 * mouse.power) / d;
          sx += dx * push;
          sy += dy * push;
        }
      }
      const depth = world.bend ? 0.62 + 0.3 * pz : Math.min(1, Math.max(0, (pz + 1) / 2));
      const lit = world.order[i] < share - 0.002;
      const dot = Math.min(2.1, Math.max(0.78, size * 0.0115)) * world.size[i] * (0.68 + 0.5 * depth) * (lit ? 1.25 : 1);
      screen[i * 3] = sx;
      screen[i * 3 + 1] = sy;
      screen[i * 3 + 2] = dot;
      shade[i] = Math.max(0, Math.min(SHADES - 1, Math.floor(depth * SHADES))) + (lit ? SHADES : 0);
    }
    // What is solved shines: its dots are nearer to the colour of the text.
    const colours = [0, 0.4].map((mix) => `rgb(${colour.shown.map((c, k) => Math.round(c + (colour.ink[k] - c) * mix))})`);
    for (let s = 0; s < SHADES * 2; s++) {
      const depth = (s % SHADES) / (SHADES - 1);
      paint.fillStyle = colours[s < SHADES ? 0 : 1];
      paint.globalAlpha = s < SHADES ? 0.18 + 0.56 * depth : 0.4 + 0.6 * depth;
      paint.beginPath();
      for (let i = 0; i < count; i++) {
        if (shade[i] !== s) continue;
        const [x, y, r] = [screen[i * 3], screen[i * 3 + 1], screen[i * 3 + 2]];
        paint.moveTo(x + r, y);
        paint.arc(x, y, r, 0, 6.2832);
      }
      paint.fill();
    }
    if (levels) drawRing(levels, true, time, cx, cy, size);
    paint.globalAlpha = 1;
  };

  return { draw, mouse, turn };
}

/**
 * A quest as a small world of dots. A new `kind` makes the dots fly and form the next world. `share` (0 to 1) is how much of it
 * shines. `levels` holds { gift, done, next } for a ring around it. The mouse turns it; without `live` it stands still.
 */
export default function World({ kind, color, share = 0, levels, count = 1150, live = true, className = "" }) {
  const canvas = useRef(null);
  const view = useRef(null);
  const { theme } = useContext(ThemeContext);
  const shown = useMemo(() => makeWorld(kind, count), [kind, count]);
  const big = Boolean(levels);
  useWidth(canvas); // Draws again after a change of size, also with less motion

  const draw = (frame) => {
    view.current ||= createView(canvas.current, count, !big);
    view.current.draw({ shown, levels, live, target: share, ...frame });
  };
  useFrame(canvas, draw);

  // With less motion nothing is drawn by itself, and the page gets its new colours only after this.
  const latest = useRef(draw);
  useEffect(() => {
    latest.current = draw;
  });
  useEffect(() => {
    if (!lessMotion()) return undefined;
    const frame = requestAnimationFrame(() => latest.current({ time: 0, passed: 0, still: true }));
    return () => cancelAnimationFrame(frame);
  }, [theme]);

  const spot = (e) => {
    const box = canvas.current.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    view.current.mouse.drag = spot(e);
  };
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const { mouse, turn } = view.current;
    const [x, y] = spot(e);
    if (mouse.drag) {
      const [dx, dy] = [x - mouse.drag[0], y - mouse.drag[1]];
      turn.yaw += dx * 0.009;
      turn.lean = Math.max(-0.9, Math.min(0.9, turn.lean + dy * 0.006));
      turn.speed = dx * 0.35;
      mouse.drag = [x, y];
    }
    Object.assign(mouse, { x, y, inside: true });
  };
  const letGo = () => {
    view.current.mouse.drag = null;
  };

  return (
    <canvas
      ref={canvas} aria-hidden="true" style={{ "--world": color }} className={`block ${big ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"} ${className}`}
      {...(big && { onPointerDown, onPointerMove, onPointerUp: letGo, onPointerCancel: letGo, onPointerLeave: () => { view.current.mouse.inside = false; } })}
    />
  );
}
