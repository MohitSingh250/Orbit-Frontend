import { TYPE_LABEL } from "../../utils/contest";

/** Sections, question types and marks of a contest paper. A list on phones, where the columns do not fit. */
export default function PaperTable({ paper }) {
  const { sections, subjects } = paper;
  const wrong = (row) => (row.negativePoints ? `−${row.negativePoints}` : 0);
  return (
    <>
      <ul className="sm:hidden divide-y divide-line-soft">
        {sections.map((row, i) => (
          <li key={i} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="font-medium">{TYPE_LABEL[row.inputType]}</p>
              <p className="mt-0.5 text-[13px] text-faint">{[row.section, ...subjects.filter((s) => row.subjects[s]).map((s) => `${s} ${row.subjects[s]}`)].filter(Boolean).join(" · ")}</p>
            </div>
            <p className="shrink-0 text-sm font-medium tabular-nums">
              <span className="sr-only">Marks: </span><span className="text-success">+{row.points}</span> / <span className={row.negativePoints ? "text-danger" : "text-faint"}>{wrong(row)}</span>
            </p>
          </li>
        ))}
      </ul>
      <div className="max-sm:hidden overflow-x-auto -mx-3.5">
        <table className="table">
          <thead>
            <tr>
              <th>Question type</th>
              {subjects.map((s) => <th key={s} className="text-right">{s}</th>)}
              <th className="text-right">Correct</th>
              <th className="text-right">Wrong</th>
            </tr>
          </thead>
          <tbody>
            {sections.map((row, i) => (
              <tr key={i}>
                <td>
                  <span className="font-medium">{TYPE_LABEL[row.inputType]}</span>
                  {row.section && <span className="block text-[13px] text-faint">{row.section}</span>}
                </td>
                {subjects.map((s) => <td key={s} className="text-right">{row.subjects[s] || 0}</td>)}
                <td className="text-right font-medium text-success">+{row.points}</td>
                <td className="text-right font-medium text-danger">{wrong(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
