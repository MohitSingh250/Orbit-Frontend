import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Download, FileUp } from "lucide-react";
import api from "../../api";
import Page from "../../components/ui/Page";
import { TYPE_LABEL } from "../../utils/contest";
import { TEMPLATE, readQuestions } from "../../utils/csv";
import { errorMessage } from "../../utils/errors";
import { plural } from "../../utils/format";

const BATCH = 200; // The server takes this many at a time
const STATUS = { ready: ["Ready", "text-success"], duplicate: ["Already on Orbit", "text-medium"], error: ["Not added", "text-danger"] };
const USAGE = [["practice", "Practice", "Students can find and solve them at once."], ["contest", "Contests only", "Nobody sees them until a contest has used them."]];

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([TEMPLATE], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: "orbit-questions.csv" });
  link.click();
  URL.revokeObjectURL(url);
}

function Results({ results, filter, onFilter }) {
  const count = (status) => results.filter((r) => r.status === status).length;
  const shown = results.filter((r) => !filter || r.status === filter);
  return (
    <>
      <div className="mt-8 mb-3 flex flex-wrap gap-2">
        <button type="button" aria-pressed={!filter} onClick={() => onFilter("")} className="chip">All <span className="opacity-60">{results.length}</span></button>
        {Object.entries(STATUS).filter(([id]) => count(id)).map(([id, [label]]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => onFilter(id)} className="chip">{label} <span className="opacity-60">{count(id)}</span></button>)}
      </div>
      <div className="card overflow-auto max-h-[560px]">
        <table className="table min-w-[720px]">
          <thead><tr><th>No.</th><th>Question</th><th>Chapter</th><th>Type</th><th>Result</th></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.row}>
                <td className="text-faint tabular-nums">{r.row}</td>
                <td><span className="font-medium">{r.title}</span>{r.errors.map((e) => <span key={e} className="block text-[13px] text-danger">{e}</span>)}</td>
                <td className="text-muted">{r.chapter || (r.status === "error" ? "–" : "Not sorted")}</td>
                <td className="text-muted whitespace-nowrap">{TYPE_LABEL[r.type] || "–"}</td>
                <td className={`font-medium whitespace-nowrap ${STATUS[r.status][1]}`}>{STATUS[r.status][0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Adds many questions from a spreadsheet. The server checks them first, and nothing is saved until the second button. */
export default function ImportQuestions() {
  const file = useRef(null);
  const [text, setText] = useState("");
  const [params] = useSearchParams();
  const [usage, setUsage] = useState(params.get("for") === "contest" ? "contest" : "practice");
  const [checked, setChecked] = useState(null); // { rows, results }
  const [filter, setFilter] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);

  const change = (value) => {
    setText(value);
    setChecked(null);
    setError(null);
  };
  const choose = async (e) => {
    const [chosen] = e.target.files;
    e.target.value = ""; // so the same file can be chosen again after a change
    if (chosen) change(await chosen.text());
  };

  /** Sends the rows in parts and puts the answers together. */
  const send = async (rows, dryRun) => {
    const all = { results: [], added: 0 };
    for (let start = 0; start < rows.length; start += BATCH) {
      const { data } = await api.post("/admin/problems/import", { rows: rows.slice(start, start + BATCH), dryRun, usage }, { timeout: 60000 });
      all.results.push(...data.results.map((r) => ({ ...r, row: r.row + start })));
      all.added += data.added;
    }
    return all;
  };

  const check = async () => {
    setError(null);
    setBusy("check");
    try {
      const rows = readQuestions(text);
      const { results } = await send(rows, true);
      setChecked({ rows, results });
      setFilter(results.some((r) => r.status === "error") ? "error" : "");
    } catch (err) {
      setError(err.response || err.isAxiosError ? errorMessage(err, "Could not check the questions") : err.message);
    } finally {
      setBusy(null);
    }
  };
  const add = async () => {
    setBusy("add");
    try {
      const { added } = await send(checked.rows.filter((_, i) => checked.results[i].status === "ready"), false);
      toast.success(`${plural(added, "question")} added`);
      change("");
    } catch (err) {
      setError(`${errorMessage(err, "The import stopped")}. Check again to see which questions are already there.`);
      setChecked(null);
    } finally {
      setBusy(null);
    }
  };

  const ready = checked?.results.filter((r) => r.status === "ready").length || 0;
  return (
    <Page
      title="Import questions" description="Add many questions at once from a spreadsheet. Fill in the template, save it as CSV, and check it here before anything is added."
      actions={<button type="button" onClick={downloadTemplate} className="btn btn-secondary"><Download size={16} /> Template</button>}
    >
      <div className="card p-5 sm:p-7 space-y-6">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="rows" className="label !mb-0">Questions as CSV or JSON</label>
            <button type="button" onClick={() => file.current.click()} className="btn btn-sm btn-secondary"><FileUp size={14} /> Choose a file</button>
            <input ref={file} type="file" accept=".csv,.tsv,.txt,.json" aria-label="Choose a file" onChange={choose} className="hidden" />
          </div>
          <textarea id="rows" rows={9} value={text} onChange={(e) => change(e.target.value)} spellCheck="false" placeholder={TEMPLATE} className="input font-mono !text-[13px] whitespace-pre overflow-x-auto" />
          <p className="mt-1.5 text-[13px] text-faint max-w-[84ch]">Only question, subject and answer are needed. Give the letter of the right option as the answer, or several letters with commas between them. A question without options takes a number. Write maths between dollar signs. The columns level (1 to 6), concept, formulas and mistake are welcome too.</p>
        </div>
        <fieldset>
          <legend className="label">Where do they go?</legend>
          <div className="grid sm:grid-cols-2 gap-2.5 max-w-[640px]">
            {USAGE.map(([id, label, hint]) => (
              <label key={id} className="option" data-state={usage === id ? "chosen" : undefined}>
                <input type="radio" name="usage" checked={usage === id} onChange={() => setUsage(id)} className="sr-only" />
                <span><span className="block text-sm font-semibold">{label}</span><span className="block text-[13px] text-muted">{hint}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="notice notice-error">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={check} disabled={Boolean(busy) || !text.trim()} className={`btn ${ready ? "btn-secondary" : "btn-primary"}`}>{busy === "check" ? "Checking…" : "Check the questions"}</button>
          {ready > 0 && <button type="button" onClick={add} disabled={Boolean(busy)} className="btn btn-primary">{busy === "add" ? "Adding…" : `Add ${plural(ready, "question")}`}</button>}
        </div>
      </div>
      {checked && <Results results={checked.results} filter={filter} onFilter={setFilter} />}
    </Page>
  );
}
