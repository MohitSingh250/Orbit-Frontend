import React from "react";
import { ArrowRight, Play, Send, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import Markdown from "../Markdown";
import Stopwatch from "./Stopwatch";

/** Quests move on with `nextProblemId` and `onNextProblem`; the library links to `nextProblem`. */
export default function ProblemEditor({ problem, answer, setAnswer, submit, submitting, msg, startedAt, nextProblemId, onNextProblem, nextProblem, onOpenSolutions }) {
  if (!problem) return null;
  if (problem.locked) {
    return <div className="h-full flex items-center justify-center p-6 text-sm text-[var(--text-secondary)] bg-[var(--bg-secondary)]">You can answer this problem with Orbit Premium.</div>;
  }

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)] border-l border-[var(--border-primary)]">
      {/* Editor Header */}
      <div className="h-10 flex items-center px-4 border-b border-[var(--border-primary)] bg-[var(--bg-tertiary)]">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
           Answer
        </span>
        {startedAt && <span className="ml-auto"><Stopwatch since={startedAt} /></span>}
      </div>

      {/* Editor Content */}
      <div className="flex-1 p-4 overflow-y-auto">
         
         {/* MCQ Input */}
         {problem.inputType === "mcq_single" && (
            <div className="space-y-3">
               <p className="text-sm text-[var(--text-primary)] font-medium mb-2">Select the correct option:</p>
               {problem.options?.map((o) => (
               <label
                  key={o.id}
                  className={`
                     flex items-center p-3 rounded-lg border cursor-pointer transition-all
                     ${answer === o.id 
                        ? "bg-[var(--brand-orange)]/10 border-[var(--brand-orange)]" 
                        : "bg-[var(--bg-tertiary)] border-[var(--border-secondary)] hover:border-[var(--text-secondary)]"}
                  `}
               >
                  <input
                     type="radio"
                     name="opt"
                     value={o.id}
                     checked={answer === o.id}
                     onChange={(e) => setAnswer(e.target.value)}
                     className="hidden"
                  />
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center mr-3 ${
                     answer === o.id ? "border-[var(--brand-orange)]" : "border-[var(--text-secondary)]"
                  }`}>
                     {answer === o.id && <div className="w-2 h-2 rounded-full bg-[var(--brand-orange)]" />}
                  </div>
                  <span className="text-sm text-[var(--text-primary)]">
                     <span className="font-bold mr-2">{o.id}.</span> <Markdown inline>{o.text}</Markdown>
                  </span>
               </label>
               ))}
            </div>
         )}

         {/* Numeric Input */}
         {problem.inputType === "numeric" && (
            <div className="space-y-2">
               <p className="text-sm text-[var(--text-primary)] font-medium">Enter your answer:</p>
               <input
               type="number"
               step="any"
               aria-label="Your answer"
               value={answer}
               onChange={(e) => setAnswer(e.target.value)}
               onKeyDown={(e) => e.key === "Enter" && submit()}
               placeholder="Type your numerical answer here..."
               className="
                  w-full bg-[var(--bg-tertiary)] text-[var(--text-primary)] 
                  border border-[var(--border-secondary)] rounded-lg px-4 py-3
                  focus:outline-none focus:border-[var(--brand-orange)]
                  font-mono text-sm
               "
               />
            </div>
         )}

         {/* Expression Input */}
         {problem.inputType === "expression" && (
            <div className="space-y-2">
               <p className="text-sm text-[var(--text-primary)] font-medium">Enter your answer:</p>
               <input
               aria-label="Your answer"
               value={answer}
               onChange={(e) => setAnswer(e.target.value)}
               onKeyDown={(e) => e.key === "Enter" && submit()}
               placeholder="For example: 2x + 3"
               spellCheck="false"
               className="
                  w-full bg-[var(--bg-tertiary)] text-[var(--text-primary)] 
                  border border-[var(--border-secondary)] rounded-lg px-4 py-3
                  focus:outline-none focus:border-[var(--brand-orange)]
                  font-mono text-sm
               "
               />
            </div>
         )}

         {/* Manual / Text Input */}
         {problem.inputType === "manual" && (
            <div className="h-full flex flex-col">
               <textarea
               value={answer}
               onChange={(e) => setAnswer(e.target.value)}
               placeholder="Write your solution here..."
               className="
                  flex-1 w-full bg-[var(--bg-tertiary)] text-[var(--text-primary)] 
                  border border-[var(--border-secondary)] rounded-lg p-4
                  focus:outline-none focus:border-[var(--brand-orange)]
                  font-mono text-sm resize-none leading-relaxed
               "
               spellCheck="false"
               />
            </div>
         )}
      </div>

      {/* Editor Footer (Actions) */}
      <div className="p-4 border-t border-[var(--border-primary)] bg-[var(--bg-tertiary)] flex flex-wrap items-center justify-between gap-3">
         <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {msg && (
               <span className={`text-sm font-medium px-3 py-1.5 rounded-md ${
                  msg.type === "error" 
                  ? "bg-[var(--color-error)]/10 text-[var(--color-error)]" 
                  : msg.type === "info"
                  ? "bg-[var(--color-medium)]/10 text-[var(--color-medium)]"
                  : "bg-[var(--color-success)]/10 text-[var(--color-success)]"
               }`} role="status">
                  {msg.text}
               </span>
            )}
            {msg?.type === "success" && onOpenSolutions && <button onClick={onOpenSolutions} className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">See solutions</button>}
            {msg?.type === "success" && nextProblem && <Link to={`/problems/${nextProblem._id}`} className="flex items-center gap-1 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Next problem <ArrowRight size={14} /></Link>}
         </div>
         
         <div className="flex items-center gap-2 ml-auto">
            <button 
               className="px-4 py-1.5 rounded-lg text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] transition-colors flex items-center gap-2"
               onClick={() => setAnswer("")}
            >
               <RotateCcw size={14} />
               Reset
            </button>
            
            {msg?.type === "success" && nextProblemId ? (
               <button 
                  onClick={onNextProblem}
                  className="px-5 py-1.5 rounded-lg text-sm font-medium bg-[var(--color-success)] text-white hover:brightness-110 transition-all flex items-center gap-2 shadow-lg shadow-[var(--color-success)]/20"
               >
                  <Play size={14} fill="currentColor" />
                  Next Problem
               </button>
            ) : (
               <button 
                  onClick={() => submit()}
                  disabled={submitting || problem.locked}
                  className="disabled:opacity-50 px-5 py-1.5 rounded-lg text-sm font-medium bg-[var(--color-success)] text-white hover:brightness-110 transition-all flex items-center gap-2 shadow-lg shadow-[var(--color-success)]/20"
               >
                  <Send size={14} />
                  {submitting ? "Checking..." : "Submit"}
               </button>
            )}
         </div>
      </div>
    </div>
  );
}
