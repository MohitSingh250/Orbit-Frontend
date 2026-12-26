import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import api from "../../api";
import Page from "../../components/ui/Page";
import SearchBox from "../../components/ui/SearchBox";
import confirmAction from "../../utils/confirm";
import { errorMessage } from "../../utils/errors";
import AdminTable, { RowActions } from "./AdminTable";

export default function DiscussionModeration() {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/admin/discussions")
      .then((res) => setDiscussions(res.data?.discussions ?? []))
      .catch((err) => toast.error(errorMessage(err, "Could not load discussions")))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async ({ _id, title }) => {
    if (!(await confirmAction({ title: `Delete "${title}"?`, text: "The post and its comments are deleted.", action: "Delete", danger: true }))) return;
    try {
      await api.delete(`/admin/discussions/${_id}`);
      setDiscussions(discussions.filter((d) => d._id !== _id));
    } catch (err) {
      toast.error(errorMessage(err, "Failed to delete discussion"));
    }
  };

  const words = search.toLowerCase();
  const shown = discussions.filter((d) => `${d.title || ""}\n${d.content || ""}`.toLowerCase().includes(words));

  return (
    <Page title="Discussions" actions={<SearchBox value={search} onChange={setSearch} label="Search discussions" />}>
      <AdminTable columns={["Post", "Author", "Votes", "Actions"]} loading={loading} empty={shown.length === 0 && "No discussions found"}>
        {shown.map((discussion) => (
          <tr key={discussion._id}>
            <td className="max-w-[420px]">
              <Link to={`/discuss/${discussion._id}`} className="font-semibold hover:text-brand-text transition-colors">{discussion.title}</Link>
              <p className="text-[13px] text-faint truncate">{discussion.content}</p>
            </td>
            <td className="text-muted">{discussion.author?.username || "Unknown"}</td>
            <td className="text-muted">{discussion.upvotes?.length || 0}</td>
            <RowActions><button onClick={() => handleDelete(discussion)} title="Delete discussion" aria-label="Delete discussion" className="icon-btn hover:!text-danger"><Trash2 size={17} /></button></RowActions>
          </tr>
        ))}
      </AdminTable>
    </Page>
  );
}
