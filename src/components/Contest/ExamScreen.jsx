import { useEffect, useMemo, useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, LayoutGrid, LogOut } from "lucide-react";
import Markdown from "../Markdown";
import Bar from "../ui/Bar";
import Modal from "../ui/Modal";
import Tabs from "../ui/Tabs";
import SubjectArt from "../Workspace/SubjectArt";
import ExamAnswer from "./ExamAnswer";
import ExamClock from "./ExamClock";
import ExamPalette from "./ExamPalette";
import PaletteBubble from "./PaletteBubble";
import useExamKeys from "../../hooks/useExamKeys";
import { PALETTE_STATES, TYPE_LABEL, toggleOption } from "../../utils/contest";
import { plural } from "../../utils/format";
import { subjectStyle } from "../../utils/subjects";

const subjectOf = (question) => question.subject || "Questions";

/** What a question brings and costs. */
function Marks({ question: { points, negativePoints, inputType } }) {
  return (
    <span className="question-fact ml-auto">
      <span className="sr-only">Marks</span>
      <b className="font-semibold text-success">+{points ?? 1}</b>
      <b className={`font-semibold ${negativePoints ? "text-danger" : "text-faint"}`}>{negativePoints ? `−${negativePoints}` : 0}</b>
      {inputType === "mcq_multi" && "partial marks"}
    </span>
  );
}

/**
 * The paper of a contest. `answers` and `marked` are objects by question id, `status` is [text, colour class].
 * `onQuestion` is told which question is on the screen. `start` is the id of the question to begin with; questions with time on them were seen before.
 */
