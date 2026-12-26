import EmptyState from "../../components/EmptyState";
import Page from "../../components/ui/Page";
import { CardsSkeleton } from "../../components/ui/Skeleton";
import useAdminQueue from "../../hooks/useAdminQueue";
import StatusFilter from "./StatusFilter";

/** A list of things that wait for an admin. `Card` gets `item` and `onDone`. */
export default function AdminQueue({ title, description, url, name, statuses, Card }) {
  const { status, setStatus, items, error, reload } = useAdminQueue(url, name);
  return (
    <Page width="medium" title={title} description={description} actions={<StatusFilter status={status} onStatus={setStatus} statuses={statuses} />}>
      {error && <p role="alert" className="notice notice-error">{error}</p>}
      {!items && !error && <CardsSkeleton cards={3} height="h-36" className="space-y-4" />}
      {items?.length === 0 && <div className="card"><EmptyState compact title={`No ${status} ${name}`.replace("  ", " ")} /></div>}
      <div className="space-y-4">{items?.map((item) => <Card key={item._id} item={item} onDone={reload} />)}</div>
    </Page>
  );
}
