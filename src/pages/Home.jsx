import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CHAPTERS, SUBJECTS } from "../components/Home/chapters";
import Header from "../components/Header";
import "../components/Home/first.css";
import { WIDE } from "../components/Home/look";
import SampleQuestion from "../components/Home/SampleQuestion";
import usePublic from "../components/Home/usePublic";

const Below = lazy(() => import("../components/Home/Below"));
const VIDEO = "https://res.cloudinary.com/dx6pimg9n/video/upload";

function HeroVideo() {
  const video = useRef(null);
  // A moving background stops for people who asked their system for less motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.pause();
  }, []);
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <video ref={video} autoPlay loop muted playsInline poster={`${VIDEO}/so_0,q_auto,f_jpg/orbit_assets/hero_bg_video.jpg`} className="w-full h-full object-cover">
        <source src={`${VIDEO}/f_auto,q_auto/orbit_assets/hero_bg_video.mp4`} type="video/mp4" />
      </video>
      <div className="absolute inset-0 hero-shade" />
    </div>
  );
}

/** The bar of all pages, but transparent. It gets a little colour while something passes under it, and is dark until the page has left the video. */
function Bar() {
  const box = useRef(null);
  const [place, setPlace] = useState("top"); // "top", "video" or "page"
  useEffect(() => {
    const look = () => {
      if (!box.current) return; // The page is being left
      const hero = box.current.nextElementSibling.getBoundingClientRect();
      setPlace(window.scrollY < 8 ? "top" : hero.bottom > box.current.offsetHeight ? "video" : "page");
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  return <div ref={box} data-theme={place === "page" ? undefined : "dark"} className="fixed inset-x-0 top-0 z-50"><Header look={place === "top" ? "clear" : "glass"} /></div>;
}

/** A point on the orbit at the end of the hero: how high it is at `x`, and how far the line leans there. */
function onOrbit(x) {
  const t = (x + 700) / 2496;
  return { y: 220 - 720 * t * (1 - t), lean: (Math.atan(-0.2885 * (1 - 2 * t)) * 180) / Math.PI };
}

/** The three subjects on one orbit, in the order in which their planets come on the page. The orbit runs between name and number. */
const Route = ({ counts }) => (
  <nav aria-label="Subjects" className={`${WIDE} relative fp-route animate-page [animation-delay:160ms]`}>
    <div className="relative h-full">
      <svg aria-hidden="true" viewBox="0 0 1096 120" preserveAspectRatio="none" fill="none">
        <defs><linearGradient id="fp-far" gradientUnits="userSpaceOnUse" x1="-700" y1="0" x2="1796" y2="0"><stop stopColor="currentColor" stopOpacity="0" /><stop offset="0.12" stopColor="currentColor" /><stop offset="0.88" stopColor="currentColor" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
        <path d="M-700 220Q548 -140 1796 220" stroke="url(#fp-far)" vectorEffect="non-scaling-stroke" />
      </svg>
      {SUBJECTS.map((name, i) => {
        const { y, lean } = onOrbit(i * 0.33 * 1096 + 33);
        const id = name.toLowerCase();
        return (
          <a key={id} href={`#${id}`} className="fp-stop" style={{ left: `${i * 33}%`, top: y - 33, "--lean": `${lean}deg` }}>
            <img src={`/space/fp-small-${id}.webp`} width="66" height="66" alt="" />
            <span><b>{name}</b><small>{counts?.[name] > 0 ? `${counts[name].toLocaleString("en-IN")} problems` : `${CHAPTERS[name].length} chapters`}</small></span>
          </a>
        );
      })}
    </div>
  </nav>
);

export default function Home() {
  const { data: stats } = usePublic("/stats");
  return (
    <main className="fp-page">
      <Bar />
      <section data-theme="dark" className="relative bg-canvas text-ink pt-[var(--header-h)] lg:min-h-[min(100svh,900px)] flex flex-col">
        <HeroVideo />
        <div className={`${WIDE} relative flex-1 grid min-[55rem]:grid-cols-[minmax(0,1fr)_minmax(0,370px)] lg:grid-cols-[minmax(0,1fr)_400px] items-center gap-x-12 gap-y-12 pt-8 pb-8 lg:pt-0 lg:pb-2`}>
          <div className="animate-page">
            <h1 className="text-[42px] max-[22.4rem]:text-[36px] sm:text-[58px] min-[55rem]:text-[54px] xl:text-[68px] leading-[1.02] font-bold tracking-[-0.045em]">
              <span className="block">Make your</span> <span className="block">mistakes here,</span> <span className="block">not in the exam.</span>
            </h1>
            <p className="mt-6 max-w-[46ch] text-balance text-[17px] leading-relaxed text-ink/85">
              Problems for JEE Main and Advanced, full papers against the clock, and a list that brings every mistake back until you get it right.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn btn-lg btn-primary max-sm:w-full">Create free account</Link>
              <Link to="/problems" className="btn btn-lg btn-secondary max-sm:w-full">Browse problems</Link>
            </div>
          </div>
          <div className="flex min-[55rem]:justify-end min-w-0 animate-page [animation-delay:90ms]"><SampleQuestion /></div>
        </div>
        <Route counts={stats?.subjectCounts} />
      </section>
      <Suspense fallback={<div className="h-[6000px]" />}><Below stats={stats} /></Suspense>
    </main>
  );
}
