import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <EmptyState title="Page not found" text="The link may be old, or the page may have moved.">
      <Link to="/problems" className="btn btn-primary">Go to problems</Link>
      <Link to="/" className="btn btn-ghost">Home</Link>
    </EmptyState>
  );
}
