import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import api from "../api";
import EmptyState from "../components/EmptyState";
import BookCover from "../components/Syllabus/BookCover";
import ChapterRow from "../components/Syllabus/ChapterRow";
import ExamStand from "../components/Syllabus/ExamStand";
import Shelf from "../components/Syllabus/Shelf";
import { layShelves } from "../components/Syllabus/shelves";
import SmallDial from "../components/Syllabus/SmallDial";
import { PageSkeleton } from "../components/ui/Skeleton";
import useLoaded from "../hooks/useLoaded";
import useLoginGuard from "../hooks/useLoginGuard";
import useStartPractice from "../hooks/useStartPractice";
import useWidth from "../hooks/useWidth";
import { errorMessage } from "../utils/errors";
import { lessMotion } from "../utils/motion";
import { subjectStyle } from "../utils/subjects";
import { finishedShare, FULL_MARKS, marksReady, weightText } from "../utils/syllabus";
import "../components/Syllabus/shelf.css";
import "../components/Syllabus/dial.css";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const VIEWS = [["path", "In learning order"], ["weight", "Most asked first"], ["list", "List"]];
const WEIGHTS_FROM = "https://www.selfstudys.com/update/jee-main-2026-chapter-wise-weightage-physics-chemistry-maths-complete-guide";

const reasonFor = (chapter) => {
  const state = chapter.stage === "todo" ? "you have not started it" : chapter.tries >= 5 && chapter.accuracy < 50 ? `only ${chapter.accuracy}% of your answers are right` : "you are still learning it";
  return `${weightText(chapter)}, and ${state}.`;
};

