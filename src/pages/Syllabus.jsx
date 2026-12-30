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

/** The next exam: how many days are left, and its dates. */
function Exam({ exam, exams, onExam }) {
  const running = exam.daysLeft !== null && exam.daysLeft <= 0;
  return (
    <section aria-label="Next exam" className="max-desk:order-first flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
      {exam.daysLeft !== null && <p className="text-[52px] leading-none font-bold tracking-[-0.03em] tabular-nums">{running ? "Now" : <Count value={exam.daysLeft} from={0} />}</p>}
      <label className="flex-1 basis-[221px] min-w-0">
        <span className="block text-sm text-muted">{running || exam.daysLeft === null ? "My next exam" : `${exam.daysLeft === 1 ? "day" : "days"} to`}</span>
        <select aria-label="My next exam" value={exam.id} onChange={(e) => onExam(e.target.value)} className="exam-select">
          {exams.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
        <span className="block text-[13px] text-faint">{examDates(exam)}</span>
      </label>
    </section>
  );
}

/** How much of the paper is ready, in all and for each subject. */
function Ready({ chapters }) {
  const share = finishedShare(chapters);
  const percent = Math.round(share * 100);
  return (
    <section aria-label="Your progress">
      <div className="flex items-center gap-4">
        <OrbitRing value={share} size={76} stroke={5} color="var(--color-success)" label={`${percent}% of the paper finished`}><span className="text-lg font-bold tabular-nums"><Count value={percent} from={0} />%</span></OrbitRing>
        <p className="flex-1 min-w-0 text-sm text-muted text-pretty">{percent === 0 ? "Mark a chapter as finished, and see how much of the paper you are ready for." : `The chapters you have finished carried ${percent}% of the questions in JEE Main 2025.`}</p>
      </div>
      <ul className="mt-5 space-y-3.5">
        {SUBJECTS.map((subject) => {
          const own = chapters.filter((c) => c.subject === subject);
          return (
            <li key={subject}>
              <p className="mb-1.5 flex justify-between gap-2 text-[13.5px]"><span className="font-medium">{subject}</span><span className="text-faint tabular-nums">{own.filter(isFinished).length} of {own.length} chapters</span></p>
              <Bar value={finishedShare(own)} color={subjectStyle(subject).color} label={`${Math.round(finishedShare(own) * 100)}% of ${subject}`} />
            </li>
          );
        })}
      </ul>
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
    <Page title="Syllabus" description="Every chapter of JEE in the order to learn it, from the first idea to JEE Advanced." width="full">
      <div className="split">
        <section aria-label="Chapters">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div role="group" aria-label="Subject" className="flex gap-2">
              {SUBJECTS.map((name) => {
                const { Icon, color } = subjectStyle(name);
                return <button key={name} type="button" aria-pressed={subject === name} onClick={() => setSubject(name)} className="pill max-sm:!px-3.5"><Icon size={16} aria-hidden="true" style={subject === name ? undefined : { color }} />{name}</button>;
              })}
            </div>
            <div role="group" aria-label="View" className="flex gap-1.5">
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
            <ul className="rows">
              {shown.map((chapter) => <ChapterRow key={chapter.id} chapter={chapter} place={path.indexOf(chapter) + 1} heaviest={heaviest} color={subjectStyle(subject).color} onStage={setStage} onPractise={start} busy={starting} />)}
            </ul>
          )}
        </section>

        <div className="max-desk:contents desk:space-y-7 [&>*+*]:pt-7 [&>*+*]:border-t [&>*+*]:border-line">
          {data.exam && <Exam exam={data.exam} exams={data.exams} onExam={setExam} />}
          <Ready chapters={chapters} />
          {focus.length > 0 && (
            <section>
              <h2 className="text-lg">Where most marks are waiting</h2>
              <p className="mt-0.5 text-sm text-muted text-pretty">Asked often, and you have not finished them.</p>
              <ol className="rows mt-3">
                {focus.map((chapter) => {
                  const { color, Icon } = subjectStyle(chapter.subject);
                  return (
                    <li key={chapter.id} className="flex items-center gap-3 py-2.5 pl-3 pr-2">
                      <Icon size={17} style={{ color }} aria-hidden="true" className="shrink-0" />
                      <span className="flex-1 min-w-0">
                        <Link to={`/syllabus/${chapter.id}`} className="block text-[14.5px] font-semibold leading-snug hover:text-brand-text transition-colors">{chapter.name}</Link>
                        <span className="block text-[13px] text-muted text-pretty">{reasonFor(chapter)}</span>
                      </span>
                      {chapter.questions > 0 && <button type="button" disabled={starting} title={`Practise ${chapter.name}`} aria-label={`Practise ${chapter.name}`} onClick={() => start({ chapters: [chapter.id] })} className="icon-btn"><ArrowRight size={17} /></button>}
                    </li>
                  );
                })}
              </ol>
            </section>
          )}
          <p className="text-[13px] text-faint text-pretty">
            Chapter weights are the average of all 19 JEE Main papers of 2025, <a href={WEIGHTS_FROM} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3 hover:text-ink">counted by SelfStudys</a>. The next paper can differ, so use them to plan and not to leave chapters out.
            {" "}<Link to="/rank-estimator" className="underline underline-offset-3 hover:text-ink">What rank do my marks give?</Link>
          </p>
        </div>
      </div>
    </Page>
  );
}
