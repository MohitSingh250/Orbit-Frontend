// A formula is longer in its source than on the page.
const visibleLength = (text) => String(text ?? "").replace(/\\[a-zA-Z]+|[{}$\\^_]/g, "").length;

/** Short options stand two by two, long ones under each other. */
export const optionColumns = (options) => (options.every((o) => visibleLength(o.text) <= 32) ? "sm:grid-cols-2" : "");

/** Is the solution on the page? It opens by itself with a right answer, a revealed answer and a retired question. */
export const solutionOpen = (problem) => problem.solutionOpen ?? Boolean(problem.retired || (problem.revealed && !problem.solved));
