import LampSmoke from "./LampSmoke";

/**
 * The contest lamp with its light and its smoke. `phase` is that of the contest: it burns brighter while the contest is live,
 * and it is out when the contest has ended. `className` sets the height, the width follows.
 */
export default function Lamp({ phase = "upcoming", className = "", loading }) {
  const out = phase === "ended";
  return (
    <span aria-hidden="true" className={`lamp ${className}`}>
      {!out && <span className={`lamp-light ${phase === "live" ? "lamp-light-live" : ""}`} />}
      <LampSmoke key={out} phase={phase} />
      <img src="/contest-lamp.webp" alt="" loading={loading} width="417" height="800" className={`relative w-full h-full transition-[filter] duration-700 ${out ? "grayscale brightness-[0.6]" : ""}`} />
    </span>
  );
}
