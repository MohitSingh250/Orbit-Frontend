import { Link, useLocation } from "react-router-dom";
import useGate from "../hooks/useGate";
import useTitle from "../hooks/useTitle";
import Spinner from "./Spinner";
import "./gate.css";

/** Stands behind the door instead of a closed question, because the server keeps that one back. It is blurred, so any words do. */
function SampleQuestion() {
  useTitle("Question");
  return (
    <main className="workspace">
      <div className="workspace-card workspace-question">
        <div className="question-body">
          <p className="text-sm text-muted">JEE Main, Laws of motion</p>
          <h2 className="mt-4 text-[26px] leading-tight">A block on a moving slope</h2>
          <p className="mt-6 text-[17px] leading-relaxed">A block rests on a slope that is pushed to the side. The slope is smooth and makes an angle of 30 degrees with the floor. How fast must the slope speed up so that the block stays where it is and does not slide?</p>
        </div>
      </div>
      <div className="workspace-card workspace-answer">
        <p className="mb-4 font-semibold">Choose one answer</p>
        <div className="grid gap-2.5">
          {["5.8 metres", "8.5 metres", "10 metres", "17 metres"].map((text, i) => (
            <div key={text} className="option !min-h-[62px]"><span className="bubble">{"ABCD"[i]}</span><span>{text} per second squared</span></div>
          ))}
        </div>
      </div>
    </main>
  );
}

/** Pages that need an account. Without one, the top of the page is there to look at, and in front of it stands how to open it. */
export default function GuestGate({ children }) {
  const gate = useGate();
  const { pathname, search } = useLocation();
  if (!gate) return children;
  if (gate.unsure) return <Spinner />;

  const from = { from: pathname + search };
  return (
    <div className="gate" data-question={gate.question ? true : undefined}>
      <div inert aria-hidden="true" className="gate-view">{gate.question ? <SampleQuestion /> : children}</div>
      <section className="gate-door animate-page">
        <h1>Create a free account to {gate.goal}</h1>
        <p>{gate.text}</p>
        <div>
          <Link to="/signup" state={from} className="btn btn-lg btn-primary">Create free account</Link>
          <Link to="/login" state={from} className="btn btn-lg btn-secondary">Sign in</Link>
        </div>
        {gate.question && <Link to="/daily" className="gate-try">Try today&apos;s problem without an account</Link>}
      </section>
    </div>
  );
}
