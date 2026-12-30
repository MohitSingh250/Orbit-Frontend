import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Lock, Shuffle, Star, Trash2 } from "lucide-react";
import { levelName } from "../../utils/levels";
import { plural } from "../../utils/format";
import { subjectName, subjectStyle } from "../../utils/subjects";
import EmptyState from "../EmptyState";
import SearchBox from "../ui/SearchBox";
import StatusRing from "../ui/StatusRing";
import Blank from "./Blank";

const LEVELS = [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];
const ORDER = ["Physics", "Chemistry", "Maths"];
const FIRST = 12; // so many questions of a subject stand there before it is unfolded
const topicOf = (problem) => problem.topics?.[0] || "";

/** One, two or three filled dots for the difficulty. The names stand above the contents. */
function Dots({ problem: { difficulty, level }, silent }) {
  const filled = LEVELS.findIndex(([id]) => id === difficulty) + 1;
  if (!filled) return null;
  const label = [LEVELS[filled - 1][1], levelName(level)].filter(Boolean).join(", ");
  return (
    <span {...(silent ? { "aria-hidden": true } : { role: "img", "aria-label": label, title: label })} className="ls-dots" style={{ color: `var(--color-${difficulty})` }}>
      {[1, 2, 3].map((n) => <i key={n} data-off={n > filled || undefined} />)}
    </span>
  );
}

function Line({ problem, isNext, solvedIds, onRemove }) {
  const { _id, title, isPremium } = problem;
  const topic = topicOf(problem);
  // The line goes away with its button, so the focus moves to the same button of a neighbour.
  const remove = ({ currentTarget }) => {
    const line = currentTarget.closest("li");
    (line.nextElementSibling || line.previousElementSibling)?.querySelector("button").focus();
    onRemove(problem);
  };
  return (
    <li className="ls-line" data-next={isNext || undefined}>
      {solvedIds && <StatusRing status={solvedIds.has(_id) ? "solved" : undefined} size={17} />}
      <Link to={`/problems/${_id}`} className="ls-title">
        <b>{title}</b>
        {isPremium && <Lock size={13} aria-label="Premium problem" className="ls-lock" />}
        {topic && <span title={topic}>{topic}</span>}
        <i aria-hidden="true" />
      </Link>
      <Dots problem={problem} />
      {onRemove && <button type="button" onClick={remove} aria-label={`Remove ${title} from this list`} title="Remove" className="ls-remove"><Trash2 size={15} aria-hidden="true" /></button>}
    </li>
  );
}

/** The questions by subject. The server of older days sends no subjects; then there is one part without a name. */
function partsOf(problems, unfolded) {
  const names = [...new Set([...ORDER, ...problems.map((p) => p.subject || "")])];
  return names.map((name) => {
    const all = problems.filter((p) => (p.subject || "") === name);
    return { name, all, first: all.length > FIRST + 3 ? FIRST : all.length, isOpen: unfolded.has(name) };
  }).filter(({ all }) => all.length);
}

const heightOf = ({ all, first }) => first + 1.3 + (first < all.length ? 1.05 : 0); // in lines

/**
 * Two columns of about the same height. The first subject always stands on the left. Where a column would end early,
 * its last folded subject shows more. What is unfolded does not count, so nothing changes its column by that.
 */
function columnsOf(parts) {
  const columns = [{ height: 0, parts: [] }, { height: 0, parts: [] }];
  for (const part of [...parts].sort((a, b) => b.first - a.first)) {
    const lower = columns[0].height <= columns[1].height ? columns[0] : columns[1];
    lower.height += heightOf(part);
    lower.parts.push(part);
  }
  const [low, high] = columns.sort((a, b) => a.height - b.height);
  const folded = low.parts.findLast(({ all, first }) => first < all.length);
  if (folded) {
    const first = folded.first + Math.round(high.height - low.height);
    folded.first = folded.all.length > first + 3 ? first : folded.all.length;
  }
  const sorted = columns.map((column) => parts.filter((part) => column.parts.includes(part)));
  return sorted[1].includes(parts[0]) ? sorted.reverse() : sorted;
}

function Heading({ name, count }) {
  const { color, Icon } = subjectStyle(name);
  return <h3><Icon size={17} style={{ color }} aria-hidden="true" /> {subjectName(name)} <span>{count}</span></h3>;
}

function More({ hidden, hasNext, onClick }) {
  return (
    <button type="button" onClick={onClick} className="ls-more" data-next={hasNext || undefined}>
      <ChevronDown size={16} aria-hidden="true" /> {plural(hidden.length, "more question")}
    </button>
  );
}

