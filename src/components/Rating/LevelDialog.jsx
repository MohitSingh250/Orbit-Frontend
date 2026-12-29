import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { plural, shortDate } from "../../utils/format";
import { medalOf } from "../../utils/medals";
import { LEVELS, rangeOf } from "../../utils/rating";
import TurnPicture from "../ui/TurnPicture";
import Bar from "../ui/Bar";
import Modal from "../ui/Modal";

const ABOUT = {
  aspirant: "The way up has begun. Every contest shows what to practise next.",
  challenger: "You keep coming back, and your ranks are climbing.",
  achiever: "The middle of the field. Everybody starts here, with 1,500 points.",
  scholar: "Better than most students who sit the contests.",
  topper: "One of the strongest in the field. Few questions are out of reach.",
  legend: "The highest medal. It has to be defended in every contest.",
};

/** One medal large, and what it stands for. It can be turned by hand. */
function Detail({ record, own, students, linkOf }) {
  const { level, state, contest, left, share } = record;
  const open = !own || state === "now" || state === "won";
  const total = Object.values(students || {}).reduce((sum, n) => sum + n, 0);
  const facts = [
    ["Rating", rangeOf(level)],
    total > 0 && ["Students now", <>{(students[level.id] || 0).toLocaleString("en-IN")} <span className="font-normal text-faint">of {total.toLocaleString("en-IN")}</span></>],
    own && open && contest && ["Won on", shortDate(contest.date)],
    !open && ["Still missing", plural(left, "point")],
  ].filter(Boolean);
  return (
    <div className="text-center">
      <div className="medal-stage" data-won={open || undefined} style={{ "--level": level.color }}>
        <TurnPicture item={{ name: `the ${level.name} medal` }} art={medalOf(level)} drag className="medal-turn" />
      </div>
      <h3 className="mt-1 text-[26px] leading-tight">{level.name}</h3>
      <p className="mt-1.5 mx-auto max-w-[36ch] text-muted text-pretty">{ABOUT[level.id]}</p>
      <dl className="mt-6 flex justify-center divide-x divide-line-soft">
        {facts.map(([label, value]) => <div key={label} className="px-4 sm:px-7"><dt className="text-[13px] text-muted">{label}</dt><dd className="mt-0.5 font-semibold">{value}</dd></div>)}
      </dl>
      {!open && (state === "next"
        ? <Bar value={share} color={level.color} label={`${plural(left, "point")} to go`} className="mt-6 mx-auto max-w-[320px]" />
        : <p className="mt-5 inline-flex items-center gap-1.5 text-[13px] text-faint"><Lock size={13} aria-hidden="true" /> Other medals come first</p>)}
      {own && open && contest && linkOf && <Link to={linkOf(contest)} className="btn btn-secondary mt-6">{contest.title} <ArrowRight size={15} /></Link>}
    </div>
  );
}

/** The six medals one by one. `shown` is the place of the open one, or null. */
export default function LevelDialog({ records, shown, onShow, ...rest }) {
  const open = shown !== null;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      const step = e.defaultPrevented ? 0 : { ArrowRight: 1, ArrowLeft: -1 }[e.key]; // The medal itself also turns with these keys
      if (step) onShow((i) => (i + step + LEVELS.length) % LEVELS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onShow]);
  const arrow = "icon-btn icon-btn-outline absolute top-[104px] z-10";
  const go = (step) => onShow((i) => (i + step + LEVELS.length) % LEVELS.length);
  return (
    <Modal open={open} onClose={() => onShow(null)} title="Level medals" size="md" bodyClassName="p-5 sm:p-7">
      {open && (
        <div className="relative">
          <button type="button" onClick={() => go(-1)} aria-label="Medal before" className={`${arrow} left-0`}><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next medal" className={`${arrow} right-0`}><ChevronRight size={18} /></button>
          <div key={shown} className="animate-fade"><Detail record={records[shown]} {...rest} /></div>
        </div>
      )}
    </Modal>
  );
}
