import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import ChapterRow from "../components/Syllabus/ChapterRow";
import NextSteps from "../components/Syllabus/NextSteps";
import Bar from "../components/ui/Bar";
import Count from "../components/ui/Count";
import OrbitRing from "../components/ui/OrbitRing";
import Page from "../components/ui/Page";
import { PageSkeleton } from "../components/ui/Skeleton";
import Tabs from "../components/ui/Tabs";
import useLoaded from "../hooks/useLoaded";
import useLoginGuard from "../hooks/useLoginGuard";
import useStartPractice from "../hooks/useStartPractice";
import { errorMessage } from "../utils/errors";
import { subjectStyle } from "../utils/subjects";
import { finishedShare, isFinished, weightText } from "../utils/syllabus";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const WEIGHTS_FROM = "https://www.selfstudys.com/update/jee-main-2026-chapter-wise-weightage-physics-chemistry-maths-complete-guide";
const day = (date, options = { day: "numeric", month: "long", year: "numeric" }) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", options);
const examDates = ({ from, to }) => {
  if (!from) return "The dates are not out yet";
  if (from === to) return day(from);
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return `${day(from, sameMonth ? { day: "numeric" } : { day: "numeric", month: "long" })} to ${day(to)}`;
};

function ExamCard({ exam, exams, onChange }) {
  const running = exam.daysLeft !== null && exam.daysLeft <= 0;
  return (
    <section className="card flex flex-col p-6 sm:p-7">
      {exam.daysLeft === null ? (
        <p className="text-[32px] leading-tight font-bold tracking-[-0.02em]">{exam.name}</p>
      ) : (
        <>
          <p className="text-[52px] leading-none font-bold tracking-[-0.03em]">{running ? "Now" : <Count value={exam.daysLeft} from={0} />}</p>
          <p className="mt-2 text-lg font-semibold">{running ? exam.name : `${exam.daysLeft === 1 ? "day" : "days"} to ${exam.name}`}</p>
        </>
      )}
      <p className="mt-0.5 text-muted">{examDates(exam)}</p>
      <label className="mt-auto pt-6 block">
        <span className="label">My next exam</span>
        <select value={exam.id} onChange={(e) => onChange(e.target.value)} className="input">
          {exams.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
    </section>
  );
}

function ProgressCard({ chapters }) {
  const share = finishedShare(chapters);
  const percent = Math.round(share * 100);
  return (
    <section className="card p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-7">
      <OrbitRing value={share} size={148} stroke={7} color="var(--color-success)" label={`${percent}% of the paper finished`}>
        <span className="block text-[30px] leading-none font-bold tabular-nums"><Count value={percent} from={0} />%</span>
        <span className="block mt-1 text-[13px] text-muted">of the paper</span>
      </OrbitRing>
      <div className="flex-1 w-full">
        <p className="text-pretty">
          {percent === 0 ? "Mark a chapter as finished below, and see how much of the paper you are ready for." : `The chapters you have finished carried ${percent}% of the questions in JEE Main 2025.`}
        </p>
        <ul className="mt-4 space-y-3">
          {SUBJECTS.map((subject) => {
            const own = chapters.filter((c) => c.subject === subject);
            return (
              <li key={subject}>
                <p className="mb-1.5 flex justify-between text-sm"><span className="font-medium">{subject}</span><span className="text-muted tabular-nums">{own.filter(isFinished).length} of {own.length} chapters</span></p>
                <Bar value={finishedShare(own)} color={subjectStyle(subject).color} label={`${Math.round(finishedShare(own) * 100)}% of ${subject}`} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const reasonFor = (chapter) => {
  const state = chapter.stage === "todo" ? "you have not started it" : chapter.tries >= 5 && chapter.accuracy < 50 ? `only ${chapter.accuracy}% of your answers are right` : "you are still learning it";
  return `${weightText(chapter.perPaper)}, and ${state}.`;
};

export default function Syllabus() {
  const { data, error, setData, reload } = useLoaded("/syllabus");
  const requireLogin = useLoginGuard();
  const { start, starting } = useStartPractice();
  const [subject, setSubject] = useState("Physics");
  const [byWeight, setByWeight] = useState(false);
  const chapters = data?.chapters;
  const heaviest = useMemo(() => Math.max(1, ...(chapters || []).map((c) => c.perPaper || 0)), [chapters]);

  if (error) return <EmptyState title="The syllabus did not load" text={error} />;
  if (!data) return <PageSkeleton />;

  const setStage = async (id, stage) => {
    if (!requireLogin("Sign in to keep track of your chapters")) return;
    const change = (value) => setData((old) => ({ ...old, chapters: old.chapters.map((c) => (c.id === id ? { ...c, stage: value } : c)) }));
    const before = chapters.find((c) => c.id === id).stage;
    change(stage);
    try {
      await api.put(`/syllabus/chapters/${id}`, { stage });
      reload(); // the next chapters to work on may have changed
    } catch (err) {
      change(before);
      toast.error(errorMessage(err, "Could not save this chapter"));
    }
  };
  const setExam = async (id) => {
    if (!requireLogin("Sign in to choose your exam")) return;
    const before = data.exam;
    setData((old) => ({ ...old, exam: old.exams.find((e) => e.id === id) }));
    try {
      await api.put("/syllabus/exam", { exam: id });
    } catch (err) {
      setData((old) => ({ ...old, exam: before }));
      toast.error(errorMessage(err, "Could not save your exam"));
    }
  };

  const path = chapters.filter((c) => c.subject === subject).sort((a, b) => a.place - b.place);
  const shown = byWeight ? [...path].sort((a, b) => (b.perPaper || 0) - (a.perPaper || 0)) : path;
  const focus = data.focus.map((id) => chapters.find((c) => c.id === id)).filter(Boolean);

  return (
    <Page title="Syllabus" description="Every chapter of JEE in the order to learn it, from the first idea to JEE Advanced.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        {data.exam && <ExamCard exam={data.exam} exams={data.exams} onChange={setExam} />}
        <ProgressCard chapters={chapters} />
      </div>

      <section className="mt-10">
        <h2 className="text-lg">Your learning path</h2>
        <p className="mt-1 mb-4 max-w-[70ch] text-sm text-muted">Clear the first three levels of a chapter, and go on to the next one. When the basics of all chapters stand, the path comes back for JEE Main and then for JEE Advanced. Chapters that you mark as finished are taken as known.</p>
        <NextSteps next={data.next} chapters={chapters} onStart={start} busy={starting} />
      </section>

      {focus.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg">Where most marks are waiting</h2>
          <p className="mt-1 text-sm text-muted">For the weeks before the exam: chapters that are asked often and that you have not finished.</p>
          <ol className="mt-3 card divide-y divide-line-soft overflow-hidden">
            {focus.map((chapter, index) => (
              <li key={chapter.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 sm:px-5 py-4">
                <span className="bubble" aria-hidden="true">{index + 1}</span>
                <span className="flex-1 min-w-[200px]">
                  <Link to={`/syllabus/${chapter.id}`} className="block font-semibold hover:text-brand-text transition-colors">{chapter.name}</Link>
                  <span className="block text-sm text-muted">{reasonFor(chapter)}</span>
                </span>
                {chapter.questions > 0 ? (
                  <button type="button" disabled={starting} onClick={() => start({ chapters: [chapter.id] })} className="btn btn-secondary">Practise <ArrowRight size={16} /></button>
                ) : <span className="text-[13px] text-faint">No questions on Orbit yet</span>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-line">
          <Tabs className="-ml-3" label="Subject" active={subject} onChange={setSubject} tabs={SUBJECTS.map((name) => [name, name, subjectStyle(name).Icon])} />
          <div role="group" aria-label="Order" className="flex gap-2 pb-2.5">
            {[[false, "Learning order"], [true, "Most asked first"]].map(([value, label]) => <button key={label} type="button" aria-pressed={byWeight === value} onClick={() => setByWeight(value)} className="chip">{label}</button>)}
          </div>
        </div>
        <ul className="mt-4 card divide-y divide-line-soft overflow-hidden">
          {shown.map((chapter) => <ChapterRow key={chapter.id} chapter={chapter} place={path.indexOf(chapter) + 1} heaviest={heaviest} color={subjectStyle(subject).color} onStage={setStage} onPractise={start} busy={starting} />)}
        </ul>
        <p className="mt-4 max-w-[70ch] text-[13px] text-faint">
          Chapter weights are the average of all 19 JEE Main papers of 2025, <a href={WEIGHTS_FROM} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3 hover:text-ink">counted by SelfStudys</a>. The next paper can differ, so use them to plan and not to leave chapters out.
          {" "}<Link to="/rank-estimator" className="underline underline-offset-3 hover:text-ink">What rank do my marks give?</Link>
        </p>
      </section>
    </Page>
  );
}
