// Premium in one place: who has it, and how a page asks for it.

/** Whether everything that Premium opens is open for this student. Admins have it too. */
export const hasPremium = (user) => Boolean(user?.isPremium || user?.roles?.includes("admin"));

let handler = null;
export const setPremiumHandler = (next) => {
  handler = next;
};
/** Shows the ways to get Premium. `title` and `text` say what the student wanted to do. */
export const askPremium = (reason = {}) => handler?.(reason);

/** True when the server refused something only because it needs Premium. */
export const needsPremium = (err) => err?.response?.data?.reason === "premium";
