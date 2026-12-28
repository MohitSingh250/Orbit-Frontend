/** The small ship of the quests. It points to the right around its own middle; `--fire` (0 to 1) is the length of its flame. */
export default function Ship() {
  return (
    <svg viewBox="-34 -14 50 28" width="50" height="28" fill="none" className="absolute -left-[34px] -top-[14px] overflow-visible">
      <path d="M-11 -2.6C-20 -2.2 -26 -1 -32 0C-26 1 -20 2.2 -11 2.6Z" fill="var(--brand-orange)" className="ship-fire" />
      <path d="M-3 -5L-12 -11.5L-9.5 -4ZM-3 5L-12 11.5L-9.5 4Z" fill="var(--brand-orange)" />
      <path d="M14.5 0C10 -5 3 -6.6 -9 -5.2Q-12.4 0 -9 5.2C3 6.6 10 5 14.5 0Z" fill="var(--text-primary)" stroke="var(--bg-secondary)" strokeWidth="1.5" />
      <circle cx="3" r="2.5" fill="var(--bg-secondary)" />
    </svg>
  );
}
