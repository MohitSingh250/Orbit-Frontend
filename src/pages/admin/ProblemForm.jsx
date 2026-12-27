import { useState } from "react";
import { Plus, X } from "lucide-react";
import Field from "../../components/ui/Field";
import TagInput from "../../components/ui/TagInput";
import { LEVELS } from "../../utils/levels";
import useLoaded from "../../hooks/useLoaded";
import AnswerFields from "./AnswerFields";
import FormActions from "./FormActions";
import { EMPTY_OPTIONS } from "./problemDefaults";

export default function ProblemForm({ initialData, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    title: "",
    statement: "",
    subject: "Physics",
    chapter: "",
    difficulty: "medium",
    topics: [],
    tags: [],
    inputType: "mcq_single",
    options: EMPTY_OPTIONS,
    correctAnswer: "",
    points: 1,
    numericTolerance: 0.001,
    isPremium: false,
    hints: [],
    solution: "",
    ...initialData,
    exam: initialData?.exam || "",
    examYear: initialData?.examYear || "",
    examSession: initialData?.examSession || "",
    level: initialData?.level || "",
    concept: initialData?.concept || "",
    formulas: (initialData?.formulas || []).join("\n"),
    mistake: initialData?.mistake || "",
  });

  const [tagInput, setTagInput] = useState("");
  const [topicInput, setTopicInput] = useState("");

  const patch = (changes) => setFormData((prev) => ({ ...prev, ...changes }));
  const bind = (name) => ({ name, value: formData[name], onChange: (e) => patch({ [name]: e.target.value }) });
  const { hints } = formData;
  const { data: syllabus } = useLoaded("/syllabus");
  const chapters = (syllabus?.chapters || []).filter((c) => c.subject === formData.subject);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Text typed without pressing Enter still counts.
    const withPending = (list, text) => (text.trim() && !list.includes(text.trim()) ? [...list, text.trim()] : list);
    onSubmit({
      ...formData,
      ...(!formData.exam && { examYear: "", examSession: "" }),
      level: formData.level || null,
      formulas: formData.formulas.split("\n").map((line) => line.trim()).filter(Boolean),
      topics: withPending(formData.topics, topicInput),
      tags: withPending(formData.tags, tagInput),
      hints: hints.filter((h) => h.text.trim()).map((h, i) => ({ level: i + 1, text: h.text.trim() })),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-8 space-y-6">
      {formData.code && (
        <p className="notice">This question comes from <b className="font-semibold">content/questions</b> in the backend. Change it there too, or the next update from the files brings the old text back.</p>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <Field label="Title" required {...bind("title")} className="col-span-2" />
        <Field label="Subject" as="select" {...bind("subject")} onChange={(e) => patch({ subject: e.target.value, chapter: "" })}>
          {["Physics", "Chemistry", "Maths"].map((name) => <option key={name}>{name}</option>)}
        </Field>
        <Field label="Difficulty" as="select" {...bind("difficulty")}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </Field>
      </div>

      <Field label="Question" as="textarea" rows={7} required {...bind("statement")} hint="Markdown works. Write maths between dollar signs: $x^2$." />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Field label="Chapter" as="select" {...bind("chapter")} hint="The syllabus and the practice sets sort questions by this.">
          <option value="">Find it from the topics and the title</option>
          {chapters.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </Field>
        <Field label="Level" as="select" {...bind("level")} hint="Its step on the way from the basics to JEE Advanced.">
          <option value="">No level</option>
          {LEVELS.map(({ id, name }) => <option key={id} value={id}>{id}. {name}</option>)}
        </Field>
        <Field label="Concept" placeholder="Relative velocity" {...bind("concept")} hint="The one idea it trains." />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <TagInput label="Topics" items={formData.topics} onChange={(topics) => patch({ topics })} text={topicInput} onText={setTopicInput} />
        <TagInput label="Tags" items={formData.tags} onChange={(tags) => patch({ tags })} text={tagInput} onText={setTagInput} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Field label="Asked in" as="select" {...bind("exam")}>
          <option value="">Not from an exam</option>
          <option value="JEE Main">JEE Main</option>
          <option value="JEE Advanced">JEE Advanced</option>
        </Field>
        <Field label="Year" type="number" min="1990" max="2100" placeholder="2024" disabled={!formData.exam} required={Boolean(formData.exam)} {...bind("examYear")} />
        <Field label="Session" placeholder="27 Jan, shift 1" disabled={!formData.exam} {...bind("examSession")} />
      </div>

      <AnswerFields value={formData} onChange={patch} />

      <div className="pt-6 border-t border-line">
        <span className="label">Hints</span>
        <div className="space-y-2">
          {hints.map((hint, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input aria-label={`Hint ${idx + 1}`} placeholder={`Hint ${idx + 1}`} value={hint.text} onChange={(e) => patch({ hints: hints.map((h, i) => (i === idx ? { ...h, text: e.target.value } : h)) })} className="input flex-1" />
              <button type="button" aria-label={`Remove hint ${idx + 1}`} onClick={() => patch({ hints: hints.filter((_, i) => i !== idx) })} className="icon-btn hover:!text-danger"><X size={17} /></button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => patch({ hints: [...hints, { text: "" }] })} className="btn btn-sm btn-ghost mt-1 -ml-3"><Plus size={15} /> Add hint</button>
      </div>

      <Field label="Solution" as="textarea" rows={5} {...bind("solution")} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="Formulas" as="textarea" rows={3} {...bind("formulas")} hint="One on each line." />
        <Field label="Common mistake" as="textarea" rows={3} {...bind("mistake")} hint="What most students get wrong here." />
      </div>

      <label className="flex items-center gap-3">
        <input type="checkbox" checked={Boolean(formData.isPremium)} onChange={(e) => patch({ isPremium: e.target.checked })} className="w-[18px] h-[18px] accent-brand" />
        Premium problem. Only Premium members can open it.
      </label>

      <FormActions loading={loading} onCancel={onCancel} label="Save problem" />
    </form>
  );
}
