/** The home state of a student, in rankings. */
export default function StateEmblem({ state }) {
  if (!state) return <span className="text-faint">–</span>;
  return <span title={state} className="block truncate text-muted">{state}</span>;
}
