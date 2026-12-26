import { useState } from "react";
import { createPortal } from "react-dom";

/**
 * One small tooltip shared by all marks of a chart.
 * Spread `tipFor(text)` on a mark and render `tip` once anywhere in the chart.
 */
export default function useChartTip() {
  const [state, setState] = useState(null);

  const show = (text) => (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    setState({ text, top: box.top - 6, left: Math.min(Math.max(middle, 90), window.innerWidth - 90) });
  };
  const hide = () => setState(null);

  const tipFor = (text) => ({ onPointerEnter: show(text), onPointerLeave: hide, onPointerDown: show(text) });

  const tip =
    state &&
    createPortal(
      <div
        role="tooltip"
        className="fixed z-[200] pointer-events-none -translate-x-1/2 -translate-y-full animate-fade px-2.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap bg-ink text-canvas shadow-pop"
        style={{ top: state.top, left: state.left }}
      >
        {state.text}
      </div>,
      document.body
    );

  return { tip, tipFor };
}
