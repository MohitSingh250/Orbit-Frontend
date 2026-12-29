import { badgePicture } from "../../utils/medals";

/** A badge as a struck coin. One that is still to come is without its light. The name should stand beside it, or in a label. */
export default function BadgeIcon({ badge, className = "w-20" }) {
  const own = /^(https?:|\/)/.test(badge.icon || "");
  const src = own ? badge.icon : badgePicture(badge.name);
  return (
    <span data-far={badge.target ? true : undefined} data-own={own || undefined} className={`badge-coin ${className}`} style={{ "--medal": `url("${encodeURI(src)}")` }}>
      <img src={src} alt="" loading="lazy" draggable="false" />
    </span>
  );
}
