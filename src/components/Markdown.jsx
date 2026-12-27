import React from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

/** The "?" or "." right after a formula joins its last part, so it never stands alone on the next line. */
const keepMarks = () => function join({ children = [] }) {
  children.forEach((node, i) => {
    const formula = node.properties?.className?.includes?.("katex");
    const after = children[i + 1];
    const mark = formula && after?.type === "text" && after.value.match(/^[.,;:?!)]+/)?.[0];
    if (!formula) join(node);
    const last = mark && node.children.at(-1)?.children?.at(-1);
    if (!last?.children) return;
    last.children.push({ type: "element", tagName: "span", properties: { className: ["math-mark"] }, children: [{ type: "text", value: mark }] });
    after.value = after.value.slice(mark.length);
  });
};

const remarkPlugins = [remarkMath];
const rehypePlugins = [[rehypeKatex, { throwOnError: false }], keepMarks];
const inlineComponents = { p: ({ children }) => <>{children}</> };

/**
 * Markdown with LaTeX. `inline` drops the paragraph wrapper, for text inside buttons and rows.
 * `className` adds a wrapper with article styling.
 */
export default function Markdown({ children, inline = false, className }) {
  const content = (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      rehypePlugins={rehypePlugins}
      components={inline ? inlineComponents : undefined}
    >
      {String(children ?? "")}
    </ReactMarkdown>
  );
  return className === undefined ? content : <div className={`prose prose-theme max-w-none ${className}`}>{content}</div>;
}
