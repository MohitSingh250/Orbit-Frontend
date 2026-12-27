/** Where the cards of a chapter stand, in the order they are drawn. */
export const CARD_STATES = [
  ["learned", "Learned", "bg-success border-success"],
  ["waiting", "Comes back later", "bg-fill-hover border-faint"],
  ["due", "Due today", "bg-brand border-brand"],
  ["fresh", "New", "border-faint opacity-50"],
];

export const cardCounts = ({ total, due, fresh, learned }) => ({ learned, waiting: total - due - fresh - learned, due, fresh });

/** When a card comes back if it is known now: "in 3 days". `days` is null when that was its last round. */
export const comesBack = (days) => (days === null ? "learned" : `in ${days} days`);