function Parts({ problems, next, unfolded, onUnfold, ...rest }) {
  const parts = partsOf(problems, unfolded);
  const lines = (list) => <ul>{list.map((p) => <Line key={p._id} problem={p} isNext={p === next} {...rest} />)}</ul>;
  const more = ({ name, all }, shown) => {
    const hidden = all.slice(shown);
    return hidden.length > 0 && <More hidden={hidden} hasNext={hidden.includes(next)} onClick={() => onUnfold(name)} />;
  };

  // One subject alone runs over both columns.
  if (parts.length === 1) {
    const [part] = parts;
    const { name, all, isOpen } = part;
    const shown = isOpen || all.length <= 2 * FIRST + 3 ? all : all.slice(0, 2 * FIRST);
    const half = shown.length > 5 ? Math.ceil(shown.length / 2) : shown.length;
    return (
      <section aria-label={name ? subjectName(name) : "Questions"} className="ls-part">
        {name && <Heading name={name} count={all.length} />}
        <div className="ls-columns">
          {lines(shown.slice(0, half))}
          {shown.length > half && lines(shown.slice(half))}
        </div>
        {more(part, shown.length)}
      </section>
    );
  }
  return (
    <div className="ls-columns">
      {columnsOf(parts).map((column) => (
        <div key={column[0].name}>
          {column.map((part) => {
            const shown = part.isOpen ? part.all : part.all.slice(0, part.first);
            return (
              <section key={part.name} aria-label={subjectName(part.name || "Unknown")} className="ls-part">
                <Heading name={part.name || "Unknown"} count={part.all.length} />
                {lines(shown)}
                {more(part, shown.length)}
              </section>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** What stands on the pages of a list that has nothing in it yet. */
function Nothing({ list: { _id, by }, isOwner }) {
  if (!isOwner) return <Blank><p>{by || "The owner"} has not added anything yet.</p></Blank>;
  if (_id === "favorites") {
    return (
      <Blank steps={[["open", "Open any problem."], ["star", <>Press the star <Star size={15} aria-hidden="true" /> at the top.</>], ["back", "It stands here until you take it out again."]]}>
        <p>For one topic or one test, make a list of your own with New list on the shelf.</p>
      </Blank>
    );
  }
  return <Blank steps={[["add", "Press Add questions and choose from the library."], ["sort", "They stand here, sorted by subject."], ["go", "Practise always opens the next one you have not solved."]]} />;
}

/** The contents of the open list, with search, difficulty and a random question. */
export default function Contents({ list, next, isOwner, onRandom, ...rest }) {
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [unfolded, setUnfolded] = useState(() => new Set());
  const { problems } = list;
  const word = search.trim().toLowerCase();
  const shown = problems.filter((p) => (!level || p.difficulty === level) && `${p.title} ${topicOf(p)}`.toLowerCase().includes(word));
  const countOf = (id) => problems.filter((p) => p.difficulty === id).length;

  return (
    <section aria-labelledby="ls-contents">
      <div className="ls-tools">
        <h2 id="ls-contents" className="text-lg">Contents</h2>
        {problems.length > 0 && (
          <div className="ls-filters">
            <div role="group" aria-label="Difficulty" className="flex">
              {LEVELS.map(([id, name]) => (
                <button key={id} type="button" disabled={!countOf(id) && level !== id} aria-pressed={level === id} onClick={() => setLevel(level === id ? "" : id)} className="ls-level">
                  <Dots problem={{ difficulty: id }} silent /> {name} <b>{countOf(id)}</b>
                </button>
              ))}
            </div>
            <div className="ls-search">
              <SearchBox value={search} onChange={setSearch} label="Search questions" className="block flex-1" />
              <button type="button" onClick={() => onRandom(shown)} disabled={!shown.length} aria-label="Open a random question" title="Open a random question" className="icon-btn icon-btn-outline !w-10 !h-10"><Shuffle size={16} aria-hidden="true" /></button>
            </div>
          </div>
        )}
      </div>
      {shown.length > 0 && <Parts problems={shown} next={next} unfolded={unfolded} onUnfold={(name) => setUnfolded(new Set(unfolded).add(name))} {...rest} />}
      {!problems.length && <Nothing list={list} isOwner={isOwner} />}
      {problems.length > 0 && !shown.length && (
        <EmptyState compact title="No questions match" text="Try another word or level.">
          <button type="button" onClick={() => { setSearch(""); setLevel(""); }} className="btn btn-secondary">Show all questions</button>
        </EmptyState>
      )}
    </section>
  );
}
