import { useNavigate } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import { RowsSkeleton } from "../../components/ui/Skeleton";

/** The boxes that choose rows for something that is done with all of them. `choice` comes from useChoice(). */
const Box = ({ label, checked, onChange }) => <input type="checkbox" aria-label={label} checked={checked} onChange={onChange} onClick={(e) => e.stopPropagation()} className="adm-check" />;

// From the narrowest list to the widest. The last column in sight gets the round end of the row, whatever its size hides.
const SIZES = ["xs", "sm", "md", "lg", "xl"];
const inSight = ({ from = "xs", until }, size) => SIZES.indexOf(size) >= SIZES.indexOf(from) && (!until || SIZES.indexOf(size) < SIZES.indexOf(until));
const endsOf = (columns) => {
  const last = SIZES.map((size) => columns.findLastIndex((column) => inSight(column, size)));
  return columns.map((_, i) => SIZES.filter((_size, at) => last[at] === i).join(" ") || undefined);
};

/**
 * The rows of an admin list, with its loading, error and empty states. `list` comes from useAdminList(), or is { rows, loading, error }.
 * A column is { name, cell(row), width, main, right, tools, from }: `width` in pixels (the main one takes the rest), and `from`
 * is the size ("sm", "md", "lg", "xl") from which on there is room for it. `open` gives the address behind a row.
 */
export default function AdminTable({ columns, list, empty = "Nothing found", emptyText, open, choice, label }) {
  const navigate = useNavigate();
  const { rows, loading, error, stale, reload } = list;
  if (loading) return <RowsSkeleton rows={8} />;
  if (error) {
    return (
      <div role="alert" className="notice notice-error flex flex-wrap items-center justify-between gap-3">
        {error} {reload && <button type="button" onClick={() => reload()} className="btn btn-sm btn-secondary">Try again</button>}
      </div>
    );
  }
  if (!rows.length) return <EmptyState compact title={empty} text={emptyText} />;

  const onRow = (row) => (e) => {
    if (e.target.closest("a, button, input, select, label") || window.getSelection().toString()) return;
    navigate(open(row));
  };
  const ends = endsOf(columns);
  const place = ({ width, right, from, until, main, tools }, i) => ({
    "data-end": ends[i],
    "data-right": right || tools || undefined, "data-from": from, "data-until": until, "data-main": main || undefined, "data-tools": tools || undefined, style: width ? { width } : undefined,
  });
  return (
    <div className="adm-list">
      <table className="adm-table" aria-label={label} data-stale={stale || undefined}>
        <thead>
          <tr>
            {choice && <th style={{ width: 46 }}><Box label="Choose all" checked={rows.every(({ _id }) => choice.has(_id))} onChange={() => choice.all(rows)} /></th>}
            {columns.map((column, i) => <th key={column.name} {...place(column, i)}>{column.tools ? <span className="sr-only">{column.name}</span> : column.name}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id} data-open={open ? "" : undefined} data-chosen={choice?.has(row._id) || undefined} onClick={open ? onRow(row) : undefined}>
              {choice && <td><Box label="Choose this row" checked={choice.has(row._id)} onChange={() => choice.toggle(row._id)} /></td>}
              {columns.map((column, i) => <td key={column.name} {...place(column, i)}>{column.cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
