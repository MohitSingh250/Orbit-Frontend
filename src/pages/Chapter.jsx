import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Check, ChevronRight, Lightbulb } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import ChapterLab from "../components/Lab/ChapterLab";
import FormulaSheet from "../components/Syllabus/FormulaSheet";
import LevelClimb from "../components/Syllabus/LevelClimb";
import StageSelect from "../components/Syllabus/StageSelect";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import StatusRing from "../components/ui/StatusRing";
import useLoaded from "../hooks/useLoaded";
import useLoginGuard from "../hooks/useLoginGuard";
import useStartPractice from "../hooks/useStartPractice";
import { TYPE_LABEL } from "../utils/contest";
import { errorMessage } from "../utils/errors";
import { plural } from "../utils/format";
import { ADVANCED, LEVELS } from "../utils/levels";
import { subjectStyle } from "../utils/subjects";
import { weightText } from "../utils/syllabus";

/** Other chapters as chips. A tick marks the ones whose basics are cleared. */
function Ties({ label, chapters, empty }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <dt className="text-[13px] text-faint">{label}</dt>
      <dd className="flex flex-wrap gap-1.5">
        {chapters.length === 0 && <span className="text-sm text-muted">{empty}</span>}
        {chapters.map(({ id, name, subject, ready }) => (
          <Link key={id} to={`/syllabus/${id}`} className="chip">
            {ready ? <Check size={13} strokeWidth={3} aria-label="Cleared" className="text-success" /> : <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: subjectStyle(subject).color }} />}{name}
          </Link>
        ))}
      </dd>
    </div>
  );
}

function Questions({ rows }) {
  if (!rows.length) return <p className="px-5 sm:px-6 py-6 text-sm text-muted">No questions here yet.</p>;
  return (
    <ul className="stagger divide-y divide-line-soft">
      {rows.map((q) => (
        <li key={q._id}>
          <Link to={`/problems/${q._id}`} className="group flex items-center gap-4 px-5 sm:px-6 py-3 hover:bg-fill/60 transition-colors">
            <StatusRing status={q.status} />
            <span className="flex-1 min-w-0">
              <span className="block font-medium">{q.title}</span>
              <span className="block text-[13px] text-faint">{[q.concept, TYPE_LABEL[q.inputType]].filter(Boolean).join(", ")}</span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** One chapter from the first idea to JEE Advanced: why it matters, what comes before it, and its six levels. */
export default function Chapter() {
  const { chapter: id } = useParams();
  const { data, error, setData } = useLoaded(`/syllabus/chapters/${id}`);
  const requireLogin = useLoginGuard();
  const { start, starting } = useStartPractice();
  const [chosen, setChosen] = useState({}); // { chapter, level }: the level someone opened, forgotten in another chapter
  if (error) return <EmptyState title="This chapter did not open" text={error}><Link to="/syllabus" className="btn btn-primary">All chapters</Link></EmptyState>;
  if (!data) return <PageSkeleton />;

  const { name, subject, focus, gap, needs, leadsTo, levels, rows, next, stage, perPaper, advanced } = data;
  const { color, Icon } = subjectStyle(subject);
  const setStage = async (value) => {
    if (!requireLogin("Sign in to keep track of your chapters")) return;
    setData((old) => ({ ...old, stage: value }));
    try {
      await api.put(`/syllabus/chapters/${id}`, { stage: value });
    } catch (err) {
      setData((old) => ({ ...old, stage }));
      toast.error(errorMessage(err, "Could not save this chapter"));
    }
  };
  const solved = rows.filter((q) => q.status === "solved").length;
  const open = chosen.chapter === id ? chosen.level : next?.level || 1;
  const level = LEVELS.find((l) => l.id === open);
  const own = rows.filter((q) => q.level === open);
  const steps = LEVELS.map((l) => levels.find((step) => step.level === l.id) || { total: 0, solved: 0 });

  return (
    <Page
      title={name} description={focus} back={["Syllabus", "/syllabus"]}
      actions={(
        <>
          <StageSelect name={name} stage={stage} onChange={setStage} />
          {next && <Link to={`/problems/${next._id}`} className="btn btn-primary">{solved ? "Continue" : "Start"} <ArrowRight size={16} /></Link>}
        </>
      )}
    >
      <section aria-label="About this chapter" className="mb-5 space-y-3">
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted">
          <span className="inline-flex items-center gap-2 font-medium text-ink"><Icon size={16} style={{ color }} /> {subject}</span>
          <span>{solved ? `${solved} of ${plural(rows.length, "question")} solved` : plural(rows.length, "question")}</span>
          <span>JEE Main: {weightText(perPaper).toLowerCase()}</span>
          <span>JEE Advanced: {ADVANCED[advanced].toLowerCase()}</span>
        </p>
        <dl className="flex flex-wrap gap-x-8 gap-y-2.5">
          <Ties label="Study first" chapters={needs} empty="Nothing. You can start here." />
          <Ties label="Opens the way to" chapters={leadsTo} empty="No other chapter builds on it." />
        </dl>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 desk:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          <section aria-label="Levels and questions" className="card overflow-hidden">
            <LevelClimb steps={steps} next={next?.level} open={open} onOpen={(value) => setChosen({ chapter: id, level: value })} />
            <div id="level-questions" role="tabpanel" aria-labelledby={`level-${open}`} className="border-t border-line-soft">
              <header className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 sm:px-6 py-4 border-b border-line-soft">
                <div className="flex-1 min-w-[190px]">
                  <h2 className="text-lg leading-snug">{level.name}</h2>
                  <p className="text-[13px] text-muted">{level.about}. {steps[open - 1].solved} of {steps[open - 1].total} solved.</p>
                </div>
                <button type="button" disabled={starting || !own.length} onClick={() => start({ chapters: [id], levels: [open], size: 30 })} className="btn btn-secondary">Practise this level</button>
              </header>
              <Questions key={open} rows={own} />
            </div>
          </section>
          {gap && <p className="card flex gap-3.5 p-5"><Lightbulb size={19} aria-hidden="true" className="shrink-0 mt-0.5 text-brand-text" /><span><b className="block font-semibold">Often left out</b><span className="text-muted text-pretty">{gap}</span></span></p>}
        </div>
        <div className="min-w-0 space-y-4">
          <ChapterLab chapter={id} />
          <FormulaSheet key={id} chapter={id} formulas={data.formulas} left={data.formulasLeft} />
        </div>
      </div>
    </Page>
  );
}
