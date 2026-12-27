import { Link } from "react-router-dom";
import { VISITOR_PAGES } from "../utils/visitorPages";
import OrbitArt from "./ui/OrbitArt";
import Page from "./ui/Page";

/** What a page of the side menu does, for someone without an account. */
export default function VisitorPage({ path }) {
  const { title, description, width, steps } = VISITOR_PAGES[path];
  const from = { from: path };
  return (
    <Page title={title} description={description} width={width}>
      <section className="card relative overflow-hidden p-5 sm:p-7">
        <OrbitArt seed={1} />
        <h2 className="text-lg">How it works</h2>
        <ol className="stagger mt-5 grid grid-cols-1 gap-x-7 gap-y-5 md:grid-cols-3">
          {steps.map(([name, text], i) => (
            <li key={name} className="flex gap-3.5 md:block">
              <span aria-hidden="true" className="bubble md:mb-3">{i + 1}</span>
              <span><span className="block font-semibold">{name}</span><span className="block mt-0.5 text-sm text-muted">{text}</span></span>
            </li>
          ))}
        </ol>
        <div className="mt-7 flex flex-wrap gap-2">
          <Link to="/signup" state={from} className="btn btn-primary min-h-[44px]">Create free account</Link>
          <Link to="/login" state={from} className="btn btn-secondary min-h-[44px]">Sign in</Link>
        </div>
      </section>
    </Page>
  );
}
