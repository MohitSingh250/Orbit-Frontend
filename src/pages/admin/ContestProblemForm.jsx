import { useDeferredValue, useState } from "react";
import Field from "../../components/ui/Field";
import AnswerFields from "./AnswerFields";
import FormActions from "./FormActions";
import MathField from "./MathField";
import { EMPTY_OPTIONS } from "./problemDefaults";
import QuestionPreview from "./QuestionPreview";

/** A question of a contest with its marks. `children` stands above the form fields. */
export default function ContestProblemForm({ initialData, onSubmit, onCancel, loading, children }) {
  const [formData, setFormData] = useState({
    title: "",
    statement: "",
    subject: "Physics",
    inputType: "mcq_single",
    options: EMPTY_OPTIONS,
    correctAnswer: "",
    points: 4,
    negativePoints: initialData ? 0 : 1,
    difficulty: "medium",
    solution: "",
    numericTolerance: 0.001,
    ...initialData,
  });

  const patch = (changes) => setFormData((prev) => ({ ...prev, ...changes }));
  const bind = (name) => ({ name, value: formData[name], onChange: (e) => patch({ [name]: e.target.value }) });

  const shown = useDeferredValue(formData);
  const submit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={submit} className="adm-editor">
      <div className="space-y-4 min-w-0">
        {children}
        <section className="adm-card space-y-5">
          <h2>Question</h2>
          <Field label="Title" required {...bind("title")} />
          <MathField label="Text" rows={8} required name="statement" value={formData.statement} onWrite={(statement) => patch({ statement })} hint="The keys write maths where the cursor is." />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 items-end">
            <Field label="Subject" as="select" {...bind("subject")}>
              {["Physics", "Chemistry", "Maths"].map((name) => <option key={name}>{name}</option>)}
            </Field>
            <Field label="Difficulty" as="select" {...bind("difficulty")}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Field>
            <Field label="Marks if right" type="number" min="1" required {...bind("points")} />
            <Field label="Lost if wrong" type="number" min="0" step="any" {...bind("negativePoints")} />
          </div>
        </section>
        <section className="adm-card space-y-5"><h2>Answer</h2><AnswerFields value={formData} onChange={patch} /></section>
        <section className="adm-card"><MathField label="Solution" rows={6} name="solution" value={formData.solution} onWrite={(solution) => patch({ solution })} hint="Students see it after the contest." /></section>
        <FormActions loading={loading} onCancel={onCancel} label="Save question" />
      </div>
      <aside className="adm-beside"><QuestionPreview value={shown} /></aside>
    </form>
  );
}
