/** True for people who asked their system for less motion. */
export const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A short "no" from something that cannot be opened yet. */
export function shake(element) {
  if (lessMotion()) return;
  element.animate([0, -5, 5, -3, 2, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 340, easing: "ease-out" });
}
