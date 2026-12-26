const pad = (n) => String(n).padStart(2, "0");

/** Two digits of a clock. Every digit gets the same width, so the clock does not shake while it runs. */
export default function Digits({ children }) {
  return [...pad(children)].map((digit, i) => <span key={i} className="inline-block w-[0.63em] text-center">{digit}</span>);
}
