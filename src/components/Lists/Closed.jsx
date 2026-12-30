import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { errorMessage } from "../../utils/errors";
import Blank from "./Blank";
import Frame, { LoneBook } from "./Frame";

const Words = ({ title, text, children }) => (
  <header className="ls-words">
    <div className="ls-name"><h1 data-long="yes">{title}</h1><p>{text}</p></div>
    <div className="flex flex-wrap items-center gap-2">{children}</div>
  </header>
);

/** Why a list cannot be shown, in the words of a student. */
export function Trouble({ error, onRetry }) {
  const status = error.response?.status;
  if (status === 403) {
    return <Words title="This list is private" text="Only its owner can see it. Ask them to make it public, then the same link works."><Link to="/list/favorites" className="btn btn-secondary">My lists</Link></Words>;
  }
  if (status === 404 || status === 400) {
    return <Words title="This list was not found" text="It was deleted, or a part of the link is missing."><Link to="/list/favorites" className="btn btn-secondary">My lists</Link></Words>;
  }
  return (
    <Words title="This list did not load" text={errorMessage(error, "Something went wrong. Try again in a moment.")}>
      <button type="button" onClick={onRetry} className="btn btn-primary"><RotateCcw size={16} aria-hidden="true" /> Try again</button>
    </Words>
  );
}

/** The link of a list, opened without an account. */
export function VisitorList({ listId }) {
  const from = { from: `/list/${listId}` };
  return (
    <Frame
      words={(
        <Words title="Sign in to see this list" text="A student shared this list of questions with you. With a free account you can open it, practise it and keep a copy.">
          <Link to="/signup" state={from} className="btn btn-primary !min-h-[42px]">Create free account</Link>
          <Link to="/login" state={from} className="btn btn-secondary !min-h-[42px]">Sign in</Link>
        </Words>
      )}
      shelf={<LoneBook id={listId} />}
    >
      <section aria-labelledby="ls-about">
        <div className="ls-tools"><h2 id="ls-about" className="text-lg">What you can do with it</h2></div>
        <Blank steps={[["open", "Sign in, and the list opens on this page."], ["go", "Practise goes through it, one question after the other."], ["copy", "Make a copy, and it stands on your own shelf."]]} />
      </section>
    </Frame>
  );
}
