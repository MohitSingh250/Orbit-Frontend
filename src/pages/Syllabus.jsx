import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, List, Orbit } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import ChapterMap from "../components/Syllabus/ChapterMap";
import ChapterPanel from "../components/Syllabus/ChapterPanel";
import ChapterRow from "../components/Syllabus/ChapterRow";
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

/** The next exam and how much of its paper is ready, in one line. */
function Overview({ exam, exams, chapters, onExam }) {
  const running = exam && exam.daysLeft !== null && exam.daysLeft <= 0;
  const share = finishedShare(chapters);
  const percent = Math.round(share * 100);
  return (
    <section aria-label="Exam and progress" className="card p-5 grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
      {exam && (
        <div className="flex items-center gap-4 sm:gap-5 min-w-0 md:pr-8 md:border-r border-line-soft">
          {exam.daysLeft !== null && <p className="text-[52px] leading-none font-bold tracking-[-0.03em] tabular-nums">{running ? "Now" : <Count value={exam.daysLeft} from={0} />}</p>}
          <label className="flex-1 min-w-0">
            <span className="block text-sm text-muted">{running || exam.daysLeft === null ? "My next exam" : `${exam.daysLeft === 1 ? "day" : "days"} to`}</span>
            <select aria-label="My next exam" value={exam.id} onChange={(e) => onExam(e.target.value)} className="exam-select">
              {exams.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
            <span className="block text-[13px] text-faint">{examDates(exam)}</span>
          </label>
        </div>
      )}
      <div className="flex items-center gap-4 sm:gap-5 min-w-0">
        <OrbitRing value={share} size={80} stroke={5} color="var(--color-success)" label={`${percent}% of the paper finished`}><span className="text-lg font-bold tabular-nums"><Count value={percent} from={0} />%</span></OrbitRing>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted text-pretty">{percent === 0 ? "Mark a chapter as finished, and see how much of the paper you are ready for." : `The chapters you have finished carried ${percent}% of the questions in JEE Main 2025.`}</p>
          <ul className="mt-3 grid grid-cols-3 gap-3 sm:gap-4">
            {SUBJECTS.map((subject) => {
              const own = chapters.filter((c) => c.subject === subject);
              return (
                <li key={subject}>
                  <p className="mb-1.5 flex flex-wrap justify-between gap-x-2 text-[13px]"><span className="font-medium">{subject}</span><span className="text-faint tabular-nums">{own.filter(isFinished).length} of {own.length}</span></p>
                  <Bar value={finishedShare(own)} color={subjectStyle(subject).color} label={`${Math.round(finishedShare(own) * 100)}% of ${subject}`} />
                </li>
              );
            })}
          </ul>
        </div>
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
  const [picked, setPicked] = useState({}); // Subject -> the chapter chosen on its map
  const [view, setView] = useState("map");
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
  const shown = view === "weight" ? [...path].sort((a, b) => (b.perPaper || 0) - (a.perPaper || 0)) : path;
  const step = data.next[subject];
  const chosen = path.find((c) => c.id === picked[subject]) || path.find((c) => c.id === step?.chapter) || path[0];
  const choose = (chapter) => {
    setSubject(chapter.subject);
    setPicked({ ...picked, [chapter.subject]: chapter.id });
  };
  const focus = data.focus.map((id) => chapters.find((c) => c.id === id)).filter(Boolean);

  return (
    <Page title="Syllabus" description="Every chapter of JEE in the order to learn it, from the first idea to JEE Advanced.">
      <Overview exam={data.exam} exams={data.exams} chapters={chapters} onExam={setExam} />

      <section className="mt-6" aria-label="Chapters">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-line">
          <Tabs className="-ml-3" label="Subject" active={subject} onChange={setSubject} tabs={SUBJECTS.map((name) => [name, name, subjectStyle(name).Icon])} />
          <div role="group" aria-label="View" className="flex gap-2 pb-2.5">
            {[["map", "Map", Orbit], ["list", "List", List], ["weight", "Most asked first"]].map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="chip">{Icon && <Icon size={14} />}{label}</button>)}
          </div>
        </div>
        {view === "map" ? (
          <>
            <div className="card overflow-clip">
              <ChapterPanel chapter={chosen} chapters={chapters} step={step?.chapter === chosen.id ? step : null} onChoose={choose} onStage={setStage} onStart={start} busy={starting} />
              <ChapterMap chapters={path} chosen={chosen.id} next={step?.chapter} color={subjectStyle(subject).color} onChoose={(id) => setPicked({ ...picked, [subject]: id })} />
            </div>
            <p className="mt-3 text-[13px] text-faint">A line goes from a chapter to the ones that build on it. The bigger a planet, the more often JEE Main asks it.</p>
          </>
        ) : (
          <ul className="card divide-y divide-line-soft overflow-hidden">
            {shown.map((chapter) => <ChapterRow key={chapter.id} chapter={chapter} place={path.indexOf(chapter) + 1} heaviest={heaviest} color={subjectStyle(subject).color} onStage={setStage} onPractise={start} busy={starting} />)}
          </ul>
        )}
      </section>

      {focus.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg">Where most marks are waiting</h2>
          <p className="mt-0.5 text-sm text-muted">Chapters that are asked often and that you have not finished.</p>
          <ol className="mt-3 grid gap-3 md:grid-cols-3">
            {focus.map((chapter) => {
              const { color, Icon } = subjectStyle(chapter.subject);
              return (
                <li key={chapter.id} className="card flex items-center gap-3 p-4">
                  <Icon size={18} style={{ color }} aria-hidden="true" className="shrink-0" />
                  <span className="flex-1 min-w-0">
                    <Link to={`/syllabus/${chapter.id}`} className="block font-semibold leading-snug hover:text-brand-text transition-colors">{chapter.name}</Link>
                    <span className="block text-[13px] text-muted">{reasonFor(chapter)}</span>
                  </span>
                  {chapter.questions > 0 && <button type="button" disabled={starting} title={`Practise ${chapter.name}`} aria-label={`Practise ${chapter.name}`} onClick={() => start({ chapters: [chapter.id] })} className="icon-btn icon-btn-outline"><ArrowRight size={17} /></button>}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <p className="mt-6 max-w-[80ch] text-[13px] text-faint">
        Chapter weights are the average of all 19 JEE Main papers of 2025, <a href={WEIGHTS_FROM} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3 hover:text-ink">counted by SelfStudys</a>. The next paper can differ, so use them to plan and not to leave chapters out.
        {" "}<Link to="/rank-estimator" className="underline underline-offset-3 hover:text-ink">What rank do my marks give?</Link>
      </p>
    </Page>
  );
}
