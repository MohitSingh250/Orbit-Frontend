import { shortName } from "./syllabus";

const TURNS = 80; // Rounds in which every chapter moves towards the ones it is tied to

/** About how wide a text is in the small letters of the map. */
const textWidth = (text) => [...text].reduce((sum, letter) => sum + ("fijlrt- ".includes(letter) ? 4 : "mwMW".includes(letter) ? 11 : 7), 0);

/** About how wide the name under a planet is, once it is broken into lines. */
const nameWidth = (chapter, room) => {
  const lines = [];
  for (const word of shortName(chapter).split(" ")) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && textWidth(longer) <= room) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return Math.max(...lines.map(textWidth));
};

/**
 * The places of the chapters of one subject on a map: what comes first is on the left, or at the top when the steps would be too close.
 * `chapters` are in learning order. Gives `stops` [{ chapter, x, y, before, lines }], the `size` of the map and the `room` for each name.
 * `before` is everything that leads to a chapter; `lines` are the needs that no other need already covers.
 */
export function layoutChapters(chapters, width) {
  const stops = new Map();
  for (const chapter of chapters) {
    const needs = chapter.needs.filter((id) => stops.has(id));
    const before = new Set(needs.flatMap((id) => [id, ...stops.get(id).before]));
    const lines = needs.filter((id) => !needs.some((other) => stops.get(other).before.has(id)));
    stops.set(chapter.id, { chapter, before, lines, step: Math.max(0, ...needs.map((id) => stops.get(id).step + 1)) });
  }

  const all = [...stops.values()];
  const steps = [];
  for (const stop of all) (steps[stop.step] ||= []).push(stop);
  const near = new Map(all.map((stop) => [stop, [...stop.lines.map((id) => stops.get(id)), ...all.filter((other) => other.lines.includes(stop.chapter.id))]]));

  // Across the way every chapter goes where its neighbours are, and keeps its distance to the others of the same step.
  const along = (width - 92) / Math.max(1, steps.length - 1);
  const upright = along < 62;
  const most = Math.max(...steps.map((step) => step.length));
  const gapOf = (step) => (upright ? Math.min(136, width / Math.max(3, step.length)) : 90);
  const reach = ((most - 1) * (upright ? Math.min(136, width / most) : 90)) / 2; // How far the longest step goes to each side
  const spread = (step) => {
    step.sort((a, b) => a.at - b.at);
    const gap = gapOf(step);
    const long = (step.length - 1) * gap;
    const middle = step.reduce((sum, stop) => sum + stop.at, 0) / step.length;
    const start = Math.max(-reach, Math.min(middle - long / 2, reach - long));
    step.forEach((stop, i) => {
      stop.at = start + i * gap;
    });
  };
  for (const step of steps) step.forEach((stop, i) => { stop.at = (i - (step.length - 1) / 2) * gapOf(step); });
  for (let turn = 0; turn < TURNS; turn++) {
    for (const step of turn % 2 ? steps : [...steps].reverse()) {
      for (const stop of step) {
        const others = near.get(stop);
        if (others.length) stop.at = stop.at * 0.4 + (others.reduce((sum, other) => sum + other.at, 0) / others.length) * 0.6;
      }
      spread(step);
    }
  }

  // Names of two neighbouring steps that would touch go a little up and down.
  const room = Math.min(118, upright ? 88 : Math.max(82, along - 6));
  for (let turn = 0; turn < 3 && !upright; turn++) {
    for (const [i, step] of steps.entries()) for (const a of step) for (const b of steps[i + 1] || []) {
      const miss = 36 - Math.abs(a.at - b.at);
      if (miss <= 0 || (nameWidth(a.chapter, room) + nameWidth(b.chapter, room)) / 2 + 6 < along) continue;
      const push = ((a.at <= b.at ? -1 : 1) * miss) / 2;
      a.at += push;
      b.at -= push;
    }
  }

  const low = Math.min(...all.map((stop) => stop.at));
  const high = Math.max(...all.map((stop) => stop.at));
  let down = 34;
  for (const [i, step] of steps.entries()) {
    // On a phone a full row goes up and down, so that long names have room.
    const zigzag = upright && gapOf(step) < 100;
    step.forEach((stop, k) => {
      if (upright) Object.assign(stop, { x: width / 2 + stop.at - (low + high) / 2, y: down + (zigzag && k % 2 ? 50 : 0) });
      else Object.assign(stop, { x: 46 + i * along + (i && i < steps.length - 1 && along > 88 ? 9 * Math.sin((i + k) * 2.4) : 0), y: 30 + stop.at - low });
    });
    down += zigzag ? 146 : 98;
  }
  return { stops: all, upright, room, height: Math.round(upright ? down - 22 : 30 + high - low + 66) };
}

/** The line from one chapter to another. */
export const lineBetween = (from, to, upright) => {
  const half = upright ? (to.y - from.y) / 2 : (to.x - from.x) / 2;
  return upright ? `M${from.x} ${from.y}C${from.x} ${from.y + half} ${to.x} ${to.y - half} ${to.x} ${to.y}` : `M${from.x} ${from.y}C${from.x + half} ${from.y} ${to.x - half} ${to.y} ${to.x} ${to.y}`;
};
