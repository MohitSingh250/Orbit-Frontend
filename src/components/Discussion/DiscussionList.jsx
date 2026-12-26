import { useState, useEffect, useCallback } from "react";
import { MessageSquare, ThumbsUp, Plus, Search, Eye } from "lucide-react";
import DiscussionDetail from "./DiscussionDetail";
import CreateDiscussion from "./CreateDiscussion";
import useLoginGuard from "../../hooks/useLoginGuard";
import Avatar from "../Avatar";
import api from "../../api";

export default function DiscussionList({ problemId }) {
  const requireLogin = useLoginGuard();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list"); // 'list' | 'detail' | 'create'
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchDiscussions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/discussions/problem/${problemId}`);
      setDiscussions(res.data);
    } catch (err) {
      console.error("Error fetching discussions:", err);
    } finally {
      setLoading(false);
    }
  }, [problemId]);

  useEffect(() => {
    fetchDiscussions();
  }, [fetchDiscussions]);

  const filteredDiscussions = discussions.filter(d => 
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.tags?.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (view === "detail" && selectedDiscussion) {
    return (
      <div className="h-full bg-[var(--bg-primary)]">
        <DiscussionDetail 
          discussionId={selectedDiscussion._id} 
          onBack={() => {
            setView("list");
            fetchDiscussions();
          }} 
        />
      </div>
    );
  }

  if (view === "create") {
    return (
      <div className="h-full bg-[var(--bg-primary)]">
        <CreateDiscussion 
          problemId={problemId} 
          onBack={() => setView("list")} 
          onCreated={() => {
            setView("list");
            fetchDiscussions();
          }}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[var(--border-primary)] flex items-center justify-between gap-4 bg-[var(--bg-secondary)]">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] group-focus-within:text-[var(--brand-orange)] transition-colors" size={16} />
          <input 
            type="text" 
            placeholder="Search discussions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-1.5 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-orange)] transition-all placeholder:text-[var(--text-tertiary)]"
          />
        </div>
        <button 
          onClick={() => requireLogin("Sign in to start a discussion") && setView("create")}
          className="flex items-center gap-2 px-4 py-1.5 bg-[#2DB55D] hover:bg-[#269a4f] text-white text-sm font-bold rounded-lg transition-all shrink-0"
        >
          <Plus size={16} />
          New Post
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 space-y-4">
            <div className="w-8 h-8 border-2 border-[var(--brand-orange)] border-t-transparent animate-spin rounded-full"></div>
          </div>
        ) : filteredDiscussions.length > 0 ? (
          <div className="divide-y divide-[var(--border-primary)]">
            {filteredDiscussions.map((d) => (
              <div 
                key={d._id}
                onClick={() => {
                  setSelectedDiscussion(d);
                  setView("detail");
                }}
                className="group p-6 hover:bg-[var(--bg-secondary)]/50 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-4">
                  <Avatar src={d.author?.avatar} className="w-8 h-8 shrink-0 rounded-full object-cover" />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-[12px] mb-1">
                      <span className="font-medium text-[var(--text-primary)]">{d.author?.username || "Deleted user"}</span>
                      <span className="text-[var(--text-tertiary)]">•</span>
                      <span className="text-[var(--text-tertiary)]">{new Date(d.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    </div>
                    
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] group-hover:text-[#2DB55D] transition-colors mb-2 line-clamp-1">
                      {d.title}
                    </h3>
                    
                    <div className="flex items-center gap-4 text-[12px] text-[var(--text-tertiary)]">
                      <div className="flex items-center gap-1">
                        <ThumbsUp size={12} />
                        <span>{d.upvotes?.length || 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageSquare size={12} />
                        <span>{d.commentCount || 0}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye size={12} />
                        <span>{d.views || 0}</span>
                      </div>
                    </div>
                  </div>

                  {d.category && (
                    <div className="hidden sm:block">
                      <span className="px-2 py-0.5 bg-[var(--bg-tertiary)] text-[var(--text-primary)] text-[10px] font-bold rounded uppercase tracking-wider">
                        {d.category}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-60 text-[var(--text-tertiary)] space-y-4">
            <MessageSquare size={48} className="opacity-10" />
            <p className="text-sm font-medium">No discussions yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
