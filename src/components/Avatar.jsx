import { useEffect, useState } from "react";

const COLORS = ["var(--accent-blue)", "var(--accent-purple)", "var(--color-easy)", "var(--brand-text)", "var(--color-hard)", "var(--color-medium)"];
const NO_PICTURE = /^$|\/(orbit|avatar)\.(png|svg)$/; // What the server sends for a student without one

const initials = (name) => {
  const words = name.split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] || "?") + (words[1]?.[0] || "")).toUpperCase();
};
const colorOf = (name) => COLORS[[...name].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)) % 9973, 7) % COLORS.length];

/** A student's picture, or their initials on a colour that is always the same for that name. */
export default function Avatar({ src, name = "", alt = "", className = "" }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);

  if (src && !broken && !NO_PICTURE.test(src)) return <img src={src} alt={alt} onError={() => setBroken(true)} className={className} />;
  const color = colorOf(name);
  return (
    <svg viewBox="0 0 40 40" className={className} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}>
      <rect width="40" height="40" fill={`color-mix(in srgb, ${color} 24%, var(--bg-tertiary))`} />
      <text x="20" y="20" dy="0.355em" textAnchor="middle" fontSize={initials(name).length > 1 ? 15 : 18} fontWeight="650" fill={color}>{initials(name)}</text>
    </svg>
  );
}
