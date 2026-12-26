import { useState } from "react";
import AnswerFields from "./AnswerFields";
import { EMPTY_OPTIONS } from "./problemDefaults";

export default function ContestProblemForm({ initialData, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    title: "",
    statement: "",
    inputType: "mcq_single",
    options: EMPTY_OPTIONS,
    correctAnswer: "",
    points: 4,
    negativePoints: initialData ? 0 : 1,
    difficulty: "medium",
    solution: "",
    numericTolerance: 0.001,
    ...initialData
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 bg-[#282828] p-4 sm:p-8 rounded-2xl border border-[#3E3E3E]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#8A8A8A] uppercase">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all"
            placeholder="Problem Title"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#8A8A8A] uppercase">Points</label>
            <input
              type="number"
              name="points"
              min="1"
              value={formData.points}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="negativePoints" className="text-sm font-bold text-[#8A8A8A] uppercase">Wrong: −</label>
            <input
              id="negativePoints"
              type="number"
              name="negativePoints"
              min="0"
              step="any"
              value={formData.negativePoints}
              onChange={handleChange}
              title="Marks taken away for a wrong answer. Use 0 for no negative marking."
              className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#8A8A8A] uppercase">Difficulty</label>
            <select
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-[#8A8A8A] uppercase">Problem Statement (Markdown)</label>
        <textarea
          name="statement"
          value={formData.statement}
          onChange={handleChange}
          required
          rows={6}
          className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all font-mono"
          placeholder="Describe the problem..."
        />
      </div>

      <AnswerFields value={formData} onChange={(patch) => setFormData((prev) => ({ ...prev, ...patch }))} />

      <div className="space-y-2 border-t border-[#3E3E3E] pt-8">
        <label className="text-sm font-bold text-[#8A8A8A] uppercase">Solution / Editorial (Markdown)</label>
        <textarea
          name="solution"
          value={formData.solution}
          onChange={handleChange}
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all font-mono"
          placeholder="Explain the solution..."
        />
      </div>

      <div className="flex justify-end gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 rounded-xl bg-[#3E3E3E] text-white font-bold hover:bg-[#4E4E4E] transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3 rounded-xl bg-[#FFA217] text-black font-bold hover:bg-[#ffb347] transition-all shadow-lg shadow-orange-500/20 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Problem"}
        </button>
      </div>
    </form>
  );
}
