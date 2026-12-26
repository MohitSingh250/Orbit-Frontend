/** The tab row above the left panel. `tabs` holds [id, label, icon, count?]. `children` goes to the right end. */
export default function PanelTabs({ tabs, active, onChange, children }) {
  return (
    <div className="flex items-center h-10 shrink-0 bg-[var(--bg-tertiary)] border-b border-[var(--border-secondary)]">
      <div role="tablist" className="flex h-full min-w-0 overflow-x-auto no-scrollbar">
        {tabs.map(([id, label, Icon, count]) => (
          <button
            key={id}
            role="tab"
            aria-selected={active === id}
            onClick={() => onChange(id)}
            className={`flex items-center gap-1.5 px-3 sm:px-4 h-full shrink-0 text-xs font-medium border-r border-[var(--border-secondary)] ${
              active === id
                ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Icon size={14} />
            <span>{label}</span>
            {count > 0 && <span className="text-[var(--text-tertiary)]">{count}</span>}
          </button>
        ))}
      </div>
      {children && <div className="ml-auto flex items-center shrink-0 px-1">{children}</div>}
    </div>
  );
}
