const HEAD = 46; // Above the first row of a region
const ROW = 158; // Height of one row of levels
const TOP = 52; // From the top of a row to the middle of its levels
const columnsFor = (width) => (width >= 900 ? 7 : width >= 660 ? 5 : width >= 460 ? 4 : width >= 290 ? 3 : 2);

/** Rows of nearly the same length, so nine levels become five and four. */
function inRows(levels, columns) {
  const each = Math.ceil(levels.length / Math.ceil(levels.length / columns));
  return Array.from({ length: Math.ceil(levels.length / each) }, (_, i) => levels.slice(i * each, (i + 1) * each));
}

/**
 * The places of all levels on a map that is `width` pixels wide. The way runs to the right, turns and comes back to the left.
 * Gives the `stops` [{ level, section, x, y, gap }], the `heads` of the regions, the `height`, and the way as one curve per step.
 */
export function layoutMap(sections, width) {
  const columns = columnsFor(width);
  const stops = [];
  const heads = [];
  let y = 0;
  let row = 0;
  for (const section of sections.filter(({ nodes }) => nodes.length)) {
    heads.push({ section, y, right: row > 0 && row % 2 === 0 }); // Not where the way comes in
    y += HEAD;
    const rows = inRows(section.nodes, columns);
    const gap = Math.min(width / rows[0].length, 178);
    const edge = (width - gap * (rows[0].length - 1)) / 2;
    for (const nodes of rows) {
      const back = row % 2 === 1;
      nodes.forEach((level, i) => stops.push({ level, section, gap, back, x: back ? width - edge - i * gap : edge + i * gap, y: y + TOP + Math.round(11 * Math.sin(stops.length * 1.9)) }));
      y += ROW;
      row += 1;
    }
  }

  const steps = stops.slice(1).map((to, i) => {
    const from = stops[i];
    if (from.back === to.back) {
      const half = (to.x - from.x) / 2;
      return `C${from.x + half} ${from.y} ${to.x - half} ${to.y} ${to.x} ${to.y}`;
    }
    // The turn at the end of a row stays inside the map.
    const room = from.back ? Math.min(from.x, to.x) : width - Math.max(from.x, to.x);
    const out = Math.min(150, room * 1.28) * (from.back ? -1 : 1);
    const far = from.back ? Math.min(from.x, to.x) + out : Math.max(from.x, to.x) + out;
    return `C${far} ${from.y} ${far} ${to.y} ${to.x} ${to.y}`;
  });
  return { stops, heads, height: y, steps, start: stops.length ? `M${stops[0].x} ${stops[0].y}` : "" };
}

/** How far along the way each stop is, in pixels. */
export function distances({ start, steps }) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  let way = start;
  return [0, ...steps.map((step) => {
    way += step;
    path.setAttribute("d", way);
    return path.getTotalLength();
  })];
}
