import { useEffect, useRef, useState } from "react";

/** Content that rises a little when it comes into view, once. */
export default function Reveal({ delay = 0, className = "", children }) {
  const box = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShown(true);
      observer.disconnect();
    }, { rootMargin: "99999px 0px -60px" }); // Also counts what was passed by a fast scroll
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box} style={{ transitionDelay: shown ? `${delay}ms` : undefined }}
      className={`transition-[opacity,translate] duration-500 ease-out ${shown ? "" : "opacity-0 translate-y-4"} ${className}`}
    >
      {children}
    </div>
  );
}
