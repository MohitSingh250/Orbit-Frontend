import { useState } from "react";
import { Link } from "react-router-dom";
import { FileUp, Pencil } from "lucide-react";
import EmptyState from "../../components/EmptyState";
import Bar from "../../components/ui/Bar";
import Page from "../../components/ui/Page";
import { PageSkeleton } from "../../components/ui/Skeleton";
import useLoaded from "../../hooks/useLoaded";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";
import { questionsOf } from "../../utils/syllabus";
import AdminTable, { RowActions } from "./AdminTable";

const SUBJECTS = ["", "Physics", "Chemistry", "Maths"];
const FIRST = 15; // Rows before "Show all"

/** Which chapters need more questions, the most urgent first. */
export default function QuestionGaps() {
  const { data, error } = useLoaded("/admin/coverage");
  const [subject, setSubject] = useState("");
  const [all, setAll] = useState(false);
  const [allUnsorted, setAllUnsorted] = useState(false);
  if (error) return <EmptyState title="The question gaps did not load" text={error} />;
  if (!data) return <PageSkeleton />;

  const { chapters, enough, total, unsorted, unsortedCount } = data;
  const count = (c) => c.practice + c.contest;
  const shown = chapters.filter((c) => !subject || c.subject === subject);
  const ready = (name) => chapters.filter((c) => (!name || c.subject === name) && count(c) >= enough).length;
  const empty = chapters.filter((c) => count(c) === 0).length;
  const past = chapters.reduce((sum, c) => sum + c.past, 0);

  return (
    <Page
      title="Question gaps" description={`Chapters that JEE asks often and Orbit has few questions for come first. ${enough} questions are enough for a chapter to practise with.`}
      actions={<Link to="/admin/problems/import" className="btn btn-primary"><FileUp size={16} /> Import questions</Link>}
    >
      <dl className="mb-5 card grid grid-cols-2 lg:grid-cols-4 gap-px bg-line overflow-hidden">
        {[["Questions", total], ["Chapters without any", empty], ["From past papers", past], ["Not sorted into a chapter", unsortedCount]].map(([label, value]) => (
          <div key={label} className="px-5 py-4 bg-surface"><dt className="text-[13px] text-faint">{label}</dt><dd className="mt-0.5 text-2xl font-bold tracking-[-0.02em]">{value.toLocaleString("en-IN")}</dd></div>
        ))}
      </dl>

      <div role="group" aria-label="Subject" className="mb-3 flex flex-wrap gap-2">
        {SUBJECTS.map((name) => <button key={name} type="button" aria-pressed={subject === name} onClick={() => setSubject(name)} title={`${ready(name)} chapters have enough questions`} className="chip">{name || "All subjects"} <span className="opacity-80 tabular-nums">{chapters.filter((c) => !name || c.subject === name).length - ready(name)}</span></button>)}
        <span className="self-center ml-1 text-[13px] text-faint">chapters that need more</span>
      </div>
      <AdminTable columns={["Chapter", "Asked per paper", "On Orbit", "Level 1 to 6", "Past papers", "No solution"]} minWidth="min-w-[860px]">
        {(all ? shown : shown.slice(0, FIRST)).map((c) => (
          <tr key={c.id}>
            <td><span className="flex items-center gap-2.5 font-medium"><span title={c.subject} className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: subjectStyle(c.subject).color }} /> {c.name}</span></td>
            <td className="text-muted">{questionsOf(c) || "–"}</td>
            <td className="w-[210px]"><span className="block mb-1.5 text-[13px]"><b className={`font-semibold ${count(c) ? "" : "text-danger"}`}>{count(c)}</b> <span className="text-faint">of {enough}{c.contest > 0 && `, ${c.contest} only in contests`}</span></span><Bar value={count(c) / enough} color={count(c) >= enough ? "var(--color-success)" : undefined} label={`${count(c)} of ${enough}`} /></td>
            <td className="text-muted tabular-nums whitespace-nowrap">{c.levels.join(", ")}</td>
            <td className="text-muted tabular-nums">{c.past}</td>
            <td className="text-right text-muted max-lg:sticky max-lg:right-0 max-lg:bg-surface">{c.noSolution}</td>
          </tr>
        ))}
      </AdminTable>
      {shown.length > FIRST && <button type="button" onClick={() => setAll(!all)} className="btn btn-secondary mt-3">{all ? `Only the first ${FIRST}` : `Show all ${plural(shown.length, "chapter")}`}</button>}

      {unsortedCount > 0 && (
        <section className="mt-10">
          <h2 className="text-lg">Not sorted into a chapter</h2>
          <p className="mt-1 mb-4 text-sm text-muted max-w-[70ch]">Practice sets and the syllabus cannot use {unsortedCount === 1 ? "this question" : `these ${plural(unsortedCount, "question")}`}. Open each one and choose its chapter, or delete it if it was only a test.</p>
          <AdminTable columns={["Title", "Subject", "Topics", "Edit"]}>
            {(allUnsorted ? unsorted : unsorted.slice(0, FIRST)).map((p) => (
              <tr key={p._id}>
                <td className="font-medium">{p.title}</td>
                <td className="text-muted">{p.subject || "None"}</td>
                <td className="text-muted">{p.topics.join(", ") || "None"}</td>
                <RowActions><Link to={`/admin/problems/edit/${p._id}`} aria-label={`Edit ${p.title}`} title="Edit" className="icon-btn"><Pencil size={16} /></Link></RowActions>
              </tr>
            ))}
          </AdminTable>
          {unsorted.length > FIRST && !allUnsorted && <button type="button" onClick={() => setAllUnsorted(true)} className="btn btn-secondary mt-3">Show all {plural(unsorted.length, "question")}</button>}
        </section>
      )}
    </Page>
  );
}
