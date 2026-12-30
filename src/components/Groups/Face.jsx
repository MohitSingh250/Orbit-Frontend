import { useState } from "react";
import { planetOf } from "./groups";

/** A member as a picture: the own one, or else a planet that always stays the same. */
export default function Face({ member, className = "", ...rest }) {
  const [broken, setBroken] = useState(null);
  const photo = member.avatar && member.avatar !== broken;
  return <img {...rest} src={photo ? member.avatar : planetOf(member)} alt="" draggable="false" onError={photo ? () => setBroken(member.avatar) : undefined} data-photo={photo || undefined} className={`gr-face ${className}`} />;
}
