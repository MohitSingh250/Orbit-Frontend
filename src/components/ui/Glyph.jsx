/** Small coloured pictures for places that should be found at once. They are decoration: the name stands beside them. */
const PAPER = "#F4F2EF";
const PICTURES = {
  lists: (
    <>
      <rect x="9" y="6" width="22" height="8" rx="3" fill="var(--text-tertiary)" />
      <rect x="6" y="9" width="28" height="26" rx="5" fill={PAPER} />
      {[["easy", 16], ["medium", 22], ["hard", 28]].map(([level, y]) => <g key={level} fill={`var(--color-${level})`}><circle cx="12.5" cy={y} r="1.9" /><rect x="17" y={y - 1.5} width="12" height="3" rx="1.5" /></g>)}
    </>
  ),
  favorites: (
    <>
      <path d="M5 12a4 4 0 0 1 4-4h6.2a4 4 0 0 1 2.9 1.2L20 11h11a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" fill="var(--text-tertiary)" />
      <path d="M5 17a3 3 0 0 1 3-3h24a3 3 0 0 1 3 3v12a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z" fill="#6F6A64" />
      <path d="m20 16.2 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7Z" fill="#F2C14E" />
    </>
  ),
  notebook: (
    <>
      <rect x="12" y="6" width="22" height="28" rx="4" fill={PAPER} />
      <rect x="7" y="6" width="24" height="28" rx="4" fill="#3B9FE0" />
      <path d="M7 10a4 4 0 0 1 4-4h1.5v28H11a4 4 0 0 1-4-4Z" fill="#1F74AD" />
      <path d="M19 6h7v12l-3.5-2.8L19 18Z" fill="#FFE3B0" />
    </>
  ),
  progress: (
    <>
      <circle cx="19" cy="21" r="14" fill="#1C8E5A" />
      <path d="M19 21V7a14 14 0 1 1-13.3 9.7Z" fill="#54C487" />
      <path d="M22.5 17.5V4A13.5 13.5 0 0 1 36 17.5Z" fill="#B9F0D2" />
    </>
  ),
  revision: (
    <>
      <circle cx="20" cy="20" r="15" fill="#6A2F86" />
      <circle cx="20" cy="20" r="15" fill="#BD72D8" opacity="0.7" />
      <path d="M12.2 20a7.8 7.8 0 1 0 2.3-5.5" stroke={PAPER} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M12.3 9.8v6.4h6.4" stroke={PAPER} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  ),
  coins: (
    <>
      <circle cx="20" cy="20" r="15.5" fill="#B4780F" />
      <circle cx="20" cy="19" r="15" fill="#F2C14E" />
      <circle cx="20" cy="19" r="11.5" stroke="#B4780F" strokeWidth="1.4" fill="none" opacity="0.6" />
      <circle cx="19" cy="20" r="6" stroke="#7A4E05" strokeWidth="2.4" fill="none" />
      <circle cx="24" cy="14.5" r="2.8" fill="#7A4E05" />
    </>
  ),
  crown: (
    <>
      <path d="M6 13.5 12.8 19 20 8l7.2 11L34 13.5 31 29H9Z" fill="#F2C14E" stroke="#F2C14E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 29h22v3.5a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 9 32.5Z" fill="#B4780F" />
      <circle cx="20" cy="23" r="2.8" fill="#FF8F3F" /><circle cx="13.5" cy="24" r="1.7" fill="#7A4E05" /><circle cx="26.5" cy="24" r="1.7" fill="#7A4E05" />
    </>
  ),
};

export default function Glyph({ name, size = 38, className = "" }) {
  return <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className={`glyph shrink-0 ${className}`}>{PICTURES[name]}</svg>;
}
