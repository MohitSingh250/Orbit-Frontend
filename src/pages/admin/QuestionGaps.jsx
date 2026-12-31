import { useState } from "react";
import { Link } from "react-router-dom";
import { FileUp } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import Bar from "../../components/ui/Bar";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import { amount } from "../../utils/admin";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import { questionsOf } from "../../utils/syllabus";
import AdminTable from "./AdminTable";
import Figures from "./Figures";

const SUBJECTS = ["", "Physics", "Chemistry", "Maths"];
const FIRST = 15; // Rows before "Show all"
const count = (c) => c.practice + c.contest;

const UNSORTED = [
  { name: "Question", main: true, cell: ({ _id, title }) => <Link to={`/admin/problems/edit/${_id}`} className="adm-name adm-title">{title}</Link> },
  { name: "Subject", from: "sm", width: 130, cell: ({ subject }) => subject || "None" },
  { name: "Topics", from: "md", width: 300, cell: ({ topics }) => topics.join(", ") || "None" },
];

/** Which chapters need more questions, the most urgent first. */
export default function QuestionGaps() {
  const { data, error, reload } = useLoaded("/admin/coverage");
  const [subject, setSubject] = useState("");
  const [all, setAll] = useState(false);
  const [allUnsorted, setAllUnsorted] = useState(false);
  if (error) return <EmptyState title="The question gaps did not load" text={error}><button type="button" onClick={reload} className="btn btn-secondary">Try again</button></EmptyState>;
  if (!data) return <PageSkeleton />;

  const { chapters, enough, total, unsorted, unsortedCount } = data;
  const shown = chapters.filter((c) => !subject || c.subject === subject);
  const open = (name) => chapters.filter((c) => (!name || c.subject === name) && count(c) < enough).length;
  const past = chapters.reduce((sum, c) => sum + c.past, 0);
  const columns = [
    { name: "Chapter", main: true, cell: (c) => <span className="flex items-center gap-2.5 min-w-0"><span title={c.subject} className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(c.subject).color }} /><Link to={`/admin/problems?chapter=${c.id}`} className="adm-name adm-title min-w-0 truncate">{c.name}</Link></span> },
    { name: "Asked per paper", from: "md", right: true, width: 136, cell: (c) => questionsOf(c) || "–" },
    { name: "On Orbit", until: "sm", right: true, width: 88, cell: (c) => <b className={`font-semibold ${count(c) ? "text-ink" : "text-danger"}`}>{count(c)}</b> },
    {
      name: `On Orbit, of ${enough}`, from: "sm", width: 200,
      cell: (c) => <span title={c.contest > 0 ? `${c.contest} of them only in contests` : undefined} className="flex items-center gap-3"><b className={`w-8 text-right font-semibold ${count(c) ? "text-ink" : "text-danger"}`}>{count(c)}</b><Bar value={count(c) / enough} color={count(c) >= enough ? "var(--color-success)" : undefined} label={`${count(c)} of ${enough}`} className="flex-1" /></span>,
    },
    { name: "Level 1 to 6", from: "lg", width: 170, cell: (c) => c.levels.join(", ") },
    { name: "Past papers", from: "xl", right: true, width: 110, cell: (c) => c.past },
    { name: "No solution", from: "lg", right: true, width: 110, cell: (c) => c.noSolution },
  ];

  return (
    <Page
      width="full" title="Question gaps" description={`Chapters that JEE asks often and Orbit has few questions for come first. ${enough} questions are enough for a chapter to practise with.`}
      actions={<Link to="/admin/problems/import" className="btn btn-primary"><FileUp size={16} /> Import questions</Link>}
    >
      <Figures className="mb-6" items={[["Questions", amount(total)], ["Chapters without any", amount(chapters.filter((c) => !count(c)).length)], ["From past papers", amount(past)], ["Not sorted into a chapter", amount(unsortedCount)]]} />
      <div role="group" aria-label="Subject" className="mb-3 flex flex-wrap items-center gap-2">
        {SUBJECTS.map((name) => <button key={name} type="button" aria-pressed={subject === name} onClick={() => setSubject(name)} className="chip">{name || "All subjects"} <span className="opacity-70 tabular-nums">{open(name)}</span></button>)}
        <span className="text-[13px] text-faint max-sm:w-full sm:ml-1">Chapters with fewer than {enough} questions</span>
      </div>
      <AdminTable list={{ rows: (all ? shown : shown.slice(0, FIRST)).map((c) => ({ ...c, _id: c.id })) }} columns={columns} open={(c) => `/admin/problems?chapter=${c.id}`} label="Chapters" />
      {shown.length > FIRST && <button type="button" onClick={() => setAll(!all)} className="btn btn-secondary mt-3">{all ? `Only the first ${FIRST}` : `Show all ${plural(shown.length, "chapter")}`}</button>}

      {unsortedCount > 0 && (
        <section className="mt-10">
          <h2 className="text-lg">Not sorted into a chapter</h2>
          <p className="mt-1 mb-4 text-sm text-muted max-w-[90ch]">Practice sets and the syllabus cannot use {unsortedCount === 1 ? "this question" : `these ${plural(unsortedCount, "question")}`}. Open each one and choose its chapter, or delete it if it was only a test.</p>
          <AdminTable list={{ rows: allUnsorted ? unsorted : unsorted.slice(0, FIRST) }} columns={UNSORTED} open={({ _id }) => `/admin/problems/edit/${_id}`} label="Questions without a chapter" />
          {unsorted.length > FIRST && !allUnsorted && <button type="button" onClick={() => setAllUnsorted(true)} className="btn btn-secondary mt-3">Show all {plural(unsorted.length, "question")}</button>}
        </section>
      )}
    </Page>
  );
}
