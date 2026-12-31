import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Download, Search } from "lucide-react";
import { amount, downloadCsv } from "../../utils/admin";

/** Searches after a pause in typing. The way back in the browser brings the old words back. */
function ListSearch({ q, set, label }) {
  const [text, setText] = useState(q);
  const sent = useRef(q);
  useEffect(() => {
    if (q === sent.current) return;
    sent.current = q;
    setText(q);
  }, [q]);
  useEffect(() => {
    const next = text.trim();
    if (next === sent.current) return undefined;
    const timer = setTimeout(() => {
      sent.current = next;
      set({ q: next }, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [text, set]);
  return (
    <label className="adm-search">
      <Search size={16} aria-hidden="true" />
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={label} aria-label={label} />
    </label>
  );
}

/** One filter as a menu. `options` holds [value, name], and the first one is the normal state. */
export const Pick = ({ label, value, options, onChange }) => (
  <select aria-label={label} title={label} value={value} data-set={value !== options[0][0] || undefined} onChange={(e) => onChange(e.target.value)} className="adm-pick">
    {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
  </select>
);

/** The parts of a list as pills, each with its number when the server counts them. An empty value stands for all. */
export function Parts({ list, name, options, counts, label }) {
  const value = list.filters[name] ?? "";
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => list.set({ [name]: id })} className="chip">
          {text} {counts?.[id] !== undefined && <span className="opacity-70 tabular-nums">{amount(counts[id])}</span>}
        </button>
      ))}
    </div>
  );
}

/** The list as a file for a spreadsheet, with the filters of the page. */
export function CsvButton({ list, name }) {
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await downloadCsv(list.url, list.query, name);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  return <button type="button" onClick={save} disabled={busy || !list.total} title="Save this list for a spreadsheet" className="btn btn-secondary"><Download size={16} /> {busy ? "Preparing…" : "CSV"}</button>;
}

/** The row above a list: `search` is the text in the search field, `picks` holds [name of the filter, label, options]. */
export default function ListTools({ list, search, picks = [], children }) {
  return (
    <div className="adm-tools">
      {search && <ListSearch q={list.filters.q ?? ""} set={list.set} label={search} />}
      {picks.map(([name, label, options]) => <Pick key={name} label={label} value={list.filters[name] ?? ""} options={options} onChange={(value) => list.set({ [name]: value })} />)}
      {children}
    </div>
  );
}
