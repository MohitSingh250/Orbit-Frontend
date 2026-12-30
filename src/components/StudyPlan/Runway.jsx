/** "JEE Main 2027, Session 1" as ["JEE Main", "Session 1"], and "JEE Advanced 2027" as ["JEE", "Advanced"]. Small screens show only the second part. */
const partsOf = (name) => {
  const [exam, part] = name.replace(/ 20\d\d/, "").split(", ");
  return part ? [exam, part] : ["JEE", exam.replace(/^JEE /, "")];
};

/** The way from today to the exams. The line in the colour of the plan ends on its last day. */
export default function Runway({ exams, days, until }) {
  const span = Math.max(days, ...exams.map((e) => e.daysLeft));
  const at = (day) => `${(day / span) * 100}%`;
  return (
    <section aria-label="Your last day and the exams" className="finish-runway">
      <div className="finish-line">
        <span className="finish-way" style={{ width: at(days) }} />
        {exams.map(({ id, name, daysLeft }) => {
          const [exam, part] = partsOf(name);
          return (
            <span key={id} className="finish-exam" data-done={days <= daysLeft || undefined} style={{ left: at(daysLeft), "--back": at(daysLeft) }}>
              <span><b><i>{exam} </i>{part}</b> <span>in {daysLeft} {daysLeft === 1 ? "day" : "days"}</span></span>
            </span>
          );
        })}
        <span className="finish-end" style={{ left: at(days), "--back": at(days) }}><span>{until}, last day</span></span>
      </div>
    </section>
  );
}
