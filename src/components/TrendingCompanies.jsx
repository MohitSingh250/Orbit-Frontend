import React, { useState } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

export default function TrendingCompanies() {
  const [search, setSearch] = useState("");

  const companies = [
    { name: "Google", count: 2174, color: "bg-blue-500" },
    { name: "Uber", count: 426, color: "bg-black" },
    { name: "Amazon", count: 1902, color: "bg-orange-500" },
    { name: "Apple", count: 433, color: "bg-gray-500" },
    { name: "Bloomberg", count: 1146, color: "bg-indigo-500" },
    { name: "Microsoft", count: 1322, color: "bg-blue-600" },
    { name: "Meta", count: 1351, color: "bg-blue-400" },
    { name: "Oracle", count: 335, color: "bg-red-600" },
    { name: "LinkedIn", count: 181, color: "bg-blue-700" },
    { name: "Adobe", count: 327, color: "bg-danger" },
    { name: "TikTok", count: 414, color: "bg-black" },
    { name: "Visa", count: 111, color: "bg-blue-800" },
    { name: "Citadel", count: 99, color: "bg-blue-900" },
  ];

  const filtered = companies.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="bg-surface rounded-xl border border-line overflow-hidden shadow-sm">
      <div className="p-4 border-b border-line-soft flex justify-between items-center bg-fill/30">
        <h3 className="font-bold text-ink text-sm">Trending Companies</h3>
        <div className="flex gap-1">
           <button className="p-1 rounded hover:bg-fill text-muted">
              <ChevronLeft size={14} />
           </button>
           <button className="p-1 rounded hover:bg-fill text-muted">
              <ChevronRight size={14} />
           </button>
        </div>
      </div>
      
      <div className="p-4">
        <div className="relative mb-4">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" size={14} />
           <input 
              type="text" 
              placeholder="Search for a company..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-fill border border-line-soft rounded-lg pl-9 pr-3 py-2 text-xs text-ink focus:outline-none focus:border-brand transition-colors "
           />
        </div>

        <div className="flex flex-wrap gap-2">
           {filtered.map(c => (
              <span 
                 key={c.name}
                 className="px-3 py-1.5 rounded-full bg-fill hover:bg-canvas border border-line-soft text-xs font-medium text-muted hover:text-ink cursor-pointer transition-colors flex items-center gap-2"
              >
                 {c.name}
                 <span className="px-1.5 py-0.5 rounded-md bg-brand text-brand-ink text-[10px] font-bold">
                    {c.count}
                 </span>
              </span>
           ))}
        </div>
      </div>
    </div>
  );
}
