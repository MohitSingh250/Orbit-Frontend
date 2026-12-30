/**
 * A ring of stones in real time, without a library. Every stone stands for lost marks, and every reason is a part of the ring.
 * The stones are cut from one ring, so they fit back into their places. The chosen part turns to the list and bursts open.
 */

import { chance, JOINT } from "./drawn";

const TAU = Math.PI * 2;
const [MID, HALF, HIGH, EDGE] = [1, 0.165, 0.088, 0.011]; // Middle radius of the ring, half its width, half its height, rounding of a stone
const TILT = 0.93; // How far the eye stands above the ring, in radians
const LENS = 0.4;
const REST = 25; // Seconds after which a ring that nobody touches stands still
const CAPS = "/space/mistakes-caps.webp"; // Photos of a lit ball for stone and metal, one below the other

// ---- small helpers for vectors and matrices (column by column, as WebGL wants them)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const times = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const place = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const turnZ = (a) => new Float32Array([Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const spin = ([x, y, z], a) => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const t = 1 - c;
  return new Float32Array([t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1]);
};
const lookFrom = (eye) => {
  const z = unit(eye);
  const x = unit(cross(Math.abs(z[2]) > 0.98 ? [0, 1, 0] : [0, 0, 1], z));
  const y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, 0, 0, -Math.hypot(...eye), 1]);
};
const noise2 = (x, y, seed) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [f, g] = [x - i, y - j].map((v) => v * v * (3 - 2 * v));
  const at = (a, b) => chance(a * 17.13 + b * 57.71 + seed * 91.7);
  return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g - 0.5;
};

// ---- the stones
/** Steps along one side of a stone, close together where the edge is rounded. */
const steps = (half, count) => {
  const [e, inner] = [EDGE / half, []];
  for (let i = 0; i <= count; i++) inner.push(-1 + e + ((2 - 2 * e) * i) / count);
  return [-1, -1 + e * 0.45, ...inner, 1 - e * 0.45, 1];
};
/** The line of a break, the same for the two stones beside it. */
const breakLine = (seed, y, z) => 0.034 * noise2(y * 9 + 3, z * 9, seed) + 0.02 * noise2(y * 26, z * 26 + 7, seed + 0.5) + 0.05 * noise2(y * 3.2, 2, seed + 0.25);

/** One stone, or with `rough` 0 a clean piece of metal. `left` and `right` are the numbers of its two breaks. */
function stone(half, left, right, out, rough = 1) {
  const grid = [steps(half[0], 3), steps(half[1], 9), steps(half[2], 5)];
  const [ids, first] = [new Map(), out.vertex.length / 7];
  const [points, normals, kinds] = [[], [], []];
  const point = (u) => {
    const key = u.map((v) => Math.round(v * 1e4)).join();
    if (!ids.has(key)) {
      const p = u.map((v, i) => v * half[i]);
      const core = p.map((v, i) => Math.min(half[i] - EDGE, Math.max(EDGE - half[i], v)));
      const way = unit(sub(p, core));
      const [x, y, z] = core.map((v, i) => v + way[i] * EDGE);
      const share = x / half[0] / 2 + 0.5;
      const angle = (x + rough * (breakLine(left, y, z) * (1 - share) + breakLine(right, y, z) * share)) / MID;
      const r = MID + y + rough * 0.008 * noise2(y * 20, z * 20 + x * 20, left + 3);
      ids.set(key, points.length);
      points.push([r * Math.cos(angle) - MID, r * Math.sin(angle), z + rough * 0.007 * noise2(x * 24, y * 16, left + 9)]);
      normals.push([0, 0, 0]);
      kinds.push(rough && Math.abs(way[0]) > 0.75 ? 1 : 0);
    }
    return ids.get(key);
  };
  for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) {
    for (const side of [-1, 1]) {
      for (let i = 0; i + 1 < grid[a].length; i++) {
        for (let j = 0; j + 1 < grid[b].length; j++) {
          const corner = (p, q) => {
            const u = [0, 0, 0];
            u[a] = grid[a][i + p];
            u[b] = grid[b][j + q];
            u[c] = side;
            return point(u);
          };
          const quad = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
          if (side > 0) quad.reverse(); // The bend to a ring turns every face over
          for (const face of [[quad[0], quad[1], quad[2]], [quad[0], quad[2], quad[3]]]) {
            const n = cross(sub(points[face[1]], points[face[0]]), sub(points[face[2]], points[face[0]]));
            for (const id of face) {
              normals[id] = normals[id].map((v, k) => v + n[k]);
              out.index.push(first + id);
            }
          }
        }
      }
    }
  }
  points.forEach((p, i) => out.vertex.push(...p, ...unit(normals[i]), kinds[i]));
}

