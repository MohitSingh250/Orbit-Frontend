import { useState } from "react";
import { X, Plus } from "lucide-react";
import AnswerFields from "./AnswerFields";
import { EMPTY_OPTIONS } from "./problemDefaults";

export default function ProblemForm({ initialData, onSubmit, onCancel, loading }) {
  const [formData, setFormData] = useState({
    title: "",
    statement: "",
    subject: "Physics",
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
  });

  const [tagInput, setTagInput] = useState("");
  const [topicInput, setTopicInput] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const setHints = (hints) => setFormData((prev) => ({ ...prev, hints }));

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      }
      setTagInput("");
    }
  };

  const removeTag = (tag) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const addTopic = (e) => {
    if (e.key === 'Enter' && topicInput.trim()) {
      e.preventDefault();
      if (!formData.topics.includes(topicInput.trim())) {
        setFormData(prev => ({ ...prev, topics: [...prev.topics, topicInput.trim()] }));
      }
      setTopicInput("");
    }
  };

  const removeTopic = (topic) => {
    setFormData(prev => ({ ...prev, topics: prev.topics.filter(t => t !== topic) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Text typed without pressing Enter still counts.
    const withPending = (list, text) => (text.trim() && !list.includes(text.trim()) ? [...list, text.trim()] : list);
    onSubmit({
      ...formData,
      ...(!formData.exam && { examYear: "", examSession: "" }),
      topics: withPending(formData.topics, topicInput),
      tags: withPending(formData.tags, tagInput),
      hints: formData.hints.filter((h) => h.text.trim()).map((h, i) => ({ level: i + 1, text: h.text.trim() })),
    });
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

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-bold text-[#8A8A8A] uppercase">Subject</label>
            <select
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all"
            >
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Maths">Maths</option>
            </select>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-[#8A8A8A] uppercase">Topics</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.topics.map(topic => (
              <span key={topic} className="px-3 py-1 rounded-full bg-[#FFA217]/10 text-[#FFA217] text-xs font-bold border border-[#FFA217]/20 flex items-center gap-2">
                {topic}
                <X size={14} className="cursor-pointer" onClick={() => removeTopic(topic)} />
              </span>
            ))}
          </div>
          <input
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            onKeyDown={addTopic}
            className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all"
            placeholder="Type topic and press Enter"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-[#8A8A8A] uppercase">Tags</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {formData.tags.map(tag => (
              <span key={tag} className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-bold border border-blue-500/20 flex items-center gap-2">
                {tag}
                <X size={14} className="cursor-pointer" onClick={() => removeTag(tag)} />
              </span>
            ))}
          </div>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag}
            className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none transition-all"
            placeholder="Type tag and press Enter"
          />
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-bold text-[#8A8A8A] uppercase">Asked in (previous-year questions)</span>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select name="exam" aria-label="Exam" value={formData.exam} onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none">
            <option value="">Not from an exam</option>
            <option value="JEE Main">JEE Main</option>
            <option value="JEE Advanced">JEE Advanced</option>
          </select>
          <input name="examYear" type="number" min="1990" max="2100" aria-label="Year" placeholder="Year, for example 2024" value={formData.examYear} onChange={handleChange} disabled={!formData.exam} required={Boolean(formData.exam)} className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none disabled:opacity-40" />
          <input name="examSession" aria-label="Session" placeholder="Session, for example 27 Jan, shift 1" value={formData.examSession} onChange={handleChange} disabled={!formData.exam} className="w-full px-4 py-3 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none disabled:opacity-40" />
        </div>
      </div>

      <AnswerFields value={formData} onChange={(patch) => setFormData((prev) => ({ ...prev, ...patch }))} />

      <div className="space-y-2 border-t border-[#3E3E3E] pt-8">
        <div className="space-y-3 pb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#8A8A8A] uppercase">Hints</span>
            <button type="button" onClick={() => setHints([...formData.hints, { text: "" }])} className="text-xs font-bold text-[#FFA217] hover:underline flex items-center gap-1">
              <Plus size={14} /> Add Hint
            </button>
          </div>
          {formData.hints.map((hint, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <input
                type="text"
                aria-label={`Hint ${idx + 1}`}
                value={hint.text}
                onChange={(e) => setHints(formData.hints.map((h, i) => (i === idx ? { ...h, text: e.target.value } : h)))}
                className="flex-1 px-4 py-2 rounded-xl bg-[#1A1A1A] border border-[#3E3E3E] text-white focus:border-[#FFA217] outline-none"
                placeholder={`Hint ${idx + 1}`}
              />
              <button type="button" aria-label={`Remove hint ${idx + 1}`} onClick={() => setHints(formData.hints.filter((_, i) => i !== idx))} className="p-2 text-red-500">
                <X size={16} />
              </button>
            </div>
          ))}
          <label className="flex items-center gap-3 pt-3 text-sm text-white">
            <input type="checkbox" checked={Boolean(formData.isPremium)} onChange={(e) => setFormData((prev) => ({ ...prev, isPremium: e.target.checked }))} className="w-4 h-4 accent-[#FFA217]" />
            Premium problem (only Premium members can open it)
          </label>
        </div>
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