/** The chapters that bring the most marks now and need nothing else first, each with a way to practise it. */
function Waiting({ chapters, onStart, busy }) {
  return (
    <section aria-labelledby="waiting" className="min-w-0">
      <h2 id="waiting" className="text-lg">What to work on now</h2>
      <ol className="sy-waiting">
        {chapters.map((chapter) => {
          const { color, Icon } = subjectStyle(chapter.subject);
          return (
            <li key={chapter.id}>
              <Icon size={18} style={{ color }} aria-hidden="true" className="shrink-0" />
              <span className="flex-1 min-w-0">
                <Link to={`/syllabus/${chapter.id}`} className="block text-[15px] font-semibold leading-snug hover:text-brand-text transition-colors">{chapter.name}</Link>
                <span className="block text-[13px] text-muted text-pretty">{reasonFor(chapter)}</span>
              </span>
              {chapter.questions > 0 && <button type="button" disabled={busy} title={`Practise ${chapter.name}`} aria-label={`Practise ${chapter.name}`} onClick={() => onStart({ chapters: [chapter.id] })} className="icon-btn"><ArrowRight size={17} /></button>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function Syllabus() {
  const { data, error, setData, reload } = useLoaded("/syllabus");
  if (error) return <EmptyState title="The syllabus did not load" text={error} />;
  if (!data) return <PageSkeleton />;
  return <Library data={data} setData={setData} reload={reload} />;
}

/** The chapters of the three subjects as books on shelves. On a small screen there is one subject at a time. */
function Library({ data, setData, reload }) {
  const { chapters, exam, exams } = data;
  const requireLogin = useLoginGuard();
  const { start, starting } = useStartPractice();
  const shelves = useRef(null);
  const desk = useRef(null);
  const width = useWidth(shelves);
  const [subject, setSubject] = useState("Physics");
  const [picked, setPicked] = useState(null);
  const [view, setView] = useState("path");
  const heaviest = useMemo(() => Math.max(1, ...chapters.map((c) => c.perPaper || 0)), [chapters]);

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
    setData((old) => ({ ...old, exam: old.exams.find((e) => e.id === id) }));
    try {
      await api.put("/syllabus/exam", { exam: id });
    } catch (err) {
      setData((old) => ({ ...old, exam }));
      toast.error(errorMessage(err, "Could not save your exam"));
    }
  };

  const single = width > 0 && width < 600; // One subject at a time
  const list = view === "list";
  const pathOf = (name) => chapters.filter((c) => c.subject === name).sort((a, b) => a.place - b.place);
  const ordered = (name) => (view === "weight" ? pathOf(name).sort((a, b) => (b.perPaper || 0) - (a.perPaper || 0)) : pathOf(name));
  const shown = single ? [subject] : SUBJECTS;
  const groups = shown.map(ordered);
  const layout = width > 0 && !list ? layShelves(groups, width) : null;

  const path = pathOf(subject);
  const chosen = path.find((c) => c.id === picked) || path.find((c) => c.id === data.next[subject]?.chapter) || path[0];
  const step = data.next[chosen.subject]?.chapter === chosen.id ? data.next[chosen.subject] : null;
  const choose = (chapter) => {
    setSubject(chapter.subject);
    setPicked(chapter.id);
    if (single) desk.current.scrollIntoView({ block: "nearest", behavior: lessMotion() ? "auto" : "smooth" });
  };
  const focus = data.focus.map((id) => chapters.find((c) => c.id === id)).filter(Boolean);
  const marks = marksReady(chapters);
  const card = exam && <ExamStand exam={exam} exams={exams} onExam={setExam} />;

  return (
    <main className="sy">
      <div className="sy-page" style={{ "--subject": subjectStyle(chosen.subject).color }}>
        <header className="sy-head">
          <div className="min-w-0">
            <h1><span className="sr-only">Syllabus. </span>Which book is next?</h1>
            <p className="mt-2 text-[15px] text-muted text-pretty">Every chapter of JEE is a book. A thick one is asked often in JEE Main, and its colour rises with every question you solve.</p>
          </div>
          <div role="group" aria-label="View" className="flex gap-2 overflow-x-auto no-scrollbar">
            {VIEWS.map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className="pill">{label}</button>)}
          </div>
        </header>

        {(single || list) && (
          <div role="group" aria-label="Subject" className="sy-subjects">
            {SUBJECTS.map((name) => {
              const { Icon, color } = subjectStyle(name);
              return <button key={name} type="button" aria-pressed={subject === name} onClick={() => { setSubject(name); setPicked(null); }} className="chip"><Icon size={15} aria-hidden="true" style={subject === name ? undefined : { color }} />{name}</button>;
            })}
          </div>
        )}

        <div className="sy-desk" data-list={list || undefined}>
          <div ref={shelves} className="sy-shelves">
            {list && (
              <ul className="rows">
                {path.map((chapter, i) => <ChapterRow key={chapter.id} chapter={chapter} place={i + 1} heaviest={heaviest} color={subjectStyle(subject).color} onStage={setStage} onPractise={start} busy={starting} />)}
              </ul>
            )}
            {layout && shown.map((name, i) => (
              <Shelf key={name} subject={name} chapters={groups[i]} layout={layout.shelves[i]} chosen={chosen.id} next={data.next[name]?.chapter} onChoose={choose}>
                {layout.stand && name === shown.at(-1) && card}
              </Shelf>
            ))}
          </div>
          {!list && (
            <div ref={desk} className="sy-aside">
              <BookCover chapter={chosen} chapters={chapters} step={step} waiting={data.focus.includes(chosen.id)} onChoose={choose} onStage={setStage} onStart={start} busy={starting} />
            </div>
          )}
        </div>

        <div className="sy-more">
          {focus.length > 0 && <Waiting chapters={focus} onStart={start} busy={starting} />}
          <Link to="/progress" className="sy-ready">
            <SmallDial value={finishedShare(chapters)} color="var(--brand-orange)" className="w-[104px]" />
            <span><b><span className="text-[26px] leading-none tracking-[-0.03em] tabular-nums">{marks}</span> of {FULL_MARKS} marks</b><span className="block mt-0.5 text-[13px] text-muted">{marks ? "are in the chapters you finished." : "Finish a chapter, and the needle moves."}</span></span>
            <ArrowRight size={17} aria-hidden="true" className="ml-auto shrink-0 text-faint" />
          </Link>
          {!layout?.stand && card}
        </div>
        <p className="sy-source">
          Chapter weights come from all 19 JEE Main papers of 2025, shared out over the 25 questions of each subject, <a href={WEIGHTS_FROM} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3 hover:text-ink">counted by SelfStudys</a>. The next paper can differ, so use them to plan and not to leave chapters out.
          {" "}<Link to="/rank-estimator" className="underline underline-offset-3 hover:text-ink">What rank do my marks give?</Link>
        </p>
      </div>
    </main>
  );
}
