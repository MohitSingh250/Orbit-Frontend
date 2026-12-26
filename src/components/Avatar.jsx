import React from "react";

const FALLBACK = "/avatar.svg";

export default function Avatar({ src, alt = "avatar", ...props }) {
  return (
    <img
      {...props}
      src={src || FALLBACK}
      alt={alt}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith(FALLBACK)) e.currentTarget.src = FALLBACK;
      }}
    />
  );
}