export default function ExamScreen({ start, title, virtual, status, notice, questions, answers, marked, onAnswer, onMark, onQuestion, endsAt, length, onQuit, onSubmit, submitting, submitError, noCopy }) {
  const [index, setIndex] = useState(() => Math.max(0, questions.findIndex((q) => q._id === start)));
  const [visited, setVisited] = useState(() => Object.fromEntries(questions.filter((q) => q.seconds > 0).map((q) => [q._id, true])));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const question = questions[index];

  useEffect(() => {
    setVisited((prev) => (prev[question._id] ? prev : { ...prev, [question._id]: true }));
    onQuestion(question._id);
  }, [question._id, onQuestion]);

  const groups = useMemo(() => {
    const bySubject = new Map();
    questions.forEach((q, i) => {
      const subject = subjectOf(q);
      if (!bySubject.has(subject)) bySubject.set(subject, []);
      bySubject.get(subject).push({ ...q, index: i });
    });
    return [...bySubject];
  }, [questions]);

  const stateOf = (q) => {
    const answered = Boolean(answers[q._id]);
    if (marked[q._id]) return answered ? "markedAnswered" : "marked";
    return answered ? "answered" : visited[q._id] ? "skipped" : "new";
  };
  const counts = Object.fromEntries(PALETTE_STATES.map((s) => [s.id, 0]));
  questions.forEach((q) => (counts[stateOf(q)] += 1));
  const answeredCount = counts.answered + counts.markedAnswered;
  const markedCount = counts.marked + counts.markedAnswered;
  const open = questions.length - answeredCount;
  const answeredIn = (list) => list.filter((q) => answers[q._id]).length;

  const go = (next) => {
    setIndex(Math.min(questions.length - 1, Math.max(0, next)));
    setPaletteOpen(false);
  };
  const last = index === questions.length - 1;
  const isMarked = Boolean(marked[question._id]);
  const goToNext = (states) => {
    const same = questions.map((q, i) => [stateOf(q), i]).filter(([state]) => states.includes(state));
    setFinishing(false);
    go((same.find(([, i]) => i > index) || same[0])[1]);
  };

  const mark = () => {
    onMark(question._id, !isMarked);
    if (!isMarked && !last) go(index + 1);
  };
  const choose = (id) => onAnswer(question._id, question.inputType === "mcq_multi" ? toggleOption(answers[question._id] || "", id) : id);
  const options = question.inputType.startsWith("mcq") ? question.options || [] : [];
  useExamKeys({
    arrowleft: () => go(index - 1),
    arrowright: () => go(index + 1),
    m: mark,
    ...(options.length > 0 && { backspace: () => onAnswer(question._id, ""), delete: () => onAnswer(question._id, "") }),
    ...Object.fromEntries(options.flatMap(({ id }, i) => [[String(id).toLowerCase(), () => choose(id)], [String(i + 1), () => choose(id)]])),
  });

  return (
    <div onCopy={noCopy ? (e) => e.preventDefault() : undefined} className="exam">
      <header className="exam-bar">
        <div className="min-w-0">
          <h1 className="text-[15px] leading-tight truncate">{title}</h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] leading-tight text-faint"><span aria-hidden="true" className={`w-1.5 h-1.5 shrink-0 rounded-full ${status[1]}`} /> <span className="truncate">{virtual && <span className="max-sm:hidden">Virtual contest. </span>}{status[0]}</span></p>
        </div>
        {groups.length > 1 && (
          <Tabs
            label="Subjects" active={subjectOf(question)} className="tab-pills exam-subjects"
            tabs={groups.map(([name, list]) => [name, <>{name} <span className="text-xs text-faint tabular-nums">{answeredIn(list)}/{list.length}</span></>, subjectStyle(name).Icon])}
            onChange={(name) => go(groups.find(([subject]) => subject === name)[1][0].index)}
          />
        )}
        <div className="flex items-center justify-end gap-2">
          <ExamClock endsAt={endsAt} length={length} />
          <button onClick={() => setPaletteOpen(true)} aria-label="Question palette" className="lg:hidden icon-btn icon-btn-outline"><LayoutGrid size={18} /></button>
          <button onClick={onQuit} className="hidden lg:inline-flex btn btn-sm btn-ghost"><LogOut size={15} /> Leave</button>
        </div>
      </header>
      {notice && <p role="status" className="shrink-0 px-4 py-2 text-sm bg-medium/15 max-lg:border-b border-line lg:rounded-xl">{notice}</p>}

      <div className="exam-body">
        <main className="exam-main">
          <div key={question._id} className="exam-paper animate-fade">
            <section aria-label="Question" className="question-body exam-card">
              <div className="flex flex-wrap items-center gap-2">
                <span className="question-fact">{TYPE_LABEL[question.inputType] || "Answer"}</span>
                {question.section && <span className="question-fact max-sm:hidden">{question.section}</span>}
                <Marks question={question} />
              </div>
              <h2 className="mt-4 text-[24px] lg:text-[28px] leading-tight">Question {index + 1}</h2>
              <Markdown className="mt-3 text-[17px] lg:text-[19px] leading-[1.65]">{question.statement}</Markdown>
              <SubjectArt subject={question.subject} />
            </section>
            <section aria-label="Your answer" className="exam-card exam-answer">
              <ExamAnswer question={question} value={answers[question._id] || ""} onChange={(answer) => onAnswer(question._id, answer)} />
            </section>
          </div>

          <footer className="exam-foot">
            <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous question" className="btn btn-secondary max-sm:px-3"><ChevronLeft size={17} /> <span className="hidden sm:inline">Previous</span></button>
            <p className="max-lg:hidden mx-auto text-[13px] text-faint">Keys: {options.length > 0 && <><kbd>A</kbd> to <kbd>{String.fromCharCode(64 + options.length)}</kbd> choose, </>}<kbd>←</kbd> <kbd>→</kbd> move, <kbd>M</kbd> marks</p>
            <button onClick={mark} className="btn btn-secondary max-lg:ml-auto">
              <Bookmark size={16} className={isMarked ? "fill-current text-violet" : "text-violet"} />
              {isMarked ? "Unmark" : <span>Mark<span className="hidden sm:inline"> for review</span></span>}
            </button>
            {last ? (
              <button onClick={() => setFinishing(true)} className="btn btn-primary">Finish</button>
            ) : (
              <button onClick={() => go(index + 1)} className="btn btn-primary">Save & next <ChevronRight size={17} /></button>
            )}
          </footer>
        </main>

        <ExamPalette
          groups={groups} stateOf={stateOf} counts={counts} answered={answeredCount} total={questions.length} index={index} onGo={go}
          open={paletteOpen} onClose={() => setPaletteOpen(false)} submitting={submitting} submitError={submitError} onSubmit={() => setFinishing(true)} onQuit={onQuit}
        />
      </div>

      <Modal
        open={finishing} onClose={() => setFinishing(false)} size="sm" title="Submit the paper?"
        description={`You answered ${answeredCount} of ${questions.length} questions. You cannot change answers after this.`}
        footer={(
          <>
            <button onClick={() => setFinishing(false)} className="btn btn-ghost">Keep going</button>
            <button
              disabled={submitting}
              onClick={() => {
                setFinishing(false);
                onSubmit();
              }}
              className="btn btn-primary"
            >
              Submit
            </button>
          </>
        )}
      >
        <ul className="space-y-4">
          {groups.map(([name, list]) => {
            const { Icon, color } = subjectStyle(name);
            return (
              <li key={name} className="grid grid-cols-[104px_1fr_auto] items-center gap-3 text-sm">
                <span className="flex items-center gap-2 font-semibold"><Icon size={16} style={{ color }} /> {name}</span>
                <Bar value={answeredIn(list) / list.length} color="var(--color-success)" label={`${answeredIn(list)} of ${list.length} answered`} />
                <span className="text-muted tabular-nums">{answeredIn(list)} of {list.length}</span>
              </li>
            );
          })}
        </ul>
        {(open > 0 || markedCount > 0) && (
          <div className="mt-5 grid gap-2">
            {open > 0 && <button type="button" onClick={() => goToNext(["new", "skipped", "marked"])} className="check-row"><PaletteBubble small state="skipped" /> {plural(open, "question")} without an answer <ChevronRight size={16} className="ml-auto text-faint" /></button>}
            {markedCount > 0 && <button type="button" onClick={() => goToNext(["marked", "markedAnswered"])} className="check-row"><Bookmark size={16} className="text-violet" /> {plural(markedCount, "question")} marked for review <ChevronRight size={16} className="ml-auto text-faint" /></button>}
          </div>
        )}
      </Modal>
    </div>
  );
}
