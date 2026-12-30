import { around, chance, FLAT, HIGH, INNER, JOINT, OUTER, path, spot } from "./drawn";

/** The ring of stones as a drawing that stands still, for browsers that cannot show the real one. */
export default function DrawnRing({ parts, chosen, near, sorting, face, onNear, onPick }) {
  const { step, list } = around(parts, sorting ? null : chosen, face);
  const stones = list.flatMap((p, g) => {
    const [hot, touched] = [!sorting && p.id === chosen, p.id === near];
    const first = Math.floor((p.slots - p.stones) / 2);
    return Array.from({ length: p.stones }, (_, i) => {
      const a = p.start + (first + i + 0.5) * step;
      const swell = Math.sin((Math.PI * (i + 0.5)) / p.stones) ** 0.75;
      const far = (i * 0.618034 + chance(g + 5) * 0.5) % 1;
      const out = (hot ? 1 : touched ? 0.5 : 0.25) * Math.min(0.5, 0.16 + 0.03 * p.stones) * swell * (0.25 + 0.75 * far);
      const [half, bend] = [step * 0.44, (chance(g * 40 + i) - 0.5) * step * 0.5 * (hot ? 1.6 : 1)];
      const edge = [[INNER, -half], [OUTER, -half + bend], [OUTER, half + bend], [INNER, half]].map(([r, b]) => [r + out, a + b]);
      return { key: `${p.id} ${i}`, id: p.on ? p.id : null, hot, touched, dull: p.dull, edge, y: spot(1, a)[1], tone: chance(g * 57 + i * 3) };
    });
  }).sort((a, b) => a.y - b.y);
  return (
    <svg className="mk-drawn" viewBox="-2 -1.6 4 3.2" aria-hidden="true">
      <ellipse className="mk-rail" rx={INNER - 0.03} ry={(INNER - 0.03) * FLAT} />
      <ellipse className="mk-rail" rx={OUTER + 0.03} ry={(OUTER + 0.03) * FLAT} />
      {list.map((p) => (
        <g key={p.id} className="mk-places">
          <path d={`M${[INNER, OUTER].map((r) => spot(r, p.start - JOINT / 2).map((v) => v.toFixed(3)).join(" ")).join("L")}`} className="mk-joint" />
          {Array.from({ length: p.slots }, (_, k) => k).map((k) => {
            const [a, b] = [p.start + (k + 0.08) * step, p.start + (k + 0.92) * step];
            return <path key={k} d={path([spot(INNER + 0.02, a), spot(OUTER - 0.02, a), spot(OUTER - 0.02, b), spot(INNER + 0.02, b)])} />;
          })}
        </g>
      ))}
      {stones.map(({ key, id, hot, touched, dull, edge, tone }) => {
        const [low, top] = [edge.map(([r, a]) => spot(r, a)), edge.map(([r, a]) => spot(r, a, HIGH))];
        return (
          <g key={key} className="mk-stone" data-hot={hot || undefined} data-near={touched || undefined} data-dull={dull || undefined} onPointerEnter={() => onNear(id)} onPointerLeave={() => onNear(null)} onClick={() => id && onPick(id)}>
            {edge.map((_, i) => [i, (i + 1) % 4]).filter(([i, j]) => low[j][0] < low[i][0]).map(([i, j]) => <path key={i} d={path([low[i], low[j], top[j], top[i]])} className="mk-stone-side" />)}
            <path d={path(top)} style={{ fillOpacity: 0.82 + tone * 0.18 }} />
          </g>
        );
      })}
    </svg>
  );
}
