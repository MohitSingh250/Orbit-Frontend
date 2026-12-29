import { useId } from "react";
import { planet } from "../../../utils/solved";

/**
 * A dull picture with lit copies of it on top. Each of the `layers` { src, hole } is seen only through its hole, which is drawn in white.
 * `view` is the part of the drawing that the pictures cover: [x, y, width, height].
 */
export default function Lit({ view, dull, layers }) {
  const id = useId().replace(/\W/g, "");
  const [x, y, width, height] = view;
  const place = { x, y, width, height };
  return (
    <svg viewBox={view.join(" ")} aria-hidden="true" className="block w-full">
      <defs>{layers.map(({ hole }, i) => <mask key={i} id={`${id}${i}`} maskUnits="userSpaceOnUse" {...place}>{hole}</mask>)}</defs>
      <image href={planet(dull)} {...place} />
      {layers.map(({ src }, i) => <image key={src} href={planet(src)} mask={`url(#${id}${i})`} {...place} />)}
    </svg>
  );
}
