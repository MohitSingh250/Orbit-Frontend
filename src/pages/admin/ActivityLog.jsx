import Page from "../../components/ui/Page";
import { RowsSkeleton } from "../../components/ui/Skeleton";
import useAdminList from "../../hooks/useAdminList";
import { AREAS } from "../../utils/admin";
import AdminPager from "./AdminPager";
import ListTools, { CsvButton } from "./ListTools";
import LogLines from "./LogLines";

const ALL_AREAS = [["", "Everything"], ...Object.entries(AREAS)];

/** Who changed what. Nobody can change or delete these lines. */
export default function ActivityLog() {
  const list = useAdminList("/admin/log", "entries");
  const admins = [["", "All admins"], ...(list.data?.admins || []).map(({ _id, username }) => [_id, username])];
  const filtered = Boolean(list.filters.q || list.filters.area || list.filters.adminId);
  return (
    <Page width="full" title="Activity log" description="Everything that admins change is written down here. Nobody can delete a line." actions={<CsvButton list={list} name="log" />}>
      <ListTools list={list} search="Words, reason or name" picks={[["area", "Part", ALL_AREAS], ["adminId", "Admin", admins]]} />
      {list.loading && <RowsSkeleton rows={8} />}
      {list.error && <div role="alert" className="notice notice-error flex flex-wrap items-center justify-between gap-3">{list.error} <button type="button" onClick={list.reload} className="btn btn-sm btn-secondary">Try again</button></div>}
      {list.data && <div className={`transition-opacity ${list.stale ? "opacity-55" : ""}`}><LogLines days entries={list.rows} empty={filtered ? "Nothing found" : "Nothing yet"} /></div>}
      <AdminPager list={list} />
    </Page>
  );
}
