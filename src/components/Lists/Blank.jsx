import StatusRing from "../ui/StatusRing";

/** Empty lines of a contents page, and beside them what to do. `steps` are pairs of a key and a text. */
export default function Blank({ steps, children }) {
  return (
    <div className="ls-columns ls-blank">
      <div>
        {steps && <ol>{steps.map(([key, text]) => <li key={key}><span>{text}</span></li>)}</ol>}
        {children}
      </div>
      <ul aria-hidden="true">{[1, 2, 3, 4].map((n) => <li key={n}><StatusRing size={17} /><i /></li>)}</ul>
    </div>
  );
}
