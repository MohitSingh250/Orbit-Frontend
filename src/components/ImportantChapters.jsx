import React, { useEffect, useMemo, useState } from 'react';
import { Search, BookOpen, X } from 'lucide-react';
import api from '../api';

const SUBJECT_COLORS = {
  Physics: 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)]',
  Chemistry: 'bg-[var(--color-medium)]/10 text-[var(--color-medium)]',
  Maths: 'bg-[var(--color-hard)]/10 text-[var(--color-hard)]',
};

/** The topics with the most problems. Picking one filters the problem list. */
export default function ImportantChapters({ isMobileModal = false, onClose, activeTopic, onSelect }) {
  const [topics, setTopics] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/problems/topics')
      .then((res) => setTopics(res.data))
      .catch((err) => console.error('Could not load chapters:', err));
  }, []);

  const chapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics.filter((t) => t.label.toLowerCase().includes(q)).slice(0, 12);
  }, [topics, search]);

  const content = (
    <>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
           <BookOpen size={16} className="text-[var(--brand-orange)]" />
           Important Chapters
        </h3>
      </div>

      <div className="relative mb-4">
         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] w-4 h-4" />
         <input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search chapters"
            placeholder="Search chapters..." 
            className="w-full bg-[var(--bg-tertiary)] text-[var(--text-primary)] text-xs rounded-lg pl-9 pr-3 py-2 focus:outline-none focus:bg-[var(--bg-primary)] focus:border-[var(--brand-orange)] border border-transparent placeholder-[var(--text-tertiary)] transition-all"
         />
      </div>

      <div className="flex flex-wrap gap-2">
        {chapters.length === 0 && (
          <span className="text-xs text-[var(--text-tertiary)]">No chapters found</span>
        )}
        {chapters.map((chapter) => (
          <button
            key={chapter.id}
            onClick={() => {
              onSelect?.(activeTopic === chapter.id ? "" : chapter.id);
              onClose?.();
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-tertiary)] border hover:bg-[var(--bg-secondary)] transition-all ${
              activeTopic === chapter.id ? "border-[var(--brand-orange)]" : "border-transparent"
            }`}
          >
            <span className="text-xs font-medium text-[var(--text-primary)]">{chapter.label}</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${SUBJECT_COLORS[chapter.subject] || SUBJECT_COLORS.Physics}`}>
               {chapter.count}
            </span>
          </button>
        ))}
      </div>
    </>
  );

  if (isMobileModal) {
    return (
      <>
        <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150]" />
        <div className="fixed bottom-0 left-0 w-full z-[160] bg-[var(--bg-secondary)] text-[var(--text-primary)] rounded-t-[32px] border-t border-[var(--border-primary)] shadow-2xl animate-slide-up pb-8">
           <div className="flex flex-col items-center pt-3 pb-1">
              <div className="w-12 h-1.5 rounded-full bg-[var(--bg-tertiary)] mb-4" />
           </div>
           <div className="px-6 pb-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Important Chapters</h2>
              <button onClick={onClose} className="p-2 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
                 <X size={20} />
              </button>
           </div>
           <div className="px-6 max-h-[60vh] overflow-y-auto no-scrollbar">
              {content}
           </div>
        </div>
      </>
    );
  }

  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-4 mt-4 shadow-sm">
      {content}
    </div>
  );
}
