import { PALETTE_STATES } from "../../utils/contest";

const STYLE = Object.fromEntries(PALETTE_STATES.map((state) => [state.id, state.style]));

/** One question in the palette. It is a button when it gets an `onClick`; `small` is the same shape without a number, for the key. */
export default function PaletteBubble({ state, current, small, className = "", children, ...props }) {
  const Tag = props.onClick ? "button" : "span";
  return (
    <Tag
      {...props}
      aria-current={current || undefined}
      className={`relative shrink-0 inline-flex items-center justify-center border text-[13px] font-semibold tabular-nums transition-[background-color,border-color,border-radius] duration-200 ${small ? "w-[18px] h-[18px]" : "w-9 h-9"} ${STYLE[state]} ${current ? "outline-2 outline-offset-2 outline-ink" : ""} ${className}`}
    >
      {children}
      {state === "markedAnswered" && <span className={`absolute rounded-full bg-success border-2 border-surface ${small ? "-bottom-1 -right-1 w-2.5 h-2.5" : "-bottom-0.5 -right-0.5 w-3 h-3"}`} />}
    </Tag>
  );
}
