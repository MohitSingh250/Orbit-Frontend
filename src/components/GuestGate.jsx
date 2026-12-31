import { Link, useLocation } from "react-router-dom";
import useGate from "../hooks/useGate";
import Spinner from "./Spinner";
import "./gate.css";

/** Pages that need an account. Without one, the top of the page is there to look at, and in front of it stands how to open it. */
export default function GuestGate({ children }) {
  const gate = useGate();
  const { pathname, search } = useLocation();
  if (!gate) return children;
  if (gate.unsure) return <Spinner />;

  const from = { from: pathname + search };
  return (
    <div className="gate" data-question={gate.question ? true : undefined}>
      <div inert aria-hidden="true" className="gate-view">{children}</div>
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
