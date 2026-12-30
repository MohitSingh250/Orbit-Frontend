import { useLayoutEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { look } from "./look";
import { Paper } from "./Sheet";
import useSingle from "./useSingle";

const SUBJECTS = [["Physics", 3], ["Chemistry", 2], ["Maths", 3]]; // with the number of empty lines

/** The open book without notes: empty contents on the left, and on the right one thing to say, written on the paper. */
export default function Blank({ title, status, children }) {
  const frame = useRef(null);
  const sheet = useRef(null);
  const single = useSingle(frame);
  const [paper, setPaper] = useState(null);

  useLayoutEffect(() => {
    const read = () => setPaper({ width: sheet.current.clientWidth, height: sheet.current.clientHeight, start: sheet.current.querySelector(".nb-notes").offsetTop });
    read();
    const observer = new ResizeObserver(read);
    observer.observe(sheet.current);
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={frame} className="nb">
      <div className="nb-book">
        {!single && (
          <div className="nb-page nb-left">
            <div className="nb-paper nb-contents" style={{ "--row": "30px" }}>
              <header><div><h1>Notebook</h1>{status && <p>{status}</p>}</div></header>
              <div className="nb-list" aria-hidden="true">
                {SUBJECTS.map(([name, lines]) => {
                  const { color, Icon } = look(name);
                  return (
                    <section key={name}>
                      <p className="nb-subject"><Icon size={16} style={{ color }} />{name}</p>
                      {Array.from({ length: lines }, (_, i) => <p key={i} className="nb-free" />)}
                    </section>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        <div className="nb-page nb-right">
          <div ref={sheet} className="nb-paper">
            <Paper paper={paper} />
            <div className="nb-notes nb-blank">
              {single && <h1>Notebook</h1>}
              <div className="nb-note" data-chosen="">
                <div className="nb-title"><h2><span>{title}</span></h2></div>
                {children}
              </div>
            </div>
          </div>
        </div>
        <div className="nb-below">
          <p className="nb-private"><Lock size={14} aria-hidden="true" />Only you can see your notes.</p>
          <div className="nb-ribbons" aria-hidden="true">
            {SUBJECTS.map(([name], i) => (
              <span key={name} style={{ "--subject": look(name).color, "--i": i }}><span className="nb-ribbon"><i /></span>{name}</span>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
