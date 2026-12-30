import { tabKeys } from "../../utils/tabKeys";

/** The islands of a quest as small pictures. The chosen one is near, and only its levels are in the list. */
export default function IslandTabs({ sections, focus, onVisit }) {
  return (
    <div role="tablist" aria-label="Islands" onKeyDown={tabKeys(sections.length, focus, onVisit)} className="qs-tabs">
      {sections.map(({ id, title, levels, done, island }, i) => (
        <button
          key={id} type="button" role="tab" id={`quest-island-${i}`} aria-selected={i === focus} aria-controls="quest-levels" tabIndex={i === focus ? 0 : -1}
          data-reached={levels.some(({ state }) => state !== "locked") || undefined} onClick={() => onVisit(i)} className="qs-tab"
        >
          <img src={island.src} alt="" width="1000" height={island.h} draggable="false" />
          <b>{title}</b>
          <span className="sr-only">, {done} of {levels.length} done</span>
          <i aria-hidden="true"><i style={{ width: `${(done / levels.length) * 100}%` }} /></i>
        </button>
      ))}
    </div>
  );
}
