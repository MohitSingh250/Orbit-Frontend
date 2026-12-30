import { useEffect, useRef, useState } from "react";

/** A menu under a button. It closes with Escape and with a click beside it. Put `box` on the element around both. */
export default function useMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (e.key === "Escape" && box.current?.contains(document.activeElement)) box.current.querySelector("[aria-expanded]")?.focus();
      if (e.key === "Escape" || (e.type === "pointerdown" && !box.current?.contains(e.target))) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return { open, setOpen, box };
}
