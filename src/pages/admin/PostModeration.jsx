import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Trash2 } from "lucide-react";
import api from "../../api";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import { amount } from "../../utils/admin";
import { timeAgo } from "../../utils/format";
import ActionModal from "./ActionModal";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import ListTools, { Parts } from "./ListTools";
import MathLine from "./MathLine";
import RowMenu from "./RowMenu";
import Who from "./Who";

const DEFAULTS = { kind: "discussion", sort: "newest" };
const KINDS = [["discussion", "Discussions"], ["comment", "Comments"], ["solution", "Solutions"]];
const WORDS = { discussion: "post", comment: "comment", solution: "solution" };
const LOST = { discussion: "The post and all its comments are deleted for everybody.", comment: "The comment is deleted for everybody.", solution: "The solution is deleted for everybody." };
const PICKS = [["sort", "Order", [["newest", "Newest first"], ["votes", "Most votes"]]]];

export default function PostModeration() {
  const list = useAdminList("/admin/posts", "posts", { defaults: DEFAULTS });
  const [deleting, setDeleting] = useState(null);
  const { kind } = list.filters;

  const columns = [
    {
      name: "Post", main: true,
      cell: ({ title, text, link }) => (
        <>
          <Link to={link} className="adm-name block truncate"><MathLine>{title || text}</MathLine></Link>
          {title && text && <span className="block truncate text-[13px] text-faint"><MathLine>{text}</MathLine></span>}
        </>
      ),
    },
    { name: "Author", from: "sm", width: 190, cell: ({ author }) => <Who user={author} /> },
    ...(kind === "discussion" ? [{ name: "Category", from: "lg", width: 130, cell: ({ category }) => category || "–" }] : []),
    { name: "Votes", from: "md", right: true, width: 72, cell: ({ votes }) => amount(votes) },
    ...(kind === "discussion" ? [{ name: "Replies", from: "lg", right: true, width: 82, cell: ({ replies }) => amount(replies) }] : []),
    { name: "When", from: "md", width: 134, cell: ({ createdAt }) => timeAgo(createdAt) },
    { name: "Actions", tools: true, width: 56, cell: (post) => <RowMenu label="Actions for this post" items={[["Open on the site", ArrowUpRight, post.link], ["Delete", Trash2, () => setDeleting(post), true]]} /> },
  ];
  return (
    <Page width="full" title="Posts" description="What students write: discussions, comments and solutions.">
      <ListTools list={list} search="Words or author" picks={PICKS}>
        <Parts list={list} name="kind" options={KINDS} counts={list.data?.counts} label="Kind of post" />
      </ListTools>
      <AdminTable list={list} columns={columns} empty="No posts found" label="Posts" />
      <AdminPager list={list} />
      {deleting && (
        <ActionModal
          title={`Delete this ${WORDS[deleting.kind]}?`} description={LOST[deleting.kind]} action="Delete" danger onClose={() => setDeleting(null)}
          fields={[{ name: "reason", label: "Reason (optional)", as: "textarea", rows: 3, maxLength: 200, hint: deleting.author ? `With a reason, ${deleting.author.username} gets a message.` : undefined }]}
          onSubmit={async ({ reason }) => {
            const { data } = await api.delete(`/admin/posts/${deleting.kind}/${deleting._id}`, { data: { reason } });
            list.reload();
            return data.message;
          }}
        >
          <blockquote className="max-h-32 overflow-y-auto pl-4 border-l-2 border-line text-sm text-muted"><MathLine>{deleting.title || deleting.text}</MathLine></blockquote>
        </ActionModal>
      )}
    </Page>
  );
}
