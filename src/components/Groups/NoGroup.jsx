import { Plus } from "lucide-react";
import JoinForm from "./JoinForm";
import Track from "./Track";

const FRIENDS = [["You", 24, true], ["A friend", 29], ["", 19], ["", 13], ["", 7]].map(([username, solved, me], i) => ({ _id: `example-${i}`, username, solved, me })).sort((a, b) => b.solved - a.solved);

/** For a student without a group: what one looks like, and the two ways into one. */
export default function NoGroup({ onNew }) {
  return (
    <div className="gr-main">
      <section aria-label="An example" className="gr-scene">
        <Track home="moon" members={FRIENDS} goal={30} texts="example" />
        <p className="gr-corner gr-last gr-example"><span><b>An example</b>Five friends, 30 problems each</span></p>
      </section>
      <section className="gr-start">
        <h2>You are not in a group yet</h2>
        <p>Practise with friends from school, coaching or the hostel. Everyone gets a lane round the planet and moves on with every new problem. Once round is the goal of the week, and on Monday it starts again.</p>
        <button type="button" onClick={onNew} className="btn btn-primary btn-lg"><Plus size={18} /> New group</button>
        <div className="gr-or">
          <p>A friend has a group already?</p>
          <JoinForm />
        </div>
      </section>
    </div>
  );
}
