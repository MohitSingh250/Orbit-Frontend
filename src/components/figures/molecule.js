import { range } from "./math";

// Small molecules as balls: [atom, x, y].
export const MOLECULES = {
  H2: [["H", -6, 0], ["H", 6, 0]], O2: [["O", -8, 0], ["O", 8, 0]], N2: [["N", -8, 0], ["N", 8, 0]], Cl2: [["Cl", -10, 0], ["Cl", 10, 0]], F2: [["F", -8, 0], ["F", 8, 0]], I2: [["I", -11, 0], ["I", 11, 0]], Br2: [["Br", -10, 0], ["Br", 10, 0]],
  O3: [["O", 0, -6], ["O", -13, 5], ["O", 13, 5]], H2O: [["H", -11, 8], ["H", 11, 8], ["O", 0, -2]], CO2: [["O", -15, 0], ["O", 15, 0], ["C", 0, 0]], CO: [["O", 8, 0], ["C", -7, 0]], NO: [["O", 8, 0], ["N", -7, 0]], NO2: [["O", -13, 6], ["O", 13, 6], ["N", 0, -4]],
  CH4: [["H", 0, -13], ["H", -12, 5], ["H", 12, 5], ["H", 0, 13], ["C", 0, 0]], NH3: [["H", -12, 6], ["H", 12, 6], ["H", 0, 12], ["N", 0, -2]], SO2: [["O", -14, 6], ["O", 14, 6], ["S", 0, -4]], SO3: [["O", 0, -14], ["O", -13, 8], ["O", 13, 8], ["S", 0, 0]],
  HCl: [["H", -11, 0], ["Cl", 5, 0]], HI: [["H", -12, 0], ["I", 5, 0]], HF: [["H", -10, 0], ["F", 5, 0]], PCl5: [["Cl", 0, -17], ["Cl", 0, 17], ["Cl", -17, -4], ["Cl", 17, -4], ["Cl", 0, 5], ["P", 0, 0]], PCl3: [["Cl", -15, 7], ["Cl", 15, 7], ["Cl", 0, 14], ["P", 0, -2]],
  N2O4: [["O", -20, -11], ["O", -20, 11], ["O", 20, -11], ["O", 20, 11], ["N", -9, 0], ["N", 9, 0]], A: [["A", 0, 0]], B: [["B", 0, 0]], AB: [["A", -8, 0], ["B", 8, 0]],
};

const VALENCE = { C: 4, N: 3, O: 2, S: 2, P: 3, B: 3, F: 1, Cl: 1, Br: 1, I: 1 };
const LOW = "₀₁₂₃₄₅₆₇₈₉";
/** Groups that are written the other way round when their bond comes from the right. */
const TURNED = { CH3: "H3C", CHO: "OHC", COOH: "HOOC", CN: "NC", NO2: "O2N", NH2: "H2N", OH: "HO", SH: "HS", OCH3: "H3CO", CH2OH: "HOH2C", MgBr: "BrMg", COCl: "ClOC", CONH2: "H2NOC", SO3H: "HO3S", NHCOCH3: "H3COCHN", OCOCH3: "H3COCO", COCH3: "H3COC", COOCH3: "H3COOC", COOC2H5: "H5C2OOC", CH2: "H2C", "NH3+": "+H3N", "COO-": "-OOC", "N2+": "+N2", "O-": "-O", C2H5: "H5C2", OC2H5: "H5C2O", ONa: "NaO", COONa: "NaOOC", CH2Br: "BrH2C", CH2Cl: "ClH2C", NH: "HN", CCl3: "Cl3C", CF3: "F3C" };
const pretty = (words) => words.replace(/\d/g, (n) => LOW[n]).replace(/\+/g, "⁺").replace(/-/g, "⁻");

/**
 * Reads a molecule that is written as in SMILES and lays it out on paper with bonds of the length 1.
 * Extra signs: "[CHO]" is a group with its own words, "^" and "_" are bonds towards the reader and away, "\" takes the other
 * turn (cis), "!" and "*" after an atom colour it. Gives atoms { words, left, x, y, mark } and bonds [from, to, order, centre of its ring].
 */
