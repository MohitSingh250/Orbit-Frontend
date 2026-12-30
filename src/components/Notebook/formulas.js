import katex from "katex";
import "katex/dist/katex.min.css";
import { LINE } from "./paper";

// $$...$$ and \[...\] stand on their own line, $...$ and \(...\) stand in the text. "\$" is only a dollar sign.
const FORMULA = /\\\$|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$((?:\\[\s\S]|[^$\\])+)\$(?!\d)/g;
const SIZE = 18.56; // pixels of 1em in a formula
const drawn = new Map();

/** "$5 for tea and $" is about money and not a formula. */
const isText = (tex) => /\n\s*\n/.test(tex) || (!/[\\^_={}]/.test(tex) && (/^\s|\s$/.test(tex) || /(^|\s)[a-z]{2,}(?=\s|$)/i.test(tex)));

/** One formula as HTML, with the lines of the paper it needs above and below the line it stands on. Null when it has a mistake. */
function draw(tex, display) {
  const key = `${display}${tex}`;
  if (drawn.has(key)) return drawn.get(key);
  let result = null;
  try {
    const html = katex.renderToString(tex, { displayMode: display, strict: false, maxSize: 8, errorColor: "currentcolor" }).replace(/^<span class="katex-display">([\s\S]*)<\/span>$/, "$1");
    let [up, down] = [0, 0];
    for (const [, high, low] of html.matchAll(/class="strut" style="height:([\d.]+)em;(?:vertical-align:(-?[\d.]+)em;)?"/g)) {
      down = Math.max(down, -(low || 0));
      up = Math.max(up, Number(high) + Number(low || 0));
    }
    const lines = (size, free) => Math.max(0, Math.ceil((size * SIZE - free) / LINE));
    result = { html, up, above: lines(up, 21), below: lines(down, 13.5) };
  } catch {
    // It is shown as it was typed.
  }
  drawn.set(key, result);
  return result;
}

/** Between these two signs stands the number of a formula that was taken out of the text. */
export const PLACE = /\uE000(\d+)\uE001/;

/** Takes the formulas out of a note, so that Markdown does not change them. */
export function liftFormulas(note) {
  const text = note.replace(/[\uE000\uE001]/g, "");
  const formulas = [];
  let rest = "";
  let at = 0;
  FORMULA.lastIndex = 0;
  for (let match = FORMULA.exec(text); match; match = FORMULA.exec(text)) {
    const [source, ...parts] = match;
    const kind = parts.findIndex((part) => part !== undefined);
    if (kind < 0) continue;
    if (isText(parts[kind])) {
      FORMULA.lastIndex = match.index + 1;
      continue;
    }
    const display = kind < 2;
    rest += `${text.slice(at, match.index)}\uE000${formulas.length}\uE001`;
    at = FORMULA.lastIndex;
    formulas.push({ source, display, ...draw(parts[kind].trim(), display) });
  }
  return { text: rest + text.slice(at), formulas };
}
