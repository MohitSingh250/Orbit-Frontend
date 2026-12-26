import { Atom, FlaskConical, Layers, Pi } from "lucide-react";

const SUBJECTS = {
  physics: { color: "var(--accent-blue)", Icon: Atom },
  chemistry: { color: "var(--accent-purple)", Icon: FlaskConical },
  maths: { color: "var(--brand-text)", Icon: Pi },
};
const OTHER = { color: "var(--color-easy)", Icon: Layers };

/** One colour and icon per subject, the same everywhere on the site. */
export const subjectStyle = (name = "") => SUBJECTS[name.toLowerCase().replace("mathematics", "maths")] || OTHER;

/** The server calls a problem without a subject "Unknown". */
export const subjectName = (name) => (name === "Unknown" ? "Other" : name);

const TOPIC_WORDS = [
  ["physics", /physic|mechanic|electro|vector|optic|wave/i],
  ["chemistry", /chem|organic|mole|carbon/i],
  ["maths", /math|calculus|trigono|algebra|geometry/i],
];

/** The subject of a study plan or quest, guessed from its title. Undefined when it covers several. */
export const topicSubject = (title = "") => TOPIC_WORDS.find(([, words]) => words.test(title))?.[0];
export const topicStyle = (title) => subjectStyle(topicSubject(title));
