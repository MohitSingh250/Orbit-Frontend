import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Clock, FileText, Loader2, Timer } from "lucide-react";
import api from "../../api";
import { formatDuration } from "../../utils/day";
import { errorMessage } from "../../utils/errors";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const PRESETS = [
  { id: "jee-main", title: "JEE Main paper", text: "75 questions, 3 hours, 300 marks. Each subject has 20 single-choice and 5 numerical questions.", body: { pattern: "jee-main", subjects: SUBJECTS, title: "JEE Main paper" } },
  { id: "subject", title: "Half-length test", text: "30 questions from all three subjects in 72 minutes.", body: { subjects: SUBJECTS, count: 30, minutes: 72, title: "Half-length test" } },
  { id: "quick", title: "Quick practice", text: "9 mixed questions in 20 minutes. Only problems you have not solved.", body: { subjects: SUBJECTS, count: 9, minutes: 20, unsolvedOnly: true, title: "Quick practice" } },
];
const CARD = "rounded-xl bg-[var(--bg-secondary)]";
const FIELD = "w-full px-3 py-2 rounded-lg text-sm bg-[var(--bg-tertiary)] border border-transparent outline-none focus:border-[var(--brand-orange)]";
const chip = (on) => `px-3 py-1.5 rounded-full text-sm border ${on ? "border-[var(--brand-orange)] bg-[var(--brand-orange)]/10" : "border-transparent bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`;
const toggled = (list, item) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

