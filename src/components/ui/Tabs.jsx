/** A row of tabs. `tabs` holds [id, label, icon?, count?]. Arrow keys move between them. */
export default function Tabs({ tabs, active, onChange, label, className = "" }) {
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
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={`flex min-w-0 overflow-x-auto no-scrollbar ${className}`}>
      {tabs.map(([id, text, Icon, count]) => (
        <button key={id} type="button" role="tab" aria-selected={active === id} tabIndex={active === id ? 0 : -1} onClick={() => onChange(id)} className="tab">
          {Icon && <Icon size={15} />}
          {text}
          {count > 0 && <span className="text-xs text-faint tabular-nums">{count}</span>}
        </button>
      ))}
    </div>
  );
}
