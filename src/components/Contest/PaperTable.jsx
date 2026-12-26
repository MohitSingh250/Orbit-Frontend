import { TYPE_LABEL } from "../../utils/contest";

/** Sections, question types and marks of a contest paper. */
export default function PaperTable({ paper }) {
  const { sections, subjects } = paper;
  return (
    <div className="overflow-x-auto -mx-3.5">
      <table className="table min-w-[460px]">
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
              <td className="text-right font-medium text-danger">{row.negativePoints ? `−${row.negativePoints}` : 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
