import { plural } from "./format";

/** Where a card can stand, in the order of a pile from its top to its bottom. */
export const CARD_STATES = ["due", "new", "later", "learned"];

export const cardCounts = ({ total, due, fresh, learned }) => ({ due, new: fresh, later: total - due - fresh - learned, learned });

const WORDS = { due: "due", new: "new", later: "back later", learned: "learned" };
/** "12 cards: 1 due, 6 new, 5 learned", or "12 cards, all new". */
export function inWords(chapter) {
  const counts = cardCounts(chapter);
  const states = CARD_STATES.filter((state) => counts[state] > 0);
  const cards = plural(chapter.total, "card");
  return states.length === 1 ? `${cards}, all ${WORDS[states[0]]}` : `${cards}: ${states.map((state) => `${counts[state]} ${WORDS[state]}`).join(", ")}`;
}

/** When a card comes back if it is known now: "in 3 days". `days` is null when that was its last round. */
export const comesBack = (days) => (days === null ? "learned" : `in ${days} days`);
