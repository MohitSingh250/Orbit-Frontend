import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Check, ChevronRight, WalletCards } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import ChapterLab from "../components/Lab/ChapterLab";
import Markdown from "../components/Markdown";
import StageSelect from "../components/Syllabus/StageSelect";
import Bar from "../components/ui/Bar";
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

function Fact({ label, children }) {
  return <div className="p-5 bg-surface"><dt className="text-[13px] text-faint">{label}</dt><dd className="mt-1 text-pretty">{children}</dd></div>;
}

/** Links to other chapters. A tick marks the ones whose basics are cleared. */
function Chapters({ chapters, empty }) {
  if (!chapters.length) return <span className="text-muted">{empty}</span>;
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
      {chapters.map(({ id, name, ready }) => (
        <li key={id}>
          <Link to={`/syllabus/${id}`} className="inline-flex items-center gap-1.5 font-medium hover:text-brand-text transition-colors">
            {name} {ready && <Check size={15} strokeWidth={3} aria-label="Cleared" className="text-success" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function LevelCard({ level, step, rows, onPractise, busy }) {
  const cleared = step.total > 0 && step.cleared;
  return (
    <section aria-labelledby={`level-${level.id}`} className="card overflow-hidden">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 sm:px-5 py-4">
        <span aria-hidden="true" className={`bubble ${cleared ? "!bg-success !border-success !text-canvas" : ""}`}>{cleared ? <Check size={15} strokeWidth={3.5} /> : level.id}</span>
        <div className="flex-1 min-w-[180px]">
          <h2 id={`level-${level.id}`} className="text-[17px] leading-snug">{level.name}</h2>
          <p className="text-[13px] text-muted">{level.about}</p>
        </div>
        <div className="w-28 max-sm:ml-[50px]">
          <p className="mb-1.5 text-[13px] text-muted tabular-nums">{step.solved} of {step.total} solved</p>
          <Bar value={step.total ? step.solved / step.total : 0} color="var(--color-success)" label={`${step.solved} of ${step.total} solved`} />
        </div>
        <button type="button" disabled={busy || !rows.length} onClick={() => onPractise(level.id)} className="btn btn-sm btn-secondary min-h-[40px] max-sm:ml-auto">Practise</button>
      </header>
      <ul className="border-t border-line-soft divide-y divide-line-soft">
        {rows.map((q) => (
          <li key={q._id}>
            <Link to={`/problems/${q._id}`} className="group flex items-center gap-5 px-4 sm:px-5 py-3 hover:bg-fill/60 transition-colors">
              <span className="w-[30px] shrink-0 flex justify-center"><StatusRing status={q.status} /></span>
              <span className="flex-1 min-w-0">
                <span className="block font-medium">{q.title}</span>
                <span className="block text-[13px] text-faint">{[q.concept, TYPE_LABEL[q.inputType]].filter(Boolean).join(", ")}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
        {rows.length === 0 && <li className="px-5 py-4 text-sm text-muted">No questions here yet.</li>}
      </ul>
    </section>
  );
}

function FormulaSheet({ chapter, formulas, left }) {
  return (
    <section className="card p-5">
      <h2 className="text-[17px]">Formula sheet</h2>
      <p className="mt-1 text-[13px] text-muted">{formulas.length ? "What the questions of this chapter are built on." : "Nothing to show here yet."}</p>
      <Link to={`/cards/${chapter}`} className="btn btn-secondary w-full mt-4"><WalletCards size={16} /> Learn with cards</Link>
      <dl className="mt-4 space-y-4">
        {formulas.map(({ text, concept }) => (
          <div key={text}>
            <dt className="text-[13px] text-faint">{concept}</dt>
            <dd className="mt-0.5 overflow-x-auto overflow-y-hidden text-[15px]"><Markdown>{text}</Markdown></dd>
          </div>
        ))}
      </dl>
      {left > 0 && <p className="mt-5 pt-4 border-t border-line-soft text-[13px] text-muted">The idea behind {left === 1 ? "one harder question" : `${left} harder questions`} shows up here once you have solved {left === 1 ? "it" : "them"}.</p>}
    </section>
  );
}

/** One chapter from the first idea to JEE Advanced: why it matters, what comes before it, and its six levels. */
export default function Chapter() {
  const { chapter: id } = useParams();
  const { data, error, setData } = useLoaded(`/syllabus/chapters/${id}`);
  const requireLogin = useLoginGuard();
  const { start, starting } = useStartPractice();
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
      <dl className="card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line overflow-hidden">
        <Fact label="Subject"><span className="inline-flex items-center gap-2"><Icon size={16} style={{ color }} /> {subject}, {plural(rows.length, "question")}</span></Fact>
        <Fact label="JEE Main">{weightText(perPaper)}</Fact>
        <Fact label="JEE Advanced">{ADVANCED[advanced]}</Fact>
        <Fact label="Study first"><Chapters chapters={needs} empty="Nothing. You can start here." /></Fact>
        <Fact label="Opens the way to"><Chapters chapters={leadsTo} empty="No other chapter builds on it." /></Fact>
        <Fact label="Often left out">{gap}</Fact>
      </dl>

      <div className="mt-8 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          {LEVELS.map((level) => (
            <LevelCard
              key={level.id} level={level} step={levels.find((l) => l.level === level.id)} rows={rows.filter((q) => q.level === level.id)} busy={starting}
              onPractise={(step) => start({ chapters: [id], levels: [step], size: 30 })}
            />
          ))}
        </div>
        <div className="min-w-0 space-y-4">
          <ChapterLab chapter={id} />
          <FormulaSheet chapter={id} formulas={data.formulas} left={data.formulasLeft} />
        </div>
      </div>
    </Page>
  );
}
