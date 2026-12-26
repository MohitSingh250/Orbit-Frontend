import { useState } from "react";
import Field from "../../components/ui/Field";
import AnswerFields from "./AnswerFields";
import FormActions from "./FormActions";
import { EMPTY_OPTIONS } from "./problemDefaults";

export default function ContestProblemForm({ initialData, onSubmit, onCancel, loading }) {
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

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(formData);
      }}
      className="card p-5 sm:p-8 space-y-6"
    >
      <Field label="Title" required {...bind("title")} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <Field label="Subject" as="select" {...bind("subject")}>
          {["Physics", "Chemistry", "Maths"].map((name) => <option key={name}>{name}</option>)}
        </Field>
        <Field label="Difficulty" as="select" {...bind("difficulty")}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </Field>
        <Field label="Marks if correct" type="number" min="1" required {...bind("points")} />
        <Field label="Marks lost if wrong" type="number" min="0" step="any" {...bind("negativePoints")} />
      </div>

      <Field label="Question" as="textarea" rows={7} required {...bind("statement")} hint="Markdown works. Write maths between dollar signs: $x^2$." />
      <AnswerFields value={formData} onChange={patch} />
      <Field label="Solution" as="textarea" rows={5} {...bind("solution")} />
      <FormActions loading={loading} onCancel={onCancel} label="Save problem" />
    </form>
  );
}
