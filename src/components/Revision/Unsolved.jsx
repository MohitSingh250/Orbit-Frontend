import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Shuffle, X } from "lucide-react";
import { plural } from "../../utils/format";
import { lessMotion } from "../../utils/motion";
import { subjectName, subjectStyle } from "../../utils/subjects";
import Level from "../ui/Level";
import { bySubject, idOf, pathOf, subjectOf, topicOf } from "./rows";

const [LEAST, MOST] = [4, 8]; // rows of a column before "Show all"

function Item({ row, near, wide }) {
  const { problem, attempts } = row;
  return (
    <li data-id={problem._id}>
      <Link to={pathOf(row)} title={[problem.title, topicOf(row)].filter(Boolean).join(", ")} data-near={near || undefined}>
        <span>{problem.title}</span>
        {wide && <small>{topicOf(row)}</small>}
        <i aria-hidden="true" />
        {wide && <Level problem={problem} />}
        <em>{plural(attempts, "try", "tries")}</em>
      </Link>
    </li>
  );
}

/** Every problem that was tried and never solved, like the contents of a book. The name of a subject opens only that one. */
export default function Unsolved({ rows }) {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [near, setNear] = useState(null);
  const timer = useRef(0);
  const head = useRef(null);
  const columns = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const groups = bySubject(rows);
  const single = groups.length === 1;
  const only = single ? groups[0][0] : subject;
  // All columns end on about the same line: the shortest one says how many rows the others show.
  const limit = single ? 2 * MOST : Math.min(MOST, Math.max(LEAST, Math.min(...groups.map(([, list]) => list.length))));

  const close = () => {
    setSubject("");
    requestAnimationFrame(() => head.current?.scrollIntoView({ block: "nearest" }));
  };

  /** Runs over the names for a moment and stops on one of them, which then opens. */
  const pick = () => {
    if (timer.current) return;
    const pool = only ? rows.filter((row) => subjectOf(row) === only) : rows;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const shown = [...columns.current.querySelectorAll(only ? "[data-open] [data-id]" : "[data-id]")].map((el) => el.dataset.id);
    let left = lessMotion() ? 0 : 11;
    const hop = () => {
      if (left-- > 0) {
        setNear(shown[Math.floor(Math.random() * shown.length)]);
        timer.current = setTimeout(hop, 165 - left * 11);
        return;
      }
      setNear(idOf(chosen));
      timer.current = setTimeout(() => navigate(pathOf(chosen)), lessMotion() ? 0 : 400);
    };
    hop();
  };

  return (
    <section className="rv-unsolved" aria-labelledby="rv-unsolved">
      <header ref={head}>
        <h2 id="rv-unsolved">Unsolved <span>{rows.length}</span></h2>
        <Link to="/mistakes" className="btn btn-sm btn-ghost">Why they went wrong</Link>
        {rows.length > 1 && <button type="button" className="btn btn-sm btn-secondary" onClick={pick}><Shuffle size={14} aria-hidden="true" /> Pick one for me</button>}
      </header>
      {rows.length === 0 && <p className="rv-none">Every problem you tried is solved.</p>}
      <div ref={columns} className="rv-columns" data-only={only ? "" : undefined} style={{ "--columns": groups.length }}>
        {groups.map(([name, list]) => {
          const { color, Icon } = subjectStyle(name);
          const open = only === name;
          const whole = subject === name || list.length <= limit + 1;
          const title = <><Icon size={16} style={{ color }} aria-hidden="true" /> {subjectName(name)} <span>{list.length}</span></>;
          return (
            <section key={name} data-open={open || undefined}>
              {!single && <h3><button type="button" aria-pressed={open} title={open ? "Show all subjects" : `Only ${subjectName(name)}`} onClick={() => setSubject(open ? "" : name)}>{title}{open && <X size={14} aria-hidden="true" />}</button></h3>}
              {single && name !== "Unknown" && <h3><p>{title}</p></h3>}
              <ul>{(whole ? list : list.slice(0, limit)).map((row) => <Item key={idOf(row)} row={row} near={near === idOf(row)} wide={open} />)}</ul>
              {list.length > limit + 1 && (whole
                ? <button type="button" className="rv-all" onClick={close}>Show fewer</button>
                : <button type="button" className="rv-all" onClick={() => setSubject(name)}>Show all {list.length}</button>)}
            </section>
          );
        })}
      </div>
    </section>
  );
}
