import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Hourglass, Minus, Pause, Play, Plus, RotateCcw, Timer } from "lucide-react";
import toast from "react-hot-toast";
import useClock, { MOST_MINUTES } from "../../hooks/useClock";
import useMenu from "../../hooks/useMenu";
import Digits from "../ui/Digits";

const MODES = [["stopwatch", "Stopwatch", Timer], ["timer", "Timer", Hourglass]];
const QUICK = [1, 2, 3, 5, 10, 15];

/** 2:05, or 1:02:05 from an hour on. A timer shows 0:01 until its last second is really over. */
function Time({ ms, up }) {
  const seconds = up ? Math.floor(ms / 1000) : Math.ceil(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  return <span className="whitespace-nowrap">{hours > 0 && `${hours}:`}<Digits>{Math.floor((seconds % 3600) / 60)}</Digits>:<Digits>{seconds % 60}</Digits></span>;
}

/** A ring with a planet at the end of its line. For a stopwatch one turn is a minute, for a timer the line is the time that is left. */
function Dial({ share, line, size, stroke = 1.5, planet = 2.5, color = "var(--brand-orange)", children }) {
  const r = size / 2 - planet;
  const round = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid place-items-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} fill="none" aria-hidden="true" className="absolute inset-0 -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--border-primary)" strokeWidth={stroke} />
        {line && <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={round} strokeDashoffset={round * (1 - share)} className="transition-[stroke-dashoffset] duration-1000 ease-linear" />}
        <circle cx={size - planet} cy={size / 2} r={planet} fill={color} style={{ transform: `rotate(${share * 360}deg)`, transformOrigin: "50% 50%" }} className={share > 0.02 ? "transition-transform duration-1000 ease-linear" : ""} />
      </svg>
      {children}
    </span>
  );
}

function Minutes({ value, onChange }) {
  const set = (minutes) => onChange(Math.min(MOST_MINUTES, Math.max(1, Math.round(minutes) || 1)));
  return (
    <div className="mt-4">
      <div className="flex items-center justify-center gap-2">
        <button type="button" onClick={() => set(value - 1)} disabled={value <= 1} aria-label="One minute less" className="icon-btn icon-btn-outline"><Minus size={16} /></button>
        <label className="input flex items-center justify-center gap-1.5 !w-[128px] !min-h-[52px]">
          <input
            inputMode="numeric" value={value} onChange={(e) => set(Number(e.target.value.replace(/\D/g, "")))} onFocus={(e) => e.target.select()} aria-label="Minutes"
            className="w-[2.4em] bg-transparent text-right text-[22px] font-semibold tabular-nums outline-none"
          />
          <span className="text-sm text-muted">min</span>
        </label>
        <button type="button" onClick={() => set(value + 1)} disabled={value >= MOST_MINUTES} aria-label="One minute more" className="icon-btn icon-btn-outline"><Plus size={16} /></button>
      </div>
      <div role="group" aria-label="Quick choice" className="mt-3 flex justify-center gap-1.5">
        {QUICK.map((n) => <button key={n} type="button" onClick={() => set(n)} aria-pressed={value === n} aria-label={`${n} min`} className="chip !min-w-0 !px-0 w-10 justify-center tabular-nums">{n}</button>)}
      </div>
    </div>
  );
}

/** The time in the bar over a question. A click opens the choice between a stopwatch and a timer. */
export default function QuestionClock({ since, running = true }) {
  const clock = useClock(since, running);
  const { mode, going, over, share, time, hidden } = clock;
  const { open, setOpen, box } = useMenu();
  const [view, setView] = useState(mode); // The side of the menu that is open
  const [minutes, setMinutes] = useState(clock.minutes);
  const told = useRef(false);

  useEffect(() => {
    if (over && running && !told.current) toast("Time is up. You can still finish this question.", { icon: <Hourglass size={18} className="text-brand-text" /> });
    told.current = over;
  }, [over, running]);

  const timer = mode === "timer";
  const late = timer && (over || time <= 10000);
  const color = late ? "var(--color-error)" : "var(--brand-orange)";
  const toggle = () => {
    setView(mode);
    setMinutes(clock.minutes);
    setOpen(!open);
  };
  const fresh = !going && !over && time === (timer ? clock.minutes * 60000 : 0); // Reset, and not started again

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={toggle} aria-expanded={open} aria-haspopup="dialog" title="Stopwatch and timer" aria-label={hidden ? "Stopwatch and timer" : undefined} className={`btn btn-ghost btn-sm !px-2.5 ${open ? "bg-fill !text-ink" : ""} ${late ? "!text-danger" : ""}`}>
        <Dial size={18} share={share} line={timer} color={color} />
        {!hidden && <Time ms={time} up={!timer} />}
      </button>

      {open && (
        <div role="dialog" aria-label="Stopwatch and timer" className="menu animate-pop fixed sm:absolute z-50 inset-x-3 sm:inset-x-auto top-[calc(var(--header-h)+8px)] sm:top-[calc(100%+18px)] sm:right-0 sm:w-[320px] p-3 origin-top-right">
          <div role="group" aria-label="Kind of clock" className="tab-pills flex">
            {MODES.map(([id, name, Icon]) => <button key={id} type="button" onClick={() => setView(id)} aria-pressed={view === id} className="tab flex-1 justify-center"><Icon size={15} /> {name}</button>)}
          </div>

          {view === mode && !(timer && fresh) ? (
            <div className="pt-5 pb-1 text-center">
              <Dial size={168} share={share} line={timer} stroke={5} planet={7} color={color}>
                <span>
                  <span className={`block text-[32px] leading-none font-semibold ${late ? "text-danger" : ""}`}><Time ms={time} up={!timer} /></span>
                  <span className="block mt-2 text-[13px] text-faint">{over ? "Time is up" : !running ? "Done" : going ? (timer ? `of ${clock.minutes} min` : "on this question") : "Paused"}</span>
                </span>
              </Dial>
              {running && (
                <div className="mt-5 flex justify-center gap-2">
                  {!over && <button type="button" onClick={going ? clock.pause : clock.goOn} className="btn btn-primary flex-1">{going ? <><Pause size={16} /> Pause</> : <><Play size={16} /> {fresh ? "Start" : "Go on"}</>}</button>}
                  {timer && <button type="button" onClick={clock.addMinute} className={`btn ${over ? "btn-primary" : "btn-secondary"} flex-1`}><Plus size={16} /> 1 min</button>}
                  <button type="button" onClick={clock.reset} disabled={fresh} aria-label="Reset" title="Reset" className="btn btn-secondary !px-3"><RotateCcw size={16} /></button>
                </div>
              )}
            </div>
          ) : (
            <div className="pt-4 pb-1">
              <p className="text-center text-sm text-muted">{view === "timer" ? "Count down from a time you choose." : "Count the time you need."}</p>
              {view === "timer" && <Minutes value={minutes} onChange={setMinutes} />}
              <button type="button" disabled={!running} onClick={() => clock.start({ mode: view, minutes })} className="btn btn-primary w-full mt-4"><Play size={16} /> Start {view === "timer" ? `${minutes} min` : "stopwatch"}</button>
            </div>
          )}

          <div className="mt-3 pt-2 border-t border-line-soft">
            <button type="button" onClick={() => clock.hide(!hidden)} className="menu-item">{hidden ? <><Eye size={17} /> Show the time in the bar</> : <><EyeOff size={17} /> Hide the time in the bar</>}</button>
          </div>
        </div>
      )}
    </div>
  );
}
