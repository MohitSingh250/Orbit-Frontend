import Tabs from "../ui/Tabs";

/** The tab row above the left panel. `children` goes to the right end. */
export default function PanelTabs({ children, ...tabs }) {
  return (
    <div className="sticky top-[var(--panel-top,0px)] lg:static z-20 flex items-center h-12 shrink-0 pl-2 bg-surface border-b border-line">
      <Tabs {...tabs} label="Problem sections" className="max-sm:[&_svg]:hidden" />
      {children && <div className="ml-auto flex items-center shrink-0 px-2">{children}</div>}
    </div>
  );
}
