import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top" tabIndex={visible ? 0 : -1}
      className={`icon-btn icon-btn-outline !rounded-full !w-11 !h-11 shadow-pop fixed right-4 md:right-6 bottom-[calc(var(--mobile-nav-h)+16px)] md:bottom-6 z-30 transition-all duration-200 ${visible ? "" : "opacity-0 translate-y-3 pointer-events-none"}`}
    >
      <ArrowUp size={19} />
    </button>
  );
}
