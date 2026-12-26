export default function AdminPager({ page, pages, total, onChange }) {
  const buttonClass = "px-4 py-2 rounded-xl bg-[#282828] border border-[#3E3E3E] disabled:opacity-40";
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-[#8A8A8A]">
      <span>{total.toLocaleString()} in total</span>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          <button className={buttonClass} disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
          <span>Page {page} of {pages}</span>
          <button className={buttonClass} disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
