export const EDGE = 176; // The ring where no answer is right
const CORE = 40; // The ring where every answer is right; dots need the room
const TURNS = 60;

export const distanceOf = (accuracy) => EDGE - (EDGE - CORE) * Math.min(1, Math.max(0, accuracy / 100));
const sizeOf = (attempts) => Math.min(14, 4 + Math.sqrt(attempts) * 1.7);

/**
 * Places topics on a target: the more answers are right, the closer to the middle. `groups` holds [subject, topics], and every
 * subject has its own part of the circle. A topic is [name, { attempts, correct, accuracy }]. Topics that would touch move apart along their ring.
 */
export function layoutTarget(groups) {
  const all = groups.reduce((sum, [, topics]) => sum + topics.length + 2, 0);
  let begin = -Math.PI / 2;
  return groups.flatMap(([subject, topics]) => {
    const wide = ((topics.length + 2) / all) * 2 * Math.PI;
    const [from, to] = [begin, begin + wide];
    begin = to;
    const dots = topics.map(([name, stats], i) => ({
      name, subject, stats, size: sizeOf(stats.attempts), far: distanceOf(stats.accuracy), angle: from + (wide * (((i * 0.618034) % 1) * 0.86 + 0.07)),
    }));
    for (let turn = 0; turn < TURNS; turn++) {
      for (const a of dots) {
        for (const b of dots) {
          if (a === b) continue;
          const gap = Math.hypot(a.far * Math.cos(a.angle) - b.far * Math.cos(b.angle), a.far * Math.sin(a.angle) - b.far * Math.sin(b.angle));
          const miss = a.size + b.size + 5 - gap;
          if (miss > 0) a.angle += (Math.sign(a.angle - b.angle) || 1) * (miss / 2 / a.far);
        }
        const rim = (a.size + 3) / a.far;
        if (groups.length > 1) a.angle = Math.min(to - rim, Math.max(from + rim, a.angle));
      }
    }
    return dots.map((dot) => ({ ...dot, x: dot.far * Math.cos(dot.angle), y: dot.far * Math.sin(dot.angle) }));
  });
}

/** The lines between the subjects, as [x, y] at the edge. */
export function borders(groups) {
  const all = groups.reduce((sum, [, topics]) => sum + topics.length + 2, 0);
  let angle = -Math.PI / 2;
  return groups.length < 2 ? [] : groups.map(([subject, topics]) => {
    const line = { subject, x: Math.cos(angle), y: Math.sin(angle) };
    angle += ((topics.length + 2) / all) * 2 * Math.PI;
    return line;
  });
}
