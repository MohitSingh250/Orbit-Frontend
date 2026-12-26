/**
 * The top of the contest pages, lit by the contest lamp. It burns brighter while a contest is live
 * and is out when the contest is over. It is a night scene in both themes.
 */
export default function LampHero({ phase = "upcoming", heading, children }) {
  const out = phase === "ended";
  return (
    <section data-theme="dark" className="relative isolate overflow-hidden bg-canvas text-ink border-b border-line">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-7 pb-9 md:pt-11 md:pb-12 grid grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[1fr_auto_auto_1fr] gap-x-4 md:gap-x-10 lg:gap-x-20">
        <div className="min-w-0 max-md:self-center md:row-start-2">{heading}</div>
        <div aria-hidden="true" className="relative md:col-start-2 md:row-start-1 md:row-span-4 self-center justify-self-end md:mr-4 lg:mr-14">
          {!out && <span className={`lamp-light ${phase === "live" ? "lamp-light-live" : ""}`} />}
          <img src="/contest-lamp.webp" alt="" width="417" height="800" className={`lamp-picture relative w-auto h-[148px] sm:h-[200px] md:h-[360px] transition-[filter] duration-700 ${out ? "grayscale brightness-[0.6]" : ""}`} />
        </div>
        <div className="min-w-0 max-md:col-span-2 max-md:mt-6 md:col-start-1 md:row-start-3">{children}</div>
      </div>
    </section>
  );
}
