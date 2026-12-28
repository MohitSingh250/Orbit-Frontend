import React from "react";

const FALLBACK = "/avatar.svg";
const LOGO = "/orbit.png"; // what the global ranking sends for a student without a picture

export default function Avatar({ src, alt = "avatar", ...props }) {
  return (
    <img
      {...props}
      src={src && src !== LOGO ? src : FALLBACK}
      alt={alt}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith(FALLBACK)) e.currentTarget.src = FALLBACK;
      }}
    />
  );
}
