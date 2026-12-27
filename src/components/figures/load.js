import { createElement, lazy } from "react";

/** One drawing from a file with several. If the file cannot be loaded, the still picture of the question takes its place. */
export const from = (load) => (name) => lazy(() => load().then(
  (file) => ({ default: file[name] }),
  () => ({ default: ({ picture }) => picture && createElement("img", { src: picture.src, alt: picture.alt }) }),
));
