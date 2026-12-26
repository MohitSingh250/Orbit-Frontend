import { BookOpen, Star, GraduationCap, Zap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
  const location = useLocation();
  return (
    <aside
      className="
        w-64 bg-surface
        border-r border-line
        p-6 flex-col hidden md:flex 
        shadow-md backdrop-blur-md
      "
    >
      <h2 className="text-xl font-semibold text-ink mb-8 tracking-tight flex items-center gap-2">
        📚 <span>Library</span>
      </h2>

      <nav className="space-y-2">
        {/* All Problems */}
        <Link
          to="/problems"
          className={`
            w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 
            transition duration-200
            ${location.pathname === "/problems" 
              ? "bg-fill text-brand-text" 
              : "text-muted hover:text-brand-text hover:bg-fill"}
          `}
        >
          <BookOpen size={18} className="text-faint" />
          <span>All Problems</span>
        </Link>

        {/* Study Plan */}
        <Link
          to="/study-plan"
          className={`
            w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 
            transition duration-200
            ${location.pathname === "/study-plan" 
              ? "bg-fill text-brand-text" 
              : "text-muted hover:text-brand-text hover:bg-fill"}
          `}
        >
          <GraduationCap size={18} className="text-faint" />
          <span>Study Plan</span>
        </Link>

        {/* Quest */}
        <Link
          to="/quest"
          className={`
            w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 
            transition duration-200
            ${location.pathname === "/quest" 
              ? "bg-fill text-brand-text" 
              : "text-muted hover:text-brand-text hover:bg-fill"}
          `}
        >
          <Zap size={18} className="text-faint" />
          <span>Quest</span>
          <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold bg-easy text-white rounded">New</span>
        </Link>

        {/* Favorites (Active) */}
        <Link
          to="/favorites"
          className={`
            w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 
            transition duration-200
            ${location.pathname === "/favorites" 
              ? "bg-fill border border-line text-ink" 
              : "text-muted hover:text-ink hover:bg-fill hover:border-line"}
          `}
        >
          <Star size={18} className={location.pathname === "/favorites" ? "text-brand-text" : "text-faint"} />
          <span>Favorites</span>
        </Link>
      </nav>

      <div className="mt-auto pt-8 border-t border-line text-sm text-faint">
        <p>© 2025 JEE Physics Arena</p>
      </div>
    </aside>
  );
}
