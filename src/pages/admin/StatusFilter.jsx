/** Chips that filter a queue by status. An empty status means all. */
export default function StatusFilter({ status, onStatus, statuses }) {
  return (
    <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
      {[...statuses, ""].map((value) => (
        <button key={value || "all"} type="button" onClick={() => onStatus(value)} aria-pressed={status === value} className="chip capitalize">{value || "All"}</button>
      ))}
    </div>
  );
}
