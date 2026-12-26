import { useLayoutEffect, useRef, useState } from "react";

/** A row of tabs. `tabs` holds [id, label, icon?, count?]. Arrow keys move between them, and the planet follows. */
export default function Tabs({ tabs, active, onChange, label, className = "" }) {
  const row = useRef(null);
  const [planet, setPlanet] = useState(null);

  useLayoutEffect(() => {
    const place = () => {
      const tab = row.current?.querySelector('[aria-selected="true"]');
      setPlanet(tab ? tab.offsetLeft + tab.offsetWidth / 2 : null);
    };
    place();
    // A count or a font that arrives later moves the tabs.
    const observer = new ResizeObserver(place);
    for (const tab of row.current.querySelectorAll('[role="tab"]')) observer.observe(tab);
    return () => observer.disconnect();
  }, [active, tabs.length]);

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const index = tabs.findIndex(([id]) => id === active);
    const next = (index + step + tabs.length) % tabs.length;
    onChange(tabs[next][0]);
    e.currentTarget.children[next]?.focus();
  };
  return (
    <div ref={row} role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`tab-row relative flex min-w-0 overflow-x-auto no-scrollbar ${className}`}>
      {tabs.map(([id, text, Icon, count]) => (
        <button key={id} type="button" role="tab" aria-selected={active === id} tabIndex={active === id ? 0 : -1} onClick={() => onChange(id)} className="tab">
          {Icon && <Icon size={15} />}
          {text}
          {count > 0 && <span className="text-xs text-faint tabular-nums">{count}</span>}
        </button>
      ))}
      {planet !== null && <span aria-hidden="true" className="tab-planet" style={{ transform: `translateX(${planet}px)` }} />}
    </div>
  );
}
