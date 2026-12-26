import EmptyState from "../../components/EmptyState";
import { RowsSkeleton } from "../../components/ui/Skeleton";

// The last column stays in sight while a wide table scrolls sideways on small screens.
const PINNED = "max-lg:sticky max-lg:right-0 max-lg:bg-surface";

/** The table of an admin list, with its loading, error and empty states. `columns` holds names; the last one is on the right. */
export default function AdminTable({ columns, loading, error, empty, minWidth = "min-w-[640px]", children }) {
  if (loading) return <div className="card overflow-hidden"><RowsSkeleton rows={8} /></div>;
  if (error) return <p role="alert" className="notice notice-error">{error}</p>;
  if (empty) return <div className="card"><EmptyState compact title={empty} /></div>;
  return (
    <div className="card overflow-x-auto">
      <table className={`table ${minWidth}`}>
        <thead>
          <tr>{columns.map((name, i) => <th key={name} className={i === columns.length - 1 ? `text-right ${PINNED}` : ""}>{name}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

/** Icon buttons at the end of a row. */
export const RowActions = ({ children }) => <td className={`py-2! ${PINNED}`}><div className="flex items-center justify-end gap-0.5">{children}</div></td>;
