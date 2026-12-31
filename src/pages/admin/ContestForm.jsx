import { useState } from "react";
import toast from "react-hot-toast";
import Field from "../../components/ui/Field";
import { toLocalInput } from "../../utils/day";
import ContestFace from "./ContestFace";
import FormActions from "./FormActions";

/** The settings of a contest, with what they mean beside them. `children` stands below that. */
export default function ContestForm({ initialData, onSubmit, onCancel, loading, children }) {
  // Only what this form edits, so saving cannot overwrite participants or problems.
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    contestNumber: initialData?.contestNumber || "",
    type: initialData?.type || "weekly",
    difficulty: initialData?.difficulty || "medium",
    format: initialData?.format || "",
    bannerImage: initialData?.bannerImage || "",
    startTime: toLocalInput(initialData?.startTime),
    endTime: toLocalInput(initialData?.endTime),
  });

  const bind = (name) => ({ name, value: formData[name], onChange: (e) => setFormData((prev) => ({ ...prev, [name]: e.target.value })) });

  const handleSubmit = (e) => {
    e.preventDefault();
    const start = new Date(formData.startTime);
    const end = new Date(formData.endTime);
    if (end <= start) return toast.error("The contest must end after it starts");
    onSubmit({
      ...formData,
      format: formData.format || null,
      contestNumber: formData.contestNumber ? Number(formData.contestNumber) : undefined,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
    });
  };

  return (
    <div className="adm-editor">
      <form onSubmit={handleSubmit} className="min-w-0">
        <section className="adm-card space-y-5">
          <div className="grid sm:grid-cols-[2fr_1fr] gap-5">
            <Field label="Title" required placeholder="Weekly Contest 42" {...bind("title")} />
            <Field label="Number" type="number" min="1" placeholder="Next number" {...bind("contestNumber")} />
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Start (your local time)" type="datetime-local" required {...bind("startTime")} />
            <Field label="End (your local time)" type="datetime-local" required {...bind("endTime")} />
          </div>
          <Field
            label="Paper" as="select" disabled={Boolean(initialData)} {...bind("format")}
            hint="The weekly JEE Main and biweekly JEE Advanced contests are created by themselves. Use this form for extra ones."
          >
            <option value="">My own questions</option>
            <option value="jee-main">JEE Main (75 questions, can be filled from the question bank)</option>
            <option value="jee-advanced">JEE Advanced (54 questions, can be filled from the question bank)</option>
          </Field>
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Type" as="select" {...bind("type")}>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Biweekly</option>
              <option value="special">Special</option>
            </Field>
            <Field label="Difficulty" as="select" {...bind("difficulty")}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="jee-mains">JEE Mains</option>
              <option value="jee-advanced">JEE Advanced</option>
            </Field>
          </div>
          <Field label="Banner image link (optional)" placeholder="https://example.com/banner.jpg" {...bind("bannerImage")} />
        </section>
        <FormActions loading={loading} onCancel={onCancel} label="Save contest" />
      </form>
      <aside className="adm-beside"><ContestFace value={formData} />{children}</aside>
    </div>
  );
}
