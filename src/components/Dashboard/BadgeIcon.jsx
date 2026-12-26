const SIZES = { md: "w-14 h-14 text-2xl", lg: "w-[72px] h-[72px] text-4xl" };

/** A badge icon is either an emoji or an image address. */
export default function BadgeIcon({ badge, size = "md" }) {
  const isImage = /^(https?:|\/)/.test(badge.icon || "");
  return (
    <div title={badge.name} className={`${SIZES[size]} rounded-2xl flex items-center justify-center bg-[var(--bg-tertiary)] border border-[var(--border-primary)]`}>
      {isImage ? (
        <img src={badge.icon} alt={badge.name} className="w-3/4 h-3/4 object-contain" />
      ) : (
        <span role="img" aria-label={badge.name}>{badge.icon || "🏅"}</span>
      )}
    </div>
  );
}
