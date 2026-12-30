import { useContext } from "react";
import Markdown from "react-markdown";
import { LINE } from "./paper";
import { liftFormulas, PLACE } from "./formulas";
import { Wide } from "./wide";

/** A formula in the text. The words of the search that are inside it mark the whole formula. */
function Formula({ formula, before, after, found }) {
  const rows = useContext(Wide).get(formula.source);
  if (!formula.html) return `${before}${formula.source}${after}`;
  const { html, up, above, below, display, source } = formula;
  return (
    <span
      className="nb-formula" data-source={source} data-display={display || undefined} data-tall={above + below > 0 || undefined} data-wide={rows ? "" : undefined} data-found={found || undefined}
      style={rows ? { height: rows * LINE } : { "--up": up, paddingBlock: `${above * LINE}px ${below * LINE}px` }}
    >
      {before}<span dangerouslySetInnerHTML={{ __html: html }} />{after}
    </span>
  );
}

const parts = {
  formula: Formula,
  a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
  img: ({ src, alt }) => <img src={src} alt={alt || ""} data-keep="" />,
};

const lower = (text) => text.toLowerCase();

/** A text as pieces: formulas are put back, new lines stay new lines and the words of the search are marked. */
function pieces(text, formulas, words) {
  const list = [];
  const add = (tagName, properties, children = []) => list.push({ type: "element", tagName, properties, children });
  const write = (value) => {
    if (!value) return;
    const at = words ? lower(value).indexOf(words) : -1;
    if (at < 0) {
      list.push({ type: "text", value });
      return;
    }
    if (at) list.push({ type: "text", value: value.slice(0, at) });
    add("mark", {}, [{ type: "text", value: value.slice(at, at + words.length) }]);
    write(value.slice(at + words.length));
  };
  const split = text.split(PLACE);
  for (let i = 0; i < split.length; i += 2) {
    // Brackets and marks stay on the line of their formula.
    let value = split[i];
    if (i) value = value.slice(value.match(/^[.,;:?!)\]%]*/)[0].length);
    const formula = formulas[split[i + 1]];
    const before = formula ? value.match(/[([]*$/)[0] : "";
    value.slice(0, value.length - before.length).split("\n").forEach((line, n) => {
      if (n) add("br", {});
      write(line);
    });
    if (formula) add("formula", { formula, before, after: split[i + 2].match(/^[.,;:?!)\]%]*/)[0], found: Boolean(words) && lower(formula.source).includes(words) });
  }
  return list;
}

/** Puts the formulas back into the finished tree. Inside code they stay as they were typed. */
function putBack(node, formulas, words, code = node.tagName === "code") {
  node.children = node.children?.flatMap((child) => {
    if (child.type !== "text") {
      putBack(child, formulas, words, code || child.tagName === "code");
      return child;
    }
    if (code) return { type: "text", value: child.value.split(PLACE).map((part, i) => (i % 2 ? formulas[part].source : part)).join("") };
    return child.value.trim() ? pieces(child.value, formulas, words) : child;
  });
}

/** What students type is mostly plain text: no HTML, no code by four spaces, no heading by a line of "=". */
function plain() {
  const data = this.data();
  (data.micromarkExtensions ??= []).push({ disable: { null: ["codeIndented", "htmlFlow", "htmlText", "setextUnderline", "definition"] } });
}
const plugins = [plain];

/** "m*a*g" is a product, "> 0" and "+ 2as" are the next line of a calculation. */
const calm = (text) => text.split(/(`+[^`]*`+)/).map((part, i) => (i % 2 ? part : part
  .replace(/([\w)\]\uE001])\*(?=[\w([\uE000])/g, "$1\\*")
  .replace(/^(\s*)>(?=\s*[-=\d.\uE000])/gm, "$1\\>")
  .replace(/^(\s*)\+(?=\s)/gm, "$1\\+"))).join("");

const LONG = 18; // signs in a cell of a table, from here on it keeps some width
const RULE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const cells = (line) => line.trim().replace(/^\||\|$/g, "").replace(/\\\|/g, "\uE002").split("|").map((cell) => cell.trim().replace(/\uE002/g, "|"));

/** The lines of a note as [text] and [head, rows]. */
function blocks(text) {
  const lines = text.split("\n");
  const list = [];
  let from = 0;
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].includes("|") || !lines[i + 1].includes("|") || !RULE.test(lines[i + 1])) continue;
    let end = i + 2;
    while (lines[end]?.includes("|")) end++;
    const head = cells(lines[i]);
    list.push([lines.slice(from, i).join("\n")], [head, lines.slice(i + 2, end).map((line) => head.map((_, n) => cells(line)[n] || ""))]);
    from = end;
    i = end - 1;
  }
  list.push([lines.slice(from).join("\n")]);
  return list.filter(([first, rows]) => rows || first.trim());
}

function read(note, words) {
  const { text, formulas } = liftFormulas(note);
  const finish = [() => (tree) => putBack(tree, formulas, words)];
  // Markdown is called as a function: the pages show a note many times while they turn, but it is read only once.
  const show = (part, components = parts) => Markdown({ children: calm(part), remarkPlugins: plugins, rehypePlugins: finish, components });
  const line = (cell) => <span>{show(cell, { ...parts, p: ({ children }) => children })}</span>;
  return blocks(text).map(([first, rows], i) => (rows ? (
    <div key={i} className="nb-table">
      <table>
        <thead><tr data-keep="">{first.map((cell, n) => <th key={n} data-long={cell.length > LONG || undefined}>{line(cell)}</th>)}</tr></thead>
        <tbody>{rows.map((row, r) => <tr key={r} data-keep="">{row.map((cell, n) => <td key={n} data-long={cell.length > LONG || undefined}>{line(cell)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  ) : <div key={i} className="nb-words">{show(first)}</div>));
}

const known = new WeakMap();

/** The text of a note as it stands on the paper, with formulas, lists and tables. `words` are marked. */
export default function NoteText({ note, words = "" }) {
  let kept = known.get(note);
  if (kept?.words !== words) {
    kept = { words, text: read(note.note, words) };
    known.set(note, kept);
  }
  return <div className="nb-text">{kept.text}</div>;
}
