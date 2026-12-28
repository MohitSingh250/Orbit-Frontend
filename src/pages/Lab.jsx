import { Link } from "react-router-dom";
import { EXPERIMENTS, GOALS } from "../components/Lab/experiments";
import Sketch from "../components/Lab/Sketch";
import Page from "../components/ui/Page";
import { labDone } from "../utils/lab";
import { subjectStyle } from "../utils/subjects";

const SUBJECTS = ["Physics", "Chemistry", "Maths"];

function Card({ id, name, about, reached }) {
  return (
    <li>
      <Link to={`/lab/${id}`} className="card card-link h-full flex flex-col overflow-hidden">
        <Sketch id={id} />
        <span className="flex-1 flex flex-col p-4 sm:p-5">
          <span className="flex items-center justify-between gap-3">
            <span className="font-semibold leading-snug">{name}</span>
            {reached > 0 && <span className={`shrink-0 text-[13px] font-medium ${reached === GOALS ? "text-success" : "text-faint"}`}>{reached} of {GOALS} goals</span>}
          </span>
          <span className="mt-1 text-[15px] text-muted text-pretty">{about}</span>
        </span>
      </Link>
    </li>
  );
}

/** All experiments by subject, each with a small picture and the goals reached so far. */
export default function Lab() {
  const done = labDone();
  return (
    <Page title="Experiments" description="Take hold of the orange points and change one thing at a time. Every experiment has three goals, and each goal tells you what it means for JEE questions.">
      <div className="space-y-9">
        {SUBJECTS.map((subject) => {
          const { Icon, color } = subjectStyle(subject);
          return (
            <section key={subject} aria-label={subject}>
              <h2 className="flex items-center gap-2 text-lg"><Icon size={18} style={{ color }} aria-hidden="true" /> {subject}</h2>
              <ul className="stagger mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {EXPERIMENTS.filter((e) => e.subject === subject).map((e) => <Card key={e.id} {...e} reached={done[e.id]?.length || 0} />)}
              </ul>
            </section>
          );
        })}
      </div>
    </Page>
  );
}
