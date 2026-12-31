import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Archive, ArchiveRestore, ArrowUpRight, Crown, FileUp, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import Level from "../../components/ui/Level";
import Page from "../../components/ui/Page";
import useAdminList from "../../hooks/useAdminList";
import useChoice from "../../hooks/useChoice";
import useLoaded from "../../hooks/useLoaded";
import { amount } from "../../utils/admin";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import AdminPager from "./AdminPager";
import AdminTable from "./AdminTable";
import { bulkChange, CHANGES, removeProblem } from "./bulk";
import ListTools, { CsvButton, Parts } from "./ListTools";
import RowMenu from "./RowMenu";

const DEFAULTS = { sort: "newest" };
const USAGE = [["", "All in use"], ["practice", "Practice"], ["contest", "Contests"], ["quest", "Quests"], ["archived", "Retired"]];
const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const DIFFICULTY = [["", "Any difficulty"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];
const SORTS = [["newest", "Newest first"], ["attempts", "Most answered"], ["hardest", "Hardest first"], ["disliked", "Most disliked"]];

export default function ProblemManagement() {
  const list = useAdminList("/admin/problems", "problems", { defaults: DEFAULTS });
  const choice = useChoice();
  const { data: syllabus } = useLoaded("/syllabus");
  const [busy, setBusy] = useState(false);
  const { subject = "", usage = "" } = list.filters;
  const { clear } = choice;
  const view = JSON.stringify([list.query, list.page]);
  useEffect(clear, [view, clear]); // Only rows that are in sight can be changed together

  const counts = list.data?.counts;
  const all = counts && { ...counts, "": counts.practice + counts.contest + counts.quest };
  const chapters = (syllabus?.chapters || []).filter((chapter) => !subject || chapter.subject === subject);
  const chapterName = (id) => syllabus?.chapters?.find((chapter) => chapter.id === id)?.name;
  const picks = [
    ["subject", "Subject", [["", "All subjects"], ...SUBJECTS.map((name) => [name, name])]],
    ["chapter", "Chapter", [["", "All chapters"], ...chapters.map(({ id, name }) => [id, name])]],
    ["difficulty", "Difficulty", DIFFICULTY],
    ["premium", "Access", [["", "Free and Premium"], ["1", "Premium only"]]],
    ["sort", "Order", SORTS],
  ];

  const change = async (ids, action) => {
    setBusy(true);
    if (await bulkChange(ids, action)) {
      clear();
      list.reload();
    }
    setBusy(false);
  };
  const remove = async (problem) => (await removeProblem(problem)) && list.reload();

  const columns = [
    {
      name: "Question", main: true,
      cell: ({ _id, title, isPremium, subject: name }) => (
        <span className="flex items-center gap-2.5 min-w-0">
          <span title={name} className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(name).color }} />
          <Link to={`/admin/problems/edit/${_id}`} className="adm-name adm-title min-w-0 truncate">{title}</Link>
          {isPremium && <Crown size={14} aria-label="Premium" className="shrink-0 text-medium" />}
        </span>
      ),
    },
    { name: "Chapter", from: "lg", width: 220, cell: ({ chapter, topics }) => <span className="text-[13.5px]">{chapterName(chapter) || topics?.[0] || "–"}</span> },
    { name: "Answers", from: "md", right: true, width: 90, cell: ({ attempts }) => amount(attempts) },
    { name: "Right", from: "sm", right: true, width: 76, cell: ({ acceptance }) => (acceptance === null ? "–" : `${acceptance}%`) },
    { name: "Likes", from: "xl", right: true, width: 100, cell: ({ likes, dislikes }) => <span title={`${amount(likes)} likes, ${amount(dislikes)} dislikes`}>{amount(likes)} <span className="text-faint">/ {amount(dislikes)}</span></span> },
    { name: "Level", right: true, width: 72, cell: (problem) => <Level problem={problem} className="!text-sm" /> },
    {
      name: "Actions", tools: true, width: 56,
      cell: (problem) => {
        const retired = (problem.usage || usage) === "archived";
        return (
          <RowMenu
            label={`Actions for ${problem.title}`}
            items={[
              ["Edit", Pencil, `/admin/problems/edit/${problem._id}`],
              ["Open on the site", ArrowUpRight, `/problems/${problem._id}`],
              [problem.isPremium ? "Make free" : "Make Premium", Crown, () => change([problem._id], problem.isPremium ? "free" : "premium")],
              problem.usage === "practice" && ["Keep for contests", Trophy, () => change([problem._id], "to-contest")],
              retired ? ["Bring back", ArchiveRestore, () => change([problem._id], "restore")] : ["Retire", Archive, () => change([problem._id], "archive")],
              ["Delete", Trash2, () => remove(problem), true],
            ]}
          />
        );
      },
    },
  ];
  const actions = usage === "archived" ? ["restore"] : ["premium", "free", ...(usage === "contest" ? ["to-practice"] : usage === "quest" ? [] : ["to-contest"]), "archive"];
  return (
    <Page
      width="full" title="Problems"
      actions={(
        <>
          <CsvButton list={list} name="problems" />
          <Link to="/admin/problems/import" className="btn btn-secondary"><FileUp size={16} /> Import</Link>
          <Link to="/admin/problems/create" className="btn btn-primary"><Plus size={17} /> New problem</Link>
        </>
      )}
    >
      <div className="mb-3"><Parts list={list} name="usage" options={USAGE} counts={all} label="Where questions are used" /></div>
      <ListTools list={list} search="Words of the question" picks={picks} />
      <AdminTable list={list} columns={columns} choice={choice} open={({ _id }) => `/admin/problems/edit/${_id}`} empty="No questions found" emptyText="Try other words, or fewer filters." label="Questions" />
      {choice.ids.length > 0 && (
        <div role="region" aria-label="Chosen questions" className="adm-chosen">
          <b className="mr-2 font-semibold">{plural(choice.ids.length, "question")}</b>
          {actions.map((action) => <button key={action} type="button" disabled={busy} onClick={() => change(choice.ids, action)} className="btn btn-sm btn-secondary">{CHANGES[action].label}</button>)}
          <button type="button" onClick={clear} className="btn btn-sm btn-ghost">Clear</button>
        </div>
      )}
      <AdminPager list={list} />
    </Page>
  );
}
