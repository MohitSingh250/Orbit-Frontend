import { Crown } from "lucide-react";

/** A small golden sign on something that only Premium opens. `open` is for those who have it: only the crown. */
export default function PremiumTag({ open, children = "Premium", className = "" }) {
  if (open) return <span role="img" aria-label="Part of Premium" title="Part of Premium" className={`premium-tag !px-[5px] ${className}`}><Crown size={12} strokeWidth={2.4} aria-hidden="true" /></span>;
  return <span className={`premium-tag ${className}`}><Crown size={12} strokeWidth={2.4} aria-hidden="true" /> {children}</span>;
}
