import { memo } from "react";

/** A number that belongs to a word: always the same one for the same word. */
const numberOf = (word) => [...word].reduce((hash, letter) => Math.imul(hash ^ letter.codePointAt(0), 16777619) >>> 0, 2166136261);

/** A closed curve around the middle that swings in and out `lobes` times. */
const wave = (radius, depth, lobes, turn) =>
  `M${Array.from({ length: 240 }, (_, i) => {
    const angle = (i / 240) * 2 * Math.PI;
    const r = radius + depth * Math.cos(lobes * angle + turn);
    return `${(100 + r * Math.cos(angle)).toFixed(1)} ${(100 + r * Math.sin(angle)).toFixed(1)}`;
  }).join("L")}Z`;
const band = (radius, depth, lobes, layers) => Array.from({ length: layers }, (_, i) => wave(radius, depth, lobes, (i * 2 * Math.PI) / layers)).join("");

/** Fine lines like on a banknote, worked out from the name of a student. The two bands turn against each other. */
function Engraving({ name, className = "" }) {
  const seed = numberOf(name);
  const inner = band(54, 8 + (seed % 5), 5 + ((seed >>> 3) % 9), 3 + ((seed >>> 7) % 4));
  const outer = band(82, 8 + ((seed >>> 10) % 7), 9 + ((seed >>> 13) % 14), 2 + ((seed >>> 18) % 4));
  return (
    <svg viewBox="0 0 200 200" fill="none" strokeWidth="0.45" aria-hidden="true" className={`engraving ${className}`}>
      <path d={outer} stroke="var(--gold)" className="engraving-back" />
      <path d={inner} stroke="var(--brand-orange)" />
    </svg>
  );
}

export default memo(Engraving);
