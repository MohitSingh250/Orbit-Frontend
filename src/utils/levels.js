/** The six steps of the question bank. The server knows the same ones. */
export const LEVELS = [
  { id: 1, name: "Foundation", about: "One idea at a time" },
  { id: 2, name: "Basic", about: "One formula, used directly" },
  { id: 3, name: "Intermediate", about: "Two steps, or an idea that is easy to get wrong" },
  { id: 4, name: "JEE Main", about: "The length and the traps of a JEE Main question" },
  { id: 5, name: "JEE Advanced", about: "Several ideas in one question" },
  { id: 6, name: "Expert", about: "The hardest kind of question, to be taken slowly" },
];
export const levelName = (id) => LEVELS.find((level) => level.id === Number(id))?.name || "";

/** How often JEE Advanced asks a chapter, in words. */
export const ADVANCED = ["Not in the syllabus", "Asked now and then", "Asked in some years", "Asked almost every year"];
