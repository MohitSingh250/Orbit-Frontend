/** Scrolls a row sideways so that the chosen item is in the middle. The page itself does not move. */
export function centerInRow(row, selector) {
  const item = row?.querySelector(selector);
  if (!item) return;
  const [outer, inner] = [row.getBoundingClientRect(), item.getBoundingClientRect()];
  row.scrollBy({ left: inner.left + inner.width / 2 - outer.left - outer.width / 2, behavior: "smooth" });
}
