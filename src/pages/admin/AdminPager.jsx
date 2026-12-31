import Pager from "../../components/ui/Pager";
import { amount } from "../../utils/admin";

/** Which rows of how many are shown, and the way to the others. */
export default function AdminPager({ list: { rows, page, pages, limit, total, set } }) {
  if (!rows.length) return null;
  const first = (page - 1) * limit + 1;
  const open = (next) => {
    set({ page: next });
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="mt-4 px-1 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <span>{pages > 1 ? `${amount(first)} to ${amount(first + rows.length - 1)} of ${amount(total)}` : `${amount(total)} in all`}</span>
      <Pager page={page} pages={pages} onChange={open} />
    </div>
  );
}