export function layout(text, ends = true, turn = 0) {
  const atoms = []; const bonds = []; const open = {}; const stack = [];
  let last = null; let order = 1; let bent = false;
  const join = (a, b, n) => bonds.push([a, b, n]);
  for (const [token, group, plain] of text.matchAll(/\[([^\]]+)\]|(Cl|Br|[BCNOPSFIcnos])|[=#()^_\\!*\d.-]/g)) {
    if (group || plain) {
      const soft = plain && plain === plain.toLowerCase();
      atoms.push({ name: group ?? (soft ? plain.toUpperCase() : plain), group: Boolean(group), soft, bent, near: [] });
      const me = atoms.length - 1;
      if (last !== null) join(last, me, order === 1 && soft && atoms[last].soft ? 1.5 : order);
      last = me; order = 1; bent = false;
    } else if (token === "=") order = 2; else if (token === "#") order = 3; else if (token === "^") order = "wedge"; else if (token === "_") order = "dash"; else if (token === "\\") bent = true;
    else if (token === "(") stack.push(last); else if (token === ")") last = stack.pop();
    else if (token === "!") atoms[last].mark = "hot"; else if (token === "*") atoms[last].mark = "good"; else if (token === ".") last = null;
    else if (/\d/.test(token)) { if (token in open) { const [a, n] = open[token]; join(a, last, order !== 1 ? order : n !== 1 ? n : atoms[a].soft && atoms[last].soft ? 1.5 : 1); delete open[token]; } else open[token] = [last, order]; order = 1; }
  }
  bonds.forEach(([a, b]) => { atoms[a].near.push(b); atoms[b].near.push(a); });

  // The smallest ring through each bond
  const rings = [];
  bonds.forEach(([a, b]) => {
    const from = { [a]: null }; const queue = [a];
    while (queue.length && !(b in from)) { const v = queue.shift(); atoms[v].near.forEach((w) => { if (!(w in from) && !(v === a && w === b)) { from[w] = v; queue.push(w); } }); }
    if (!(b in from)) return;
    const ring = []; for (let v = b; v !== null; v = from[v]) ring.push(v);
    const key = [...ring].sort((p, q) => p - q).join();
    if (!rings.some((other) => other.key === key)) rings.push({ key, ring });
  });
  const inRing = (i) => rings.filter(({ ring }) => ring.includes(i));
  const weight = (i, from, seen = new Set([from])) => { if (seen.has(i)) return 0; seen.add(i); return 1 + atoms[i].near.reduce((sum, j) => sum + weight(j, i, seen), 0); };

  const done = (i) => atoms[i].x !== undefined;
  const put = (i, x, y) => { if (!done(i)) Object.assign(atoms[i], { x, y }); };
  const queue = [];
  /** Puts a ring down when the places of two of its neighbours, or of one atom and the direction to the middle, are known. */
  const lay = (one, a, dir) => {
    const { ring } = one; const n = ring.length; const R = 0.5 / Math.sin(Math.PI / n); const at = ring.indexOf(a);
    const fixed = ring.map((i, k) => k).filter((k) => done(ring[k]) && done(ring[(k + 1) % n]));
    let cx; let cy; let start; let turn = 1;
    if (fixed.length) {
      const k = fixed[0]; const [p, q] = [atoms[ring[k]], atoms[ring[(k + 1) % n]]];
      const h = Math.sqrt(Math.max(0, R * R - 0.25)); const [mx, my, nx, ny] = [(p.x + q.x) / 2, (p.y + q.y) / 2, -(q.y - p.y), q.x - p.x];
      const crowd = (s) => atoms.filter((o) => o.x !== undefined && o !== p && o !== q && Math.hypot(o.x - mx - s * nx * h, o.y - my - s * ny * h) < R * 1.02).length;
      const side = crowd(1) <= crowd(-1) ? 1 : -1;
      [cx, cy] = [mx + side * nx * h, my + side * ny * h];
      start = Math.atan2(p.y - cy, p.x - cx); turn = side;
      ring.forEach((_, j) => { const m = (j - k + n) % n; const angle = start + turn * (m * 2 * Math.PI) / n; put(ring[j], cx + R * Math.cos(angle), cy + R * Math.sin(angle)); });
    } else {
      [cx, cy] = [atoms[a].x + R * Math.cos(dir), atoms[a].y + R * Math.sin(dir)];
      ring.forEach((_, j) => { const m = (j - at + n) % n; const angle = dir + Math.PI + (m * 2 * Math.PI) / n; put(ring[j], cx + R * Math.cos(angle), cy + R * Math.sin(angle)); });
    }
    Object.assign(one, { cx, cy });
    ring.forEach((i) => queue.push(i));
    rings.filter((other) => other.cx === undefined && other.ring.filter(done).length > 1).forEach((other) => lay(other, other.ring.find(done), 0));
  };

  range(atoms.length).forEach((first) => {
    if (done(first)) return;
    const right = Math.max(...atoms.map((a) => a.x ?? -3));
    put(first, right + 3, 0); atoms[first].heading = 1;
    const home = inRing(first)[0];
    if (home) lay(home, first, 0); else queue.push(first);
    while (queue.length) {
      const i = queue.shift(); const me = atoms[i];
      const known = me.near.filter(done); const fresh = me.near.filter((j) => !done(j)).sort((p, q) => weight(q, i) - weight(p, i));
      if (!fresh.length) continue;
      const taken = known.map((j) => Math.atan2(atoms[j].y - me.y, atoms[j].x - me.x));
      const free = [];
      const chain = bonds.filter(([a, b]) => a === i || b === i); const straight = chain.some(([, , n]) => n === 3) || (chain.length === 2 && chain.filter(([, , n]) => n === 2).length > 1);
      if (known.length > 1) {
        const [sx, sy] = [taken.reduce((s, a) => s + Math.cos(a), 0), taken.reduce((s, a) => s + Math.sin(a), 0)];
        const out = Math.atan2(-sy, -sx);
        free.push(...(fresh.length === 1 ? [out] : [out - Math.PI / 6, out + Math.PI / 6]));
        if (me.heading === undefined) me.heading = Math.cos(out) < -0.2 ? -1 : 1;
      } else if (!known.length) {
        free.push(...{ 1: [-Math.PI / 6], 2: [-Math.PI / 6, (-5 * Math.PI) / 6], 3: [-Math.PI / 6, (-5 * Math.PI) / 6, Math.PI / 2], 4: [0, Math.PI, Math.PI / 2, -Math.PI / 2] }[Math.min(4, fresh.length)]);
      } else {
        const on = taken[0] + Math.PI;
        free.push(...(straight ? [on] : fresh.length > 2 ? [on, on + Math.PI / 2, on - Math.PI / 2] : [on + Math.PI / 3, on - Math.PI / 3]));
        if (!straight) free.sort((p, q) => (fresh.length > 2 ? 0 : (Math.cos(q) - Math.cos(p)) * (me.heading ?? 1) + (Math.abs(Math.cos(q) - Math.cos(p)) < 0.01 ? Math.sin(p) - Math.sin(q) : 0)));
      }
      fresh.forEach((j, n) => {
        const dir = (atoms[j].bent ? free[(n + 1) % free.length] : free[n]) ?? 0;
        put(j, me.x + Math.cos(dir), me.y + Math.sin(dir)); atoms[j].heading = known.length > 1 && fresh.length > 1 ? me.heading : me.heading ?? 1;
        const ring = inRing(j).find((one) => one.cx === undefined);
        if (ring) lay(ring, j, dir); else queue.push(j);
      });
    }
  });

  if (turn) { const [c, q] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]; [...atoms.map((a) => [a, "x", "y"]), ...rings.map((r) => [r, "cx", "cy"])].forEach(([one, x, y]) => { [one[x], one[y]] = [one[x] * c - one[y] * q, one[x] * q + one[y] * c]; }); }
  const [left, wide] = [Math.min(...atoms.map((a) => a.x)), Math.max(...atoms.map((a) => a.x))]; const [top, low] = [Math.min(...atoms.map((a) => a.y)), Math.max(...atoms.map((a) => a.y))];
  const [mx, my] = [(left + wide) / 2, (top + low) / 2];
  return {
    w: wide - left, h: low - top,
    atoms: atoms.map((a, i) => {
      const used = bonds.reduce((sum, [p, q, n]) => sum + (p === i || q === i ? (typeof n === "number" ? n : 1) : 0), 0);
      const free = a.group ? 0 : Math.max(0, Math.round((VALENCE[a.name] ?? 0) - used));
      const bare = a.name === "C" && !a.group;
      const words = a.group ? a.name : bare ? (ends && a.near.length < 2 ? (free === 4 ? "CH4" : free ? `CH${free > 1 ? free : ""}` : "C") : "") : a.name + (free ? `H${free > 1 ? free : ""}` : "");
      const side = a.near.reduce((sum, j) => sum + atoms[j].x - a.x, 0); const rise = a.near.reduce((sum, j) => sum + atoms[j].y - a.y, 0);
      // The H of an NH inside a chain stands above or below the N, beside it there is no room
      if (!a.group && !bare && free === 1 && a.near.length === 2 && Math.abs(side) < 0.6 && Math.abs(rise) > 0.5) return { x: a.x - mx, y: a.y - my, mark: a.mark, letter: a.name, words: a.name, over: rise > 0 ? -1 : 1 };
      const turned = side > 0.3 && words.length > 1;
      return { x: a.x - mx, y: a.y - my, mark: a.mark, left: turned, letter: (a.group ? /^[A-Z][a-z]?/.exec(a.name)?.[0] : a.name) ?? words, words: pretty(turned ? TURNED[words] ?? (free && !a.group ? `H${free > 1 ? free : ""}${a.name}` : words) : words) };
    }),
    bonds: bonds.map(([a, b, n]) => { const home = rings.find(({ ring }) => ring.includes(a) && ring.includes(b)); return [a, b, n, home && [home.cx - mx, home.cy - my]]; }),
    rings: rings.filter(({ ring }) => ring.every((i) => atoms[i].soft)).map(({ cx, cy, ring }) => [cx - mx, cy - my, ring.length]),
  };
}
/** The energy between the given places, with soft hills and valleys: [[x, energy], …]. */
export const hill = (points) => (x) => {
  const i = Math.max(1, points.findIndex(([p]) => p >= x)); const [[a, u], [b, v]] = [points[i - 1], points[i]];
  return x <= a ? u : u + (v - u) * (0.5 - 0.5 * Math.cos((Math.PI * (x - a)) / (b - a)));
};

/** The real colours of a few substances, where a question is about them. */
export const TINTS = { yellow: "#d9b400", violet: "#9a5fc0", blue: "#4a86c5", green: "#4b9b6a", brown: "#a0602f" };

/** How far a structure reaches to the left, right, top and bottom of its middle, words included. */
export function extent(of, k = 26, size = 14, ends = true) {
  if (of.startsWith("~")) { const half = (of.length - 1) * size * 0.3; return [half, half, size / 2, size / 2]; }
  const { atoms } = layout(of, ends); const half = size * 0.36; const far = [0, 0, 0, 0];
  atoms.forEach(({ x, y, words, left }) => { const n = words.length * size * 0.66; far[0] = Math.max(far[0], -x * k + (words ? (left ? n - half : half) : 1)); far[1] = Math.max(far[1], x * k + (words ? (left ? half : n - half) : 1)); far[2] = Math.max(far[2], -y * k + (words ? size / 2 : 1)); far[3] = Math.max(far[3], y * k + (words ? size / 2 : 1)); });
  return far;
}
