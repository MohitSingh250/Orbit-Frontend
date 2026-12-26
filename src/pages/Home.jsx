import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MessagesSquare, Route, ShoppingBag, Swords } from "lucide-react";
import api from "../api";
import Logo from "../components/Logo";
import SampleQuestion from "../components/Home/SampleQuestion";
import { ContestPreview, PracticePreview, RevisionPreview } from "../components/Home/Previews";
import OrbitArt from "../components/ui/OrbitArt";
import OrbitScene from "../components/ui/OrbitScene";
import Reveal from "../components/ui/Reveal";
import { NAV_LINKS } from "../utils/nav";
import { subjectStyle } from "../utils/subjects";

const VIDEO = "https://res.cloudinary.com/dx6pimg9n/video/upload";
const WIDE = "mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8";
const HEADING = "text-[30px] sm:text-[40px] leading-[1.1] font-bold tracking-[-0.03em]";

const SUBJECTS = [
  ["Physics", "Mechanics, electrostatics, optics, waves and modern physics."],
  ["Chemistry", "Physical, organic and inorganic, from mole concept to mechanisms."],
  ["Maths", "Calculus, algebra, coordinate geometry, vectors and trigonometry."],
];

const MORE = [
  [Route, "Study plans", "A fixed set of problems for each day, so you never wonder what to do next.", "/study-plan"],
  [Swords, "Quests", "Work through a topic step by step and collect badges on the way.", "/quest"],
  [MessagesSquare, "Discuss", "Ask a doubt, or explain your own solution to other students.", "/discuss"],
  [ShoppingBag, "Store", "Practice earns OrbitCoins. Spend them on notes and Orbit items.", "/store"],
];

function HeroVideo() {
  const video = useRef(null);
  // A moving background stops for people who asked their system for less motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.pause();
  }, []);
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <video ref={video} autoPlay loop muted playsInline poster={`${VIDEO}/so_0,q_auto,f_jpg/orbit_assets/hero_bg_video.jpg`} className="w-full h-full object-cover">
        <source src={`${VIDEO}/f_auto,q_auto/orbit_assets/hero_bg_video.mp4`} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-canvas/70" />
    </div>
  );
}