export default function MockTests() {
  const navigate = useNavigate();
  const [tests, setTests] = useState(null);
  const [topics, setTopics] = useState([]);
  const [exams, setExams] = useState([]);
  const [starting, setStarting] = useState(null);
  const [form, setForm] = useState({ subjects: ["Physics"], topics: [], count: 15, minutes: 40, difficulty: "", exam: "", unsolvedOnly: false, negativeMarking: true, negativeNumeric: false });
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    api.get("/tests").then((res) => setTests(res.data)).catch((err) => {
      setTests([]);
      toast.error(errorMessage(err, "Could not load your tests"));
    });
    api.get("/problems/topics").then((res) => setTopics(res.data)).catch(() => {});
    api.get("/problems/exams").then((res) => setExams(res.data)).catch(() => {});
  }, []);

  const start = async (id, body) => {
    setStarting(id);
    try {
      const { data } = await api.post("/tests", body);
      if (data.questions < data.requested) toast(`Only ${data.questions} of ${data.requested} questions were available.`);
      navigate(`/tests/${data._id}`);
    } catch (err) {
      toast.error(errorMessage(err, "Could not start the test"));
      setStarting(null);
    }
  };

  const running = tests?.find((t) => !t.submittedAt && new Date(t.endsAt) > new Date());
  const past = tests?.filter((t) => t !== running) || [];
  const shownTopics = topics.filter((t) => form.subjects.includes(t.subject));
  const busy = Boolean(starting || running);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Mock tests</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">Timed papers with JEE marking. You get a full solution review, and wrong answers go to your revision list.</p>
      </div>

      {running && (
        <Link to={`/tests/${running._id}`} className="flex items-center gap-4 p-4 rounded-xl border border-[var(--brand-orange)] bg-[var(--brand-orange)]/10">
          <Timer className="text-[var(--brand-orange)] shrink-0" />
          <span className="flex-1 min-w-0"><b className="block truncate">{running.title} is running</b><span className="text-sm text-[var(--text-secondary)]">Ends at {new Date(running.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}. Finish it to start a new one.</span></span>
          <span className="flex items-center gap-1 text-sm font-semibold">Continue <ArrowRight size={16} /></span>
        </Link>
      )}

      <section className="grid md:grid-cols-3 gap-4">
        {PRESETS.map((preset) => (
          <div key={preset.id} className={`${CARD} p-5 flex flex-col`}>
            <h2 className="font-semibold">{preset.title}</h2>
            <p className="mt-1 mb-5 flex-1 text-sm text-[var(--text-secondary)]">{preset.text}</p>
            <button disabled={busy} onClick={() => start(preset.id, preset.body)} className="w-full py-2 rounded-lg text-sm font-semibold bg-[var(--brand-orange)] text-[#1a1a1a] disabled:opacity-40">{starting === preset.id ? "Starting…" : "Start"}</button>
          </div>
        ))}
      </section>

      <form
        className={`${CARD} p-5 sm:p-6 space-y-5`}
        onSubmit={(e) => {
          e.preventDefault();
          start("custom", { ...form, count: Number(form.count), minutes: Number(form.minutes) });
        }}
      >
        <h2 className="font-semibold">Build your own</h2>
        <fieldset>
          <legend className="text-xs text-[var(--text-tertiary)] mb-2">Subjects</legend>
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((subject) => <button type="button" key={subject} aria-pressed={form.subjects.includes(subject)} onClick={() => set({ subjects: toggled(form.subjects, subject), topics: [] })} className={chip(form.subjects.includes(subject))}>{subject}</button>)}
          </div>
        </fieldset>
        {shownTopics.length > 0 && (
          <fieldset>
            <legend className="text-xs text-[var(--text-tertiary)] mb-2">Chapters {form.topics.length ? `(${form.topics.length} chosen)` : "(all)"}</legend>
            <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
              {shownTopics.map((t) => <button type="button" key={t.id} aria-pressed={form.topics.includes(t.id)} onClick={() => set({ topics: toggled(form.topics, t.id) })} className={chip(form.topics.includes(t.id))}>{t.label} <span className="text-xs text-[var(--text-tertiary)]">{t.count}</span></button>)}
            </div>
          </fieldset>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-[var(--text-tertiary)]">
          <label className="space-y-2"><span>Questions</span><input type="number" required min={form.subjects.length || 1} max="90" value={form.count} onChange={(e) => set({ count: e.target.value })} className={`${FIELD} text-[var(--text-primary)]`} /></label>
          <label className="space-y-2"><span>Minutes</span><input type="number" required min="5" max="360" value={form.minutes} onChange={(e) => set({ minutes: e.target.value })} className={`${FIELD} text-[var(--text-primary)]`} /></label>
          <label className="space-y-2"><span>Difficulty</span>
            <select value={form.difficulty} onChange={(e) => set({ difficulty: e.target.value })} className={`${FIELD} text-[var(--text-primary)]`}><option value="">Any</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select>
          </label>
          <label className="space-y-2"><span>Past papers</span>
            <select value={form.exam} onChange={(e) => set({ exam: e.target.value })} className={`${FIELD} text-[var(--text-primary)]`}><option value="">All problems</option>{exams.map(({ exam }) => <option key={exam} value={exam}>{exam} only</option>)}</select>
          </label>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[var(--text-secondary)]">
          {[["unsolvedOnly", "Only problems I have not solved"], ["negativeMarking", "−1 for a wrong single-choice answer"], ["negativeNumeric", "−1 for a wrong numerical answer"]].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form[key]} onChange={(e) => set({ [key]: e.target.checked })} className="w-4 h-4 accent-[var(--brand-orange)]" /> {label}</label>
          ))}
        </div>
        <button disabled={busy || !form.subjects.length} className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[var(--brand-orange)] text-[#1a1a1a] disabled:opacity-40">{starting === "custom" ? "Starting…" : "Start test"}</button>
      </form>

      <section>
        <h2 className="font-semibold mb-3">Past tests</h2>
        {!tests && <Loader2 className="animate-spin text-[var(--text-tertiary)]" />}
        {tests && past.length === 0 && <p className={`${CARD} p-8 text-center text-sm text-[var(--text-tertiary)]`}>Your finished tests appear here.</p>}
        <div className="space-y-2">
          {past.map((t) => (
            <Link key={t._id} to={`/tests/${t._id}`} className={`${CARD} p-4 flex items-center gap-4 hover:bg-[var(--bg-tertiary)]`}>
              <FileText size={18} className="text-[var(--text-tertiary)] shrink-0" />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-medium truncate">{t.title}</span>
                <span className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]"><Clock size={12} /> {new Date(t.startedAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })} · {t.questionCount} questions · {formatDuration(t.minutes * 60000)}</span>
              </span>
              <span className="text-sm font-semibold shrink-0">{t.result ? <>{String(t.result.score).replace("-", "−")}<span className="font-normal text-[var(--text-tertiary)]">/{t.result.maxScore}</span></> : "See result"}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
