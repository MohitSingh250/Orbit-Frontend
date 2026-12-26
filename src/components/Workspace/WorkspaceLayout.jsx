import PanelTabs from "./PanelTabs";

/**
 * The question on the left and the answer sheet on the right. On phones the two follow each other in one scroll.
 * `tools` sits at the end of the tab row and `children` is the open tab.
 */
export default function WorkspaceLayout({ tabs, active, onChange, tools, answer, children }) {
  return (
    <div className="animate-fade flex-1 min-h-0 flex flex-col lg:flex-row">
      <section aria-label="Question" className="flex flex-col min-w-0 lg:w-[54%] bg-surface lg:border-r border-line">
        <PanelTabs tabs={tabs} active={active} onChange={onChange}>{tools}</PanelTabs>
        <div key={active} role="tabpanel" className="animate-fade flex-1 min-h-0 min-w-0 lg:overflow-y-auto">{children}</div>
      </section>
      <section aria-label="Your answer" className="flex flex-col flex-1 min-w-0 min-h-0 border-t lg:border-t-0 border-line">{answer}</section>
    </div>
  );
}
