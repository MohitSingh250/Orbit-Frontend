import { remark } from "../../utils/report";
import Bar from "../ui/Bar";

/** A table of a school report: what was practised, how many questions, how many right, and a word about it. `total` is the line at the end. */
export default function MarkTable({ label, rows, total }) {
  const share = (accuracy) => (accuracy === null ? "–" : `${accuracy}%`);
  return (
    <table className="rp-table">
      <thead><tr><th scope="col">{label}</th><th scope="col">Questions</th><th scope="col">Right</th><th scope="col">Score</th><th scope="col">Remark</th></tr></thead>
      <tbody>
        {rows.map(({ key, name, color, answered, correct, accuracy }) => {
          const word = remark({ answered, accuracy });
          return (
            <tr key={key}>
              <th scope="row">{name}</th><td>{answered}</td><td>{correct}</td>
              <td><span><Bar value={accuracy / 100} color={color} label={share(accuracy)} /><span>{share(accuracy)}</span></span></td>
              <td data-remark={word}>{word || <span title="Too few answers for a remark">–</span>}</td>
            </tr>
          );
        })}
      </tbody>
      {total && <tfoot><tr><th scope="row">All together</th><td>{total.answered}</td><td>{total.correct}</td><td>{share(total.accuracy)}</td><td /></tr></tfoot>}
    </table>
  );
}
