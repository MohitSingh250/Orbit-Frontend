/** The needle of a dial, `long` pixels from the middle and `wide` pixels to both sides. Its first move goes once over the whole dial, from `angles[0]` to `angles[1]`. */
export default function Needle({ angle, angles, long, wide, color = "var(--brand-orange)", className = "" }) {
  return (
    <g className={`dial-needle ${className}`} style={{ "--at": `${angle}deg`, "--low": `${angles[0]}deg`, "--high": `${angles[1]}deg` }}>
      <path d={`M${-wide} 0L${-wide * 0.16} ${-long}h${wide * 0.32}L${wide} 0L${wide * 0.55} ${long * 0.17}h${-wide * 1.1}z`} fill={color} />
      <path d={`M0 ${long * 0.17}L0 ${-long}h${wide * 0.16}L${wide} 0L${wide * 0.55} ${long * 0.17}z`} fill="#0000002e" />
    </g>
  );
}
