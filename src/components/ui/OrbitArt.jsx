const ANGLES = [215, 200, 250, 190, 235, 222]; // Between 180 and 270, so the planet stays inside the card

/** Thin orbits in the corner of a card. `seed` moves the planet, so neighbours never look the same. */
export default function OrbitArt({ color = "var(--brand-orange)", seed = 0, className = "" }) {
  const angle = (ANGLES[seed % ANGLES.length] * Math.PI) / 180;
  const radius = [74, 52, 96][seed % 3];
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={`absolute top-0 right-0 w-[120px] h-[120px] pointer-events-none ${className}`} style={{ color }}>
      {[30, 52, 74, 96].map((r) => <circle key={r} cx="120" cy="0" r={r} stroke="currentColor" strokeWidth="1.25" opacity={r === radius ? 0.65 : 0.22} />)}
      <circle cx={120 + radius * Math.cos(angle)} cy={-radius * Math.sin(angle)} r="5" fill="currentColor" />
    </svg>
  );
}
