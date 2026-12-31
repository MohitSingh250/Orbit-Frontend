import { memo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

const FORMULA = /(\$\$[^$]+\$\$|\$[^$]+\$)/;
/** Pictures and signs of Markdown are only in the way in a line of a list, and so is half a formula at the end. */
const plain = (text) => text.replace(/!\[[^\]]*\]\([^)]*\)/g, "Picture").replace(/[#*`>]+/g, "").replace(/\$.*$/s, "…").replace(/\s+/g, " ");

/** The words of a question or a post in one line, with its formulas as formulas.
    "relative" keeps the copy for screen readers inside the line, so that a long line cannot make a phone page wider. */
export default memo(function MathLine({ children }) {
  return String(children ?? "").split(FORMULA).map((part, i) => (
    i % 2
      ? <span key={i} className="relative" dangerouslySetInnerHTML={{ __html: katex.renderToString(part.replace(/^\$+|\$+$/g, ""), { throwOnError: false }) }} />
      : plain(part)
  ));
});