/** The bed of the ring: two rails with an empty floor between them. */
function bed(out) {
  const first = out.index.length;
  const [i0, i1, o1, o0] = [MID - HALF - 0.052, MID - HALF - 0.016, MID + HALF + 0.016, MID + HALF + 0.052];
  const [top, floor, low, e] = [-0.02, -0.104, -0.15, 0.007];
  const line = [[i1, floor], [i1, top - e], [i1 - e, top], [i0 + e, top], [i0, top - e], [i0, low + e], [i0 + e, low], [o0 - e, low], [o0, low + e], [o0, top - e], [o0 - e, top], [o1 + e, top], [o1, top - e], [o1, floor], [i1, floor]];
  const rounds = 220;
  for (let k = 0; k + 1 < line.length; k++) {
    const [a, b] = [line[k], line[k + 1]];
    const n = unit([-(b[1] - a[1]), 0, b[0] - a[0]]);
    const face = [-n[0], -n[2]];
    const base = out.vertex.length / 7;
    for (let i = 0; i <= rounds; i++) {
      const t = (i / rounds) * TAU;
      for (const [r, z] of [a, b]) out.vertex.push(r * Math.cos(t), r * Math.sin(t), z, face[0] * Math.cos(t), face[0] * Math.sin(t), face[1], k === line.length - 2 ? 1 : 0);
      if (i < rounds) out.index.push(base + i * 2, base + i * 2 + 1, base + i * 2 + 2, base + i * 2 + 1, base + i * 2 + 3, base + i * 2 + 2);
    }
  }
  return [first, out.index.length - first];
}

// ---- the programs of the graphics card
const NOISE = `
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

const SOLID = [`#version 300 es
layout(location=0) in vec3 aAt; layout(location=1) in vec3 aNormal; layout(location=2) in float aKind;
uniform mat4 uEye, uModel, uLamp; out vec3 vAt, vNormal, vWorld, vShade; out float vKind;
void main() { vec4 w = uModel * vec4(aAt, 1.); vAt = aAt; vNormal = aNormal; vKind = aKind; vWorld = w.xyz; vec4 s = uLamp * w; vShade = s.xyz * .5 + .5; gl_Position = uEye * w; }`, `#version 300 es
precision highp float; precision highp sampler2DArray; precision highp sampler2DShadow;
in vec3 vAt, vNormal, vWorld, vShade; in float vKind; out vec4 color;
uniform mat4 uModel, uView; uniform sampler2DArray uCaps; uniform sampler2DShadow uShadow; uniform vec3 uFrom;
uniform float uHot, uNear, uSeed, uClosed, uSeam, uDull; uniform int uPart; uniform vec4 uFire[4]; uniform vec4 uParts[8]; uniform int uCount;
${NOISE}
float fbm(vec3 p) { return noise(p) * .55 + noise(p * 2.13 + 7.) * .3 + noise(p * 4.7 + 3.) * .15; }
float height(vec3 p) {
  if (uPart == 1) return noise(vec3(length(p.xy) * 210., 1., 1.)) * .28;
  if (uPart == 2) return fbm(p * 60.) * .06;
  float skin = noise(vec3(length(p.xy + vec2(1., 0.)) * 92., 3., 1.)) * .20 + fbm(p * 58. + uSeed) * .34;
  return mix(skin, fbm(p * 44. + uSeed) * 1.25, vKind);
}
vec3 cap(float layer, vec3 n, vec3 v) { vec3 x = normalize(vec3(v.z, 0., -v.x)), y = cross(v, x); vec2 uv = vec2(dot(x, n), dot(y, n)) * .485 + .5; return pow(texture(uCaps, vec3(uv.x, 1. - uv.y, layer)).rgb, vec3(2.2)); }
float shade() { float s = 0.; float a = hash(gl_FragCoord.xyy) * 6.28; mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a));
  for (int i = 0; i < 9; i++) { vec2 o = m * vec2(float(i % 3) - 1., float(i / 3) - 1.) * .0022; s += texture(uShadow, vec3(vShade.xy + o, vShade.z - .0035)); } return s / 9.; }
