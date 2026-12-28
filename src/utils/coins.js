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