function HomeHeader() {
  return (
    <header className="relative z-10">
      <div className={`${WIDE} h-[72px] flex items-center gap-8`}>
        <Logo />
        <nav aria-label="Main" className="hidden md:flex items-center">
          {NAV_LINKS.map(({ name, path }) => <Link key={path} to={path} className="tab">{name}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <Link to="/login" className="btn btn-ghost px-3 sm:px-4">Sign in</Link>
          <Link to="/signup" className="btn btn-secondary">Register</Link>
        </div>
      </div>
    </header>
  );
}

function Feature({ title, text, to, action, preview, flip }) {
  return (
    <Reveal className={`grid gap-x-16 gap-y-7 items-center ${flip ? "lg:grid-cols-[7fr_5fr]" : "lg:grid-cols-[5fr_7fr]"}`}>
      <div className={flip ? "lg:order-2" : ""}>
        <h3 className="text-2xl sm:text-[28px] leading-tight">{title}</h3>
        <p className="mt-3 max-w-[46ch] text-base text-muted">{text}</p>
        <Link to={to} className="link mt-5 inline-flex items-center gap-1.5 group">
          {action} <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className={`min-w-0 ${flip ? "lg:order-1" : ""}`}>{preview}</div>
    </Reveal>
  );
}

export default function Home() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/stats")
      .then((res) => setStats(res.data))
      .catch((err) => console.error("Failed to fetch global stats:", err));
  }, []);

  // Real numbers only, and only once they are big enough to say something.
  const figures = [
    ["problems", stats?.totalProblems],
    ["students", stats?.totalUsers],
    ["answers checked", stats?.totalSubmissions],
  ].filter(([, value]) => value >= 100);

  return (
    <main>
      <section data-theme="dark" className="relative isolate overflow-hidden bg-canvas text-ink lg:min-h-[min(100svh,900px)] flex flex-col">
        <HeroVideo />
        <HomeHeader />
        <div className={`${WIDE} relative flex-1 grid lg:grid-cols-[1.1fr_0.9fr] items-center gap-x-14 gap-y-12 pt-10 pb-16 sm:pt-16 sm:pb-20 lg:py-10`}>
          <div className="animate-page">
            <h1 className="text-[42px] sm:text-[60px] xl:text-[72px] leading-[1.02] font-bold tracking-[-0.04em]">Practise until the paper feels familiar.</h1>
            <p className="mt-5 sm:mt-6 max-w-[48ch] text-[17px] sm:text-lg leading-relaxed text-ink/85">
              Orbit is a practice room for JEE. Solve problems by topic, sit full-length contests, and see your mistakes again until you get them right.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn btn-lg btn-primary max-sm:w-full">Create free account</Link>
              <Link to="/problems" className="btn btn-lg btn-secondary max-sm:w-full">Browse problems</Link>
            </div>
          </div>
          <div className="flex lg:justify-end min-w-0 animate-page [animation-delay:90ms]"><SampleQuestion /></div>
        </div>
      </section>

      <section className={`${WIDE} pt-20 sm:pt-28`}>
        <Reveal>
          <h2 className={HEADING}>Start with a subject</h2>
        </Reveal>
        <div className="mt-8 grid md:grid-cols-3 gap-4 sm:gap-5">
          {SUBJECTS.map(([name, text], i) => {
            const { color, Icon } = subjectStyle(name);
            const count = stats?.subjectCounts?.[name];
            return (
              <Reveal key={name} delay={i * 60} className="h-full">
                <Link to={`/problems?subject=${name}`} className="card card-link relative overflow-hidden flex flex-col h-full p-6 group">
                  <OrbitArt color={color} seed={i} />
                  <Icon size={26} style={{ color }} />
                  <h3 className="mt-10 text-[22px]">{name}</h3>
                  <p className="mt-1.5 mb-6 text-muted">{text}</p>
                  <span className="mt-auto flex items-center justify-between text-sm font-semibold">
                    {count ? `${count.toLocaleString()} problems` : "Start practising"}
                    <ArrowRight size={18} className="text-faint transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-ink" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className={`${WIDE} pt-24 sm:pt-32`}>
        <Reveal><h2 className={`${HEADING} max-w-[20ch]`}>From the first problem to the full paper</h2></Reveal>
        <div className="mt-10 sm:mt-12 space-y-20 sm:space-y-28">
          <Feature
            title="Find the right problem fast"
            text="Filter by subject, chapter, difficulty or exam year. Each problem shows if you solved it, tried it or have not opened it yet."
            to="/problems" action="Open the problem list" preview={<PracticePreview />}
          />
          <Feature
            flip
            title="Sit the full paper, against the clock"
            text="Contests use the JEE paper pattern, one clock for everyone and the same question palette as the exam. Afterwards you get a rank, a rating and every solution."
            to="/contests" action="See the next contest" preview={<ContestPreview />}
          />
          <Reveal>
            <div className="grid lg:grid-cols-[5fr_7fr] gap-x-16 gap-y-3 mb-8">
              <h3 className="text-2xl sm:text-[28px] leading-tight">A mistake is not lost, it comes back</h3>
              <p className="max-w-[60ch] text-base text-muted">
                A problem you get wrong returns after 1, 3, 7, 15 and 30 days. Answer it correctly each time and it leaves your list. <Link to="/signup" className="link">Start your revision list</Link>
              </p>
            </div>
            <RevisionPreview />
          </Reveal>
        </div>
      </section>

      <section className={`${WIDE} pt-24 sm:pt-32`}>
        <Reveal><h2 className={HEADING}>And when you want more</h2></Reveal>
        <Reveal className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 border-t border-line">
          {MORE.map(([Icon, title, text, to]) => (
            <Link key={to} to={to} className="block py-6 max-lg:border-b border-line group">
              <Icon size={22} className="text-brand-text" />
              <h3 className="mt-4 flex items-center gap-1.5 text-lg">
                {title} <ArrowRight size={16} className="opacity-0 -translate-x-1 transition group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100" />
              </h3>
              <p className="mt-1.5 text-muted">{text}</p>
            </Link>
          ))}
        </Reveal>
      </section>

      <section className={`${WIDE} py-24 sm:py-32`}>
        <Reveal className="card relative overflow-hidden px-6 py-12 sm:px-14 sm:py-16">
          <OrbitScene className="absolute max-lg:hidden w-[520px] right-[-200px] xl:right-[-70px] top-1/2 -translate-y-1/2" />
          <div className="relative max-w-[560px]">
            <h2 className={HEADING}>One problem today is a good start.</h2>
            <p className="mt-4 text-base text-muted">An account is free. It keeps your progress, your notes and your revision list.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/signup" className="btn btn-lg btn-primary">Create free account</Link>
              <Link to="/daily" className="btn btn-lg btn-secondary">Solve today's problem</Link>
            </div>
            {figures.length > 0 && (
              <p className="mt-9 flex flex-wrap gap-x-7 gap-y-1 text-muted">
                {figures.map(([label, value]) => <span key={label}><b className="font-semibold text-ink">{value.toLocaleString()}</b> {label}</span>)}
              </p>
            )}
          </div>
        </Reveal>
      </section>
    </main>
  );
}