void main() {
  vec3 n = normalize(vNormal);
  float e = .0024, h = height(vAt); vec3 slope = vec3(height(vAt + vec3(e, 0, 0)) - h, height(vAt + vec3(0, e, 0)) - h, height(vAt + vec3(0, 0, e)) - h) / e;
  n = normalize(n - (slope - dot(slope, n) * n) * (uPart == 0 ? .010 : .004));
  vec3 world = normalize(mat3(uModel) * n), eye = normalize(mat3(uView) * world), v = normalize(uFrom - vWorld); v = normalize(mat3(uView) * v);
  vec3 c; float sun = shade(); float fire = 0.;
  if (uPart == 0) {
    float spots = fbm(vAt * 17. + uSeed * 3.);
    vec3 cold = mix(cap(0., eye, v) * (.46 + .52 * spots), cap(1., eye, v) * (.30 + .58 * spots), vKind * .75);
    vec3 warm = mix(cap(2., eye, v) * (.90 + .46 * spots) + vec3(.05, .012, 0.), cap(3., eye, v) * (.62 + .62 * spots), vKind);
    c = mix(cold * (1. + uNear * .35) * mix(1., .40, uDull), warm, uHot);
    c = mix(c, c * vec3(1.02, .86, .7), uSeam);
    c *= mix(1., mix(.45, 1., smoothstep(-.16, .02, vWorld.z)), uClosed);
  } else {
    c = cap(4., eye, v) * (uPart == 2 ? 1.5 : .8);
    float a = atan(vWorld.y, vWorld.x);
    if (uPart == 1) for (int i = 0; i < uCount; i++) {
      float s = mod(a - uParts[i].x + 6.2831853 * 2., 6.2831853) / uParts[i].y;
      if (s > uParts[i].z) continue;
      float slot = fract(s) - .5; fire = uParts[i].w;
      if (vKind > .5) { vec2 q = vec2(abs(slot) * uParts[i].y, abs(length(vWorld.xy) - 1.)); vec2 d = vec2(uParts[i].y * .5 - .008, .158) - q; float inside = min(d.x, d.y);
        c = mix(vec3(.030, .027, .025), vec3(.0065, .006, .0055), smoothstep(-.002, .004, inside));
        float line = exp(-pow(inside / .0045, 2.)), warm = exp(-max(inside, 0.) / .016) * step(0., inside);
        c += (vec3(1., .33, .05) * line * .85 + vec3(1., .20, .02) * warm * .22 + vec3(.9, .16, .015) * .035) * fire * (.7 + .5 * noise(vec3(vWorld.xy * 14., 2.))); c += vec3(.05, .046, .042) * line * (1. - fire); }
      break;
    }
  }
  c *= mix(uPart == 0 ? .40 : .5, 1., sun);
  if (uPart == 0) c += vec3(1., .56, .16) * uSeam * smoothstep(.02, .5, vKind) * 1.1;
  // light that the glowing stones throw on what is near them
  for (int i = 0; i < 4; i++) { vec3 l = uFire[i].xyz - vWorld; float d = length(l); c += (uPart == 0 ? vec3(.62, .17, .03) : vec3(.34, .085, .012)) * uFire[i].w * (1. - .8 * uHot) * max(0., dot(world, l / d) * .75 + .25) / (1. + pow(d / .30, 2.)); }
  color = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`];

const DARK = [`#version 300 es
layout(location=0) in vec3 aAt; uniform mat4 uModel, uLamp; void main() { gl_Position = uLamp * uModel * vec4(aAt, 1.); }`, `#version 300 es
precision mediump float; void main() {}`];

/** Soft light around the glowing stones, and the dust between them. On a light page the light needs a body to be seen. */
const GLOW = [`#version 300 es
layout(location=0) in vec4 aAt; layout(location=1) in vec2 aTone; uniform mat4 uEye; uniform float uScale; out vec2 vTone;
void main() { gl_Position = uEye * vec4(aAt.xyz, 1.); gl_PointSize = aAt.w * uScale / gl_Position.w; vTone = aTone; }`, `#version 300 es
precision mediump float; in vec2 vTone; uniform float uLight; out vec4 color;
void main() { vec2 p = gl_PointCoord * 2. - 1.; float d = dot(p, p); if (d > 1.) discard;
  if (vTone.x < .5) { float a = pow(1. - sqrt(d), 2.2) * vTone.y; color = vec4(vec3(1., .43, .12) * a, a * uLight); }
  else { float light = clamp(.62 - p.x * .5 - p.y * .6, .2, 1.); vec3 c = mix(vec3(.66, .62, .57), vec3(1., .58, .24), vTone.x - 1.) * light; float a = vTone.y * smoothstep(1., .6, d); color = vec4(c * a, a); } }`];

/** The thin orbit outside of every reason that is not chosen. */
const ORBIT = [`#version 300 es
layout(location=0) in vec2 aAt; uniform mat4 uEye; uniform vec4 uLine; out float vT;
void main() { float a = uLine.x + aAt.x * uLine.y, r = uLine.z + aAt.y * uLine.w; vT = aAt.x; gl_Position = uEye * vec4(r * cos(a), r * sin(a), 0., 1.); }`, `#version 300 es
precision mediump float; in float vT; uniform vec4 uTone; out vec4 color;
void main() { float a = uTone.a * smoothstep(0., .02, vT) * smoothstep(1., .98, vT); color = vec4(uTone.rgb * a, a); }`];

function program(gl, [vertex, fragment]) {
  const p = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const at = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p, i);
    at[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
  }
  return [p, at];
}

/**
 * Draws the ring into `host` and gives back its handles, or null when the browser cannot do it.
 * `middle()` is the place of the ring and its size: { x, y, radius } in CSS pixels. `face()` is the side the chosen part turns to:
 * 0 is right, -PI / 2 is down. `onMove(places)` tells for every part where its name can stand, and answers true while the names still move.
 */
export default function makeRing(host, { still, middle, face, onMove, onLost }) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const [solid, S] = program(gl, SOLID);
  const [dark, D] = program(gl, DARK);
  const [glow, G] = program(gl, GLOW);
  const [orbit, O] = program(gl, ORBIT);
  host.prepend(canvas);

  const buffer = (kind, data) => {
    const made = gl.createBuffer();
    gl.bindBuffer(kind, made);
    if (data) gl.bufferData(kind, data, gl.STATIC_DRAW);
    return made;
  };
  const fields = (stride, list) => list.forEach(([size, offset], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride, offset);
  });
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  const points = buffer(gl.ARRAY_BUFFER);
  fields(28, [[3, 0], [3, 12], [1, 24]]);
  buffer(gl.ELEMENT_ARRAY_BUFFER);
  const dots = gl.createVertexArray();
  gl.bindVertexArray(dots);
  const dotData = buffer(gl.ARRAY_BUFFER);
  fields(24, [[4, 0], [2, 16]]);
  const lines = gl.createVertexArray();
  gl.bindVertexArray(lines);
  buffer(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: 81 }, (_, i) => [i / 80, -0.5, i / 80, 0.5]).flat()));
  fields(0, [[2, 0]]);

  // ---- the places of the ring. Every place has its own stone, and an empty one has it at the size 0.
  let [slots, parts, step, joint, floor] = [[], [], 0, null, null];

  /** Cuts a ring into `total` stones. */
  function cut(total) {
    const mesh = { vertex: [], index: [] };
    joint = [0, 0];
    stone([JOINT * 0.31, HALF + 0.062, 0.052], 0, 0, mesh, 0); // A clamp of metal over both rails
    joint[1] = mesh.index.length;
    floor = bed(mesh);
    slots = Array.from({ length: total }, (_, n) => {
      const first = mesh.index.length;
      stone([(step * MID * 0.985) / 2, HALF, HIGH], n, n + 1, mesh);
      return {
        first, size: mesh.index.length - first, seed: chance(n) * 40, beat: chance(n + 560) * TAU, wait: clock + (n / total) * 0.35,
        axis: unit([0.35 + chance(n + 210), chance(n + 280) * 1.1 - 0.55, (chance(n + 350) - 0.5) * 0.7]),
        now: null, goal: null, open: 0, speed: 0, hot: 0, near: 0, grow: 0,
      };
    });
    gl.bindVertexArray(shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.vertex), gl.STATIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.index), gl.STATIC_DRAW);
  }

  /** Where the stones of one part fly to: far apart in the middle of the part, close at its ends. */
  function burst(own, g) {
    const count = own.length;
    const reach = Math.min(0.56, 0.2 + 0.028 * count);
    const list = own.map((s, i) => {
      const n = slots.indexOf(s);
      const swell = Math.sin((Math.PI * (i + 0.5)) / count) ** 0.75;
      const far = (i * 0.618034 + chance(g + 5) * 0.5) % 1;
      return Object.assign(s.goal, {
        out: 0.05 + reach * swell * (0.22 + 0.78 * far), up: (chance(n + 70) - 0.4) * 0.26 * swell, along: 0,
        roll: (0.35 + 0.75 * chance(n + 420)) * swell * (0.35 + 0.65 * far) * (chance(n + 490) < 0.5 ? -1 : 1),
      });
    });
    // They push each other away until each can be counted. A stone is long towards the middle and narrow along the ring.
    const [long, slim] = [0.37, 0.185];
    for (let round = 0; round < 160; round++) {
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const [a, b] = [list[i], list[j]];
          const free = Math.min(1, (a.out + b.out) / 0.55); // Beside the ring they still stand close
          const x = (a.out - b.out) / long;
          const y = ((a.angle - b.angle) * (MID + (a.out + b.out) / 2) + a.along - b.along) / slim;
          const gap = Math.hypot(x, y) || 0.01;
          if (gap >= free) continue;
          const push = ((free - gap) / gap) * 0.12;
          for (const [s, k] of [[a, 1], [b, -1]]) {
            s.out = Math.min(reach + 0.07, Math.max(0.03, s.out + k * x * push * long));
            s.along += k * y * push * slim;
          }
        }
      }
    }
    return { reach, far: Math.max(0.12, ...list.map((s) => s.out)) };
  }

  /** `groups`: [{ id, stones, slots, dull, on }] in the order round the ring. Only a part that is `on` can be chosen. */
  function set(groups) {
    const same = groups.length === parts.length && groups.every((g, i) => g.id === parts[i].id);
    const wanted = groups.map((g) => g.slots);
    const count = () => wanted.reduce((sum, n) => sum + n, 0);
    // One question more or less is no reason to cut the ring again. Free places go to the smallest part, missing ones come from the emptiest.
    const keep = same && slots.length - count() < 6 && groups.reduce((sum, g) => sum + g.stones, 0) <= slots.length;
    while (keep && count() < slots.length) wanted[wanted.indexOf(Math.min(...wanted))] += 1;
    while (keep && count() > slots.length) {
      const free = wanted.map((n, i) => n - groups[i].stones);
      wanted[free.indexOf(Math.max(...free))] -= 1;
    }
    if (!keep) {
      step = (TAU - JOINT * groups.length) / count();
      cut(count());
    }
    let [angle, n] = [0, 0];
    const old = parts;
    parts = groups.map((g, i) => {
      const [start, first] = [angle, n + Math.floor((wanted[i] - g.stones) / 2)];
      const own = [];
      for (let k = 0; k < wanted[i]; k++, n++) {
        const s = slots[n];
        const full = n >= first && n < first + g.stones;
        s.goal = { ...(s.goal || { out: 0.05, along: 0, up: 0, roll: 0 }), angle: start + (k + 0.5) * step, dull: g.dull ? 1 : 0, full: full ? 1 : 0 };
        s.group = i;
        if (full) own.push(s);
      }
      angle += wanted[i] * step + JOINT;
      const before = keep ? old[i] : { start, span: wanted[i] * step, open: 0, speed: 0, hot: 0, near: 0 };
      return { ...before, ...burst(own, i), id: g.id, on: g.on, slots: wanted[i], goal: { start, span: wanted[i] * step } };
    });
    for (const s of slots) s.now ??= { ...s.goal };
  }

  // The lamp stands where it stood when the photos of the ball were made: up, left and a little in front.
  const SHADE = 1400;
  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADE, SHADE);
  for (const [key, value] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
  const shadow = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const lamp = lookFrom([-0.62 * 6, -0.12 * 6, 0.78 * 6]);
  const box = new Float32Array([1 / 2.1, 0, 0, 0, 0, 1 / 2.1, 0, 0, 0, 0, -2 / 9, 0, 0, 0, -1.33, 1]);
  const lampMatrix = times(box, lamp);

  const colours = gl.createTexture();
  let ready = false;
  const picture = new Image();
  picture.onload = () => {
    if (!alive) return;
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, colours);
    const size = picture.width;
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, size, size, picture.height / size, 0, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    ready = true;
    stir();
  };
  picture.onerror = () => alive && onLost();
  picture.src = CAPS;

  let want = {};
  let held = false;
  let toss = null; // A stone on its way from the middle to a reason
  let [turn, goal, pull, side] = [0, 0, 0, face()];
  let [frame, last, clock, alive, seen] = [0, 0, 0, true, true];
  let idle = 0; // Seconds since somebody touched the ring
  let [frames, spent, quality] = [0, 0, 1]; // A slow graphics card gets fewer pixels
  let eye = new Float32Array(16);
  let view = new Float32Array(16);
  let from = [0, 0, 1];

  const size = () => {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return null;
    const sharp = Math.min(2, window.devicePixelRatio || 1) * quality;
    if (canvas.width !== Math.round(w * sharp) || canvas.height !== Math.round(h * sharp)) {
      canvas.width = Math.round(w * sharp);
      canvas.height = Math.round(h * sharp);
    }
    const { x, y, radius } = middle();
    const far = h / 2 / (radius * Math.tan(LENS / 2));
    from = [0, -far * Math.cos(TILT), far * Math.sin(TILT)];
    view = lookFrom(from);
    const f = 1 / Math.tan(LENS / 2);
    const [near, end] = [far - 3, far + 3];
    const lens = new Float32Array([f / (w / h), 0, 0, 0, 0, f, 0, 0, -((x / w) * 2 - 1), (y / h) * 2 - 1, (end + near) / (near - end), -1, 0, 0, (2 * end * near) / (near - end), 0]);
    eye = times(lens, view);
    return [w, h, sharp, radius];
  };
  const onScreen = ([x, y, z], w, h) => {
    const at = (r) => eye[r] * x + eye[4 + r] * y + eye[8 + r] * z + eye[12 + r];
    const q = at(3);
    return [(at(0) / q / 2 + 0.5) * w, (0.5 - at(1) / q / 2) * h];
  };
  /** Where the orbit line and the name of a part are. */
  const wayOut = (p) => MID + HALF + 0.08 + p.far * 0.36;

  function draw(now) {
    frame = 0;
    if (!alive || !seen) return;
    const gap = now - (last || now);
    const dt = Math.min(0.04, gap / 1000);
    last = now;
    idle += dt;
    const moving = !still && idle < REST;
    if (moving) clock += dt;
    if (gap && gap < 400) {
      spent += gap;
      if (++frames === 40) {
        if (spent / frames > 36 && quality > 0.45) quality *= 0.7;
        frames = spent = 0;
      }
    }
    const screen = size();
    if (!screen || !parts.length) return;
    const [w, h, sharp, radius] = screen;

    // Everything runs to where it wants to be like on a spring.
    let busy = moving;
    const ease = (speed) => (still ? 1 : 1 - Math.exp(-speed * dt));
    const run = (o, target, hot, near) => {
      if (still) o.open = target;
      else {
        o.speed += ((target - o.open) * 90 - o.speed * 15) * dt;
        o.open += o.speed * dt;
      }
      o.hot += (hot - o.hot) * ease(want.sorting ? 12 : 6);
      o.near += (near - o.near) * ease(10);
    };
    if (!held) turn += (goal - turn) * ease(5.5);
    if (Math.abs(goal - turn) > 0.0005) busy = true;
    for (const p of parts) {
      const [chosen, near] = [want.chosen === p.id, want.near === p.id];
      p.to = [want.sorting ? (near ? 0.55 : 0.3) : chosen ? (want.mend ? 0 : 1) : near ? 0.52 : 0.4, want.sorting ? (near ? 0.9 : 0) : chosen ? (want.mend ? 0.86 : 1) : 0, near ? 1 : 0];
      run(p, ...p.to);
      for (const key of ["start", "span"]) p[key] += (p.goal[key] - p[key]) * ease(7);
    }
    for (const s of slots) {
      run(s, ...parts[s.group].to);
      for (const key in s.now) s.now[key] += (s.goal[key] - s.now[key]) * ease(7);
      if (still || clock > s.wait) s.grow += (s.goal.full - s.grow) * ease(9);
    }
    const sway = still ? 0 : Math.sin(clock * 0.35) * 0.012;
    const ring = turnZ(turn + sway);

    const stones = slots.filter((s) => s.grow > 0.01);
    for (const s of stones) {
      const [o, k] = [s.open, s.grow];
      const { angle, out, along, up, roll } = s.now;
      const wave = still ? 0 : Math.sin(clock * 0.9 + s.beat) * Math.min(1, Math.max(0, o) * 1.4);
      const move = times(times(turnZ(angle), place(MID + out * o, along * o, up * o + wave * 0.007)), spin(s.axis, roll * o + wave * 0.035));
      s.model = times(ring, k > 0.995 ? move : times(move, new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1])));
    }

    // A sorted question flies as one more stone from the middle to its reason.
    let flying = null;
    const aim = toss && parts.find((p) => p.id === toss.id);
    if (aim) {
      toss.t += dt / 0.7;
      const t = Math.min(1, toss.t);
      const a = aim.start + aim.span / 2 + turn + sway;
      const r = (MID + 0.05) * (1 - (1 - t) ** 2);
      const k = Math.min(1, t * 5) * (t > 0.86 ? (1 - t) / 0.14 : 1);
      const grow = new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1]);
      flying = times(times(times(place(r * Math.cos(a), r * Math.sin(a), 0.62 * Math.sin(Math.PI * t) + 0.05), turnZ(a)), spin(unit([0.3, 1, 0.2]), t * 7)), grow);
      if (t >= 1 || still) toss = null;
      busy = true;
    }

    // First the shadows
    gl.bindVertexArray(shape);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadow);
    gl.viewport(0, 0, SHADE, SHADE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(dark);
    gl.uniformMatrix4fv(D.uLamp, false, lampMatrix);
    const cast = (model, [first, count]) => {
      gl.uniformMatrix4fv(D.uModel, false, model);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, first * 4);
    };
    const joints = parts.map((p) => times(ring, times(turnZ(p.start - JOINT / 2), place(MID, 0, -0.045))));
    for (const s of stones) cast(s.model, [s.first, s.size]);
    for (const m of joints) cast(m, joint);

    // Then the ring itself
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const bright = parts.reduce((best, p) => (p.hot > best.hot ? p : best), parts[0]);
    const fires = [-0.36, -0.12, 0.12, 0.36].flatMap((share) => {
      const a = bright.start + bright.span / 2 + turn + sway + share * bright.span;
      const r = MID + 0.1 + bright.reach * 0.3 * bright.open * (1 - Math.abs(share));
      return [r * Math.cos(a), r * Math.sin(a), 0.03, bright.hot * (0.35 + 0.65 * Math.min(1, bright.open)) * Math.min(1, 0.4 + bright.span / step / 16)];
    });
    const lights = (amount) => stones.filter((s) => s.hot > 0.02).flatMap((s) => [s.model[12], s.model[13], s.model[14], 0.62, 0, 0.085 * amount * s.hot * s.grow * (0.3 + 0.7 * Math.min(1, s.open))]);
    const paint = (list) => {
      if (!list.length) return;
      gl.useProgram(glow);
      gl.bindVertexArray(dots);
      gl.bindBuffer(gl.ARRAY_BUFFER, dotData);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.DYNAMIC_DRAW);
      gl.uniformMatrix4fv(G.uEye, false, eye);
      gl.uniform1f(G.uScale, (h * sharp) / 2 / Math.tan(LENS / 2));
      gl.uniform1f(G.uLight, want.light ? 0.9 : 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.drawArrays(gl.POINTS, 0, list.length / 6);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    };
    gl.disable(gl.DEPTH_TEST);
    paint(lights(want.light ? 1.6 : 1));
    gl.useProgram(orbit);
    gl.bindVertexArray(lines);
    gl.uniformMatrix4fv(O.uEye, false, eye);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const p of parts) {
      const tone = want.light ? 0.62 - 0.35 * p.near : 0.42 + 0.35 * p.near;
      gl.uniform4f(O.uLine, p.start + turn + sway, p.span, wayOut(p), 1.3 / radius);
      gl.uniform4f(O.uTone, tone, tone * 0.97, tone * 0.93, (1 - p.hot) * 0.9);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 162);
    }
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);

    if (ready) {
      gl.useProgram(solid);
      gl.bindVertexArray(shape);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, colours);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.uniform1i(S.uCaps, 0);
      gl.uniform1i(S.uShadow, 1);
      gl.uniformMatrix4fv(S.uEye, false, eye);
      gl.uniformMatrix4fv(S.uView, false, view);
      gl.uniformMatrix4fv(S.uLamp, false, lampMatrix);
      gl.uniform3fv(S.uFrom, from);
      gl.uniform4fv(S.uFire, fires);
      gl.uniform1i(S.uCount, parts.length);
      gl.uniform4fv(S.uParts, parts.flatMap((p) => [p.start + turn + sway, step, p.span / step, p.hot]));
      const solidPart = (part, model, [first, count], { hot = 0, near = 0, closed = 0, seam = 0, dull = 0, seed = 0 } = {}) => {
        gl.uniform1i(S.uPart, part);
        for (const [key, value] of [[S.uHot, hot], [S.uNear, near], [S.uClosed, closed], [S.uSeam, seam], [S.uDull, dull], [S.uSeed, seed]]) gl.uniform1f(key, value);
        gl.uniformMatrix4fv(S.uModel, false, model);
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, first * 4);
      };
      solidPart(1, place(0, 0, 0), floor);
      for (const m of joints) solidPart(2, m, joint);
      for (const s of stones) {
        solidPart(0, s.model, [s.first, s.size], {
          hot: s.hot, near: s.near, seed: s.seed, dull: s.now.dull,
          closed: Math.max(0, 1 - s.open * (s.now.out / 0.12)), seam: s.hot * Math.max(0, 1 - Math.abs(s.open) * 5),
        });
      }
      if (flying) solidPart(0, flying, [slots[2].first, slots[2].size], { hot: 0.9, seed: slots[2].seed });
      // Dust of the break, only around the chosen part
      const dust = [];
      const p = bright;
      const many = stones.filter((s) => parts[s.group] === p).length;
      if (p.hot > 0.05 && many) {
        for (let i = 0; i < 4 * many + 10; i++) {
          const t = chance(i + 900);
          const swell = Math.sin(Math.PI * t) ** 0.8;
          const a = p.start + turn + sway + t * p.span;
          const r = MID + HALF * 0.6 + (0.1 + p.reach * 1.2 * swell * chance(i + 1100) ** 0.8) * p.open;
          dust.push(r * Math.cos(a), r * Math.sin(a), (chance(i + 1300) - 0.45) * 0.5 * swell * p.open, 0.008 + 0.022 * chance(i + 1500) ** 3, 1 + (chance(i + 1700) < 0.6 ? p.hot : 0.1), Math.max(0, Math.min(1, p.open * 1.4 - 0.4)) * (0.35 + 0.65 * chance(i + 1900)));
        }
      }
      paint(dust);
      gl.disable(gl.DEPTH_TEST);
      if (!want.light) paint(lights(0.3));
    }

    const naming = onMove(parts.map((p) => {
      const a = p.start + p.span / 2 + turn + sway;
      const r = wayOut(p) + (want.sorting ? 0.08 : 0.03);
      const [x, y] = onScreen([r * Math.cos(a), r * Math.sin(a), 0.15 * Math.max(0, Math.sin(a))], w, h); // Above the stones on the far side
      return { id: p.id, x, y, side: Math.cos(a), up: Math.sin(a) };
    }), w, h);
    if (busy || naming) wake();
    else last = 0;
  }
  function wake() {
    if (!frame && alive) frame = requestAnimationFrame(draw);
  }
  /** Somebody does something with the ring. */
  function stir() {
    idle = 0;
    wake();
  }

  /** The angle on the ring under a point of the canvas, and how far from the middle it is. */
  const under = (x, y) => {
    const h = canvas.clientHeight;
    const { x: cx, y: cy } = middle();
    const f = 1 / Math.tan(LENS / 2);
    const ray = [((x - cx) / h) * 2 / f, ((cy - y) / h) * 2 / f, -1];
    const to = [0, 1, 2].map((i) => view[i * 4] * ray[0] + view[i * 4 + 1] * ray[1] + view[i * 4 + 2] * ray[2]);
    const t = -from[2] / to[2];
    const p = [from[0] + to[0] * t, from[1] + to[1] * t];
    return { angle: Math.atan2(p[1], p[0]), far: Math.hypot(...p) };
  };
  /** An angle between -PI and PI. */
  const near0 = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  /** Turns a part to the list, on the shorter way. */
  const faceTo = (id) => {
    const p = parts.find((q) => q.id === id);
    if (p) goal = turn + near0(side - p.goal.start - p.goal.span / 2 - turn);
  };

  const watcher = new ResizeObserver(() => {
    if (face() !== side) {
      side = face();
      faceTo(want.chosen);
    }
    wake();
  });
  watcher.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    last = 0;
    if (seen) wake();
  });
  sight.observe(canvas);
  canvas.addEventListener("webglcontextlost", () => alive && onLost());

  return {
    /** The ring follows: { groups, chosen, near, sorting, mend, light, toss }. `groups` is a text, so that the same ones are not built twice. */
    show(next) {
      const before = want;
      want = next;
      const first = !parts.length;
      if (next.groups !== before.groups) set(JSON.parse(next.groups));
      if (next.groups !== before.groups || next.chosen !== before.chosen) faceTo(next.chosen);
      if (first) turn = goal;
      if (next.toss && next.toss !== before.toss) toss = { id: next.toss.reason, t: 0 };
      if (Object.keys(next).some((key) => next[key] !== before[key])) stir();
    },
    partAt(x, y) {
      const { angle, far } = under(x, y);
      if (far < MID - HALF - 0.08 || far > MID + HALF + 0.75) return null;
      const p = parts.find((q) => (((angle - turn - q.start) % TAU) + TAU) % TAU < q.span);
      return p?.on && far < MID + HALF + 0.12 + p.reach * 0.8 * Math.max(0.2, p.open) ? p.id : null;
    },
    /** Turning by hand: `hold` starts, `drag` follows the finger, `drop` tells which part is nearest to the list then, `back` turns to the chosen one again. */
    hold(x, y) {
      pull = under(x, y).angle - turn;
    },
    drag(x, y) {
      held = true;
      turn += near0(under(x, y).angle - pull - turn);
      goal = turn;
      stir();
    },
    drop() {
      held = false;
      const away = (p) => Math.abs(near0(side - turn - p.start - p.span / 2)) - p.span / 2;
      const [p] = parts.filter((q) => q.on).sort((a, b) => away(a) - away(b));
      stir();
      return p?.id;
    },
    back() {
      held = false;
      faceTo(want.chosen);
      stir();
    },
    stop() {
      alive = false;
      cancelAnimationFrame(frame);
      watcher.disconnect();
      sight.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}
