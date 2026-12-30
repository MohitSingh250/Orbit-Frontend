/** The balance after every entry of the history, the oldest first. It is counted back from the balance of today. */
export function balancePath(balance, history) {
  let after = balance;
  const points = history.map((tx) => {
    const point = { at: new Date(tx.createdAt).getTime(), balance: after, tx };
    after -= tx.type === "earn" ? tx.amount : -tx.amount;
    return point;
  });
  return { points: points.reverse(), start: after };
}

/** The sum of a list of { amount }. */
export const coinSum = (coins = []) => coins.reduce((sum, { amount }) => sum + amount, 0);

/**
 * Tells the whole site that a problem was solved or a day was brought back: the streak in the header grows and the balance changes.
 * `balance` comes with the answer of the server.
 */
export const announceSolved = ({ balance } = {}) => window.dispatchEvent(new CustomEvent("orbit:solved", { detail: { balance } }));
