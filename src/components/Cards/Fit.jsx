import { useLayoutEffect, useRef } from "react";
import Markdown from "../Markdown";

/** Text with formulas that gets smaller, from one size down to another, until it fits into its box. What is still too long can be scrolled. */
export default function Fit({ children, className, from, to }) {
  const box = useRef(null);
  useLayoutEffect(() => {
    const el = box.current;
    const fit = () => {
      for (let size = from; size >= to; size -= 0.5) {
        el.style.fontSize = `${size}px`;
        if (el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight) break;
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    document.fonts.addEventListener("loadingdone", fit); // The letters of formulas come with the first formula
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [children, from, to]);
  return <span ref={box} className={`fc-fit ${className}`}><span><Markdown inline>{children}</Markdown></span></span>;
}
