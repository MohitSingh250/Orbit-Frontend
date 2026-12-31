import Pager from "../../components/ui/Pager";

export default function AdminPager({ page, pages, total, onChange }) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <span>{total.toLocaleString("en-IN")} in total</span>
      <Pager page={page} pages={pages} onChange={onChange} />
    </div>
  );
}
