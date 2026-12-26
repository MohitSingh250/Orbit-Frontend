import Count from "./Count";

/** An amount of OrbitCoins: a coin with an orbit on it, then the number. A new amount counts on from the old one. */
export default function Coins({ amount, from, size = 18, sign = "", spin = false, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${className}`}>
      <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" className={`shrink-0 ${spin ? "coin-spin" : ""}`}>
        <circle cx="10" cy="10" r="9" fill="var(--color-medium)" />
        <circle cx="10" cy="10" r="5" stroke="var(--bg-secondary)" strokeWidth="1.5" />
        <circle cx="13.6" cy="6.4" r="2" fill="var(--bg-secondary)" />
      </svg>
      <span>{sign}<Count value={amount} from={from} /><span className="sr-only"> OrbitCoins</span></span>
    </span>
  );
}
