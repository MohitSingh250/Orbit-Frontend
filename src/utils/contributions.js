import { CircleHelp, Flag, Lightbulb, ShieldAlert } from "lucide-react";

/** What a student can send to the admins, and the coins it brings. The server knows the same names. */
export const TYPES = [
  { id: "question", Icon: CircleHelp, label: "JEE question", reward: 1000, title: "What is the question about?", hint: "Write the full question, the options if any, the correct answer and a short solution." },
  { id: "solution", Icon: Lightbulb, label: "Solution", reward: 100, title: "Which problem does it solve?", hint: "Explain the solution step by step, and link the problem it belongs to." },
  { id: "issue", Icon: Flag, label: "Content issue", reward: 100, title: "What is wrong?", hint: "Say what is wrong and what it should be, and link the page." },
  { id: "violation", Icon: ShieldAlert, label: "Contest violation", reward: 100, title: "What did you see?", hint: "Say which contest it was, who was involved and what you saw." },
];
export const typeOf = (id) => TYPES.find((type) => type.id === id);

/** Where a contribution stands: [the word, its colour, how many of the three steps are done]. */
export const STATUS = { pending: ["In review", "text-medium", 1], approved: ["Approved", "text-success", 3], rejected: ["Not accepted", "text-danger", 2] };

const LONG = 160; // Letters of a text with which the lamp is fully on
/** How bright the lamp burns, from 0 to 1: a quarter for a title, the rest for the text. */
export const lightOf = ({ title, content }) => (title.trim() ? 0.25 : 0) + Math.min(1, content.trim().length / LONG) * 0.75;
