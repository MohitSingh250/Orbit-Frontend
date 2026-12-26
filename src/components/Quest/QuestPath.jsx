import { Check, Gift, Lock, Sparkles } from "lucide-react";
import { plural } from "../../utils/format";
import { shake } from "../../utils/motion";

const STEP = 116; // Height of one level
const SWING = 74; // How far the path moves to each side
const offset = (index) => Math.round(Math.sin(index * 1.15) * SWING);
const centre = (index) => STEP * index + STEP / 2;

const curve = (count) => Array.from({ length: count }, (_, i) => {
  if (i === 0) return `M ${offset(0)} ${centre(0)}`;
  const middle = STEP * i;
  return `C ${offset(i - 1)} ${middle}, ${offset(i)} ${middle}, ${offset(i)} ${centre(i)}`;
}).join(" ");

const LABELS = { chest: "Bonus chest", mystery: "Mystery" };
const STATE_TEXT = { completed: "Done", active: "You are here", locked: "Locked" };
const BUBBLE = {
  completed: "bg-success border-success text-canvas",
  active: "bg-surface border-brand text-brand-text",
  locked: "bg-surface border-line text-faint border-dashed",
};

function NodeIcon({ node, status, number }) {
  if (status === "completed") return <Check size={24} strokeWidth={3} />;
  if (node.type === "chest") return <Gift size={22} />;
  if (node.type === "mystery") return <Sparkles size={22} />;
  return status === "locked" ? <Lock size={18} /> : <span className="text-xl font-bold tabular-nums">{number}</span>;
}

/** The levels of one section as stops on a winding orbit. The way so far draws itself, then the stops appear along it. */
export default function QuestPath({ nodes, statusOf, onOpen }) {
  const reached = nodes.filter((node) => statusOf(node.id) !== "locked").length;

  return (
    <div className="relative mx-auto max-w-[560px]" style={{ height: nodes.length * STEP }}>
      <svg className="absolute left-1/2 top-0 overflow-visible pointer-events-none" width="1" height={nodes.length * STEP} fill="none" aria-hidden="true">
        <path d={curve(nodes.length)} stroke="var(--border-primary)" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" />
        {reached > 1 && <path d={curve(reached)} stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" pathLength="1" className="draw" />}
      </svg>
      {nodes.map((node, index) => {
        const status = statusOf(node.id);
        const title = node.title || LABELS[node.type] || "Level";
        const labelLeft = offset(index) > 0;
        return (
          <button
            key={node.id} type="button" aria-label={`${title}, ${STATE_TEXT[status].toLowerCase()}`}
            onClick={(e) => {
              if (status === "locked") shake(e.currentTarget);
              onOpen(node);
            }}
            className="group absolute left-1/2 w-16 h-16 -ml-8 -mt-8 rounded-full animate-[appear_0.4s_var(--ease)_backwards]"
            style={{ top: centre(index), transform: `translateX(${offset(index)}px)`, animationDelay: `${Math.min(index, 8) * 70}ms` }}
          >
            {status === "active" && (
              <svg viewBox="0 0 88 88" className="absolute -inset-3 w-[88px] h-[88px] animate-orbit [animation-duration:7s]" fill="none" aria-hidden="true">
                <circle cx="44" cy="44" r="40" stroke="var(--brand-orange)" strokeWidth="1.5" opacity="0.35" />
                <circle cx="44" cy="4" r="4" fill="var(--brand-orange)" />
              </svg>
            )}
            <span className={`flex items-center justify-center w-16 h-16 rounded-full border-2 transition-transform duration-200 group-hover:scale-110 group-active:scale-95 ${BUBBLE[status]}`}>
              <NodeIcon node={node} status={status} number={index + 1} />
            </span>
            <span className={`absolute top-1/2 -translate-y-1/2 w-[132px] sm:w-[180px] leading-snug ${labelLeft ? "right-full mr-5 text-right" : "left-full ml-5 text-left"}`}>
              <span className={`block text-[15px] font-semibold ${status === "locked" ? "text-faint" : "text-ink"}`}>{title}</span>
              {status === "active" && <span className="block text-[13px] font-medium text-brand-text">{STATE_TEXT.active}</span>}
              {status !== "active" && node.problemIds?.length > 0 && <span className="block text-[13px] text-faint">{plural(node.problemIds.length, "problem")}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
