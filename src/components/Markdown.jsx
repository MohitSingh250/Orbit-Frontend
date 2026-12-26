import React from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

const remarkPlugins = [remarkMath];
const rehypePlugins = [[rehypeKatex, { throwOnError: false }]];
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
