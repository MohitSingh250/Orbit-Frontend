/** For a row of tabs: the arrow keys choose the tab beside the `active` one of `count` tabs, and go on at the other end. */
export const tabKeys = (count, active, onChoose) => (e) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const next = (active + step + count) % count;
  onChoose(next);
  e.currentTarget.children[next]?.focus({ preventScroll: true });
};
