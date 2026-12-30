import Count from "../ui/Count";

const day = (date, options = { day: "numeric", month: "long", year: "numeric" }) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", options);
const examDates = ({ from, to }) => {
  if (!from) return "The dates are not out yet";
  if (from === to) return day(from);
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return `${day(from, sameMonth ? { day: "numeric" } : { day: "numeric", month: "long" })} to ${day(to)}`;
};

/** A small card with the days to the next exam. The exam can be changed on it. */
export default function ExamStand({ exam, exams, onExam, className = "" }) {
  const running = exam.daysLeft !== null && exam.daysLeft <= 0;
  return (
    <section aria-label="Next exam" className={`sy-stand ${className}`}>
      {exam.daysLeft !== null && <b>{running ? "Now" : <Count value={exam.daysLeft} from={0} />}</b>}
      <label>
        <span>{running || exam.daysLeft === null ? "My next exam" : `${exam.daysLeft === 1 ? "day" : "days"} to`}</span>
        <select aria-label="My next exam" value={exam.id} onChange={(e) => onExam(e.target.value)}>
          {exams.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
        <span>{examDates(exam)}</span>
      </label>
    </section>
  );
}
