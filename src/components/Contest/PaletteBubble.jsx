import { PALETTE_STATES } from "../../utils/contest";

const STYLE = Object.fromEntries(PALETTE_STATES.map((state) => [state.id, state.style]));

/** One question in the palette. It is a button when it gets an `onClick`. */
export default function PaletteBubble({ state, current, className = "", children, ...props }) {
  const Tag = props.onClick ? "button" : "span";
  return (
    <Tag
      {...props}
      aria-current={current || undefined}
      className={`relative w-9 h-9 shrink-0 inline-flex items-center justify-center text-[13px] font-semibold transition-[background-color,border-radius] duration-200 ${STYLE[state]} ${current ? "outline-2 outline-offset-2 outline-ink" : ""} ${className}`}
    >
      {children}
      {state === "markedAnswered" && <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-2 border-surface" />}
    </Tag>
  );
}
