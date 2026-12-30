import { useEffect } from "react";
import Beyond from "./Beyond";
import Chemistry from "./Chemistry";
import Comeback from "./Comeback";
import Finder from "./Finder";
import Liftoff from "./Liftoff";
import Maths from "./Maths";
import PaperScene from "./PaperScene";
import Physics from "./Physics";
import usePublic from "./usePublic";

const NOTHING = {};
const byId = ({ chapters }) => Object.fromEntries(chapters.map((c) => [c.id, c]));

/** Everything under the first screen: the planets of the three subjects, and between them the contest lamp and the way of a mistake. */
export default function Below({ stats }) {
  const info = usePublic("/syllabus", byId).data || NOTHING;
  const counts = stats?.subjectCounts || NOTHING;

  // A link to one of the planets can be older than this part of the page.
  useEffect(() => {
    const { hash } = window.location;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <>
      <Physics info={info} count={counts.Physics} />
      <PaperScene />
      <Chemistry info={info} count={counts.Chemistry} />
      <Comeback />
      <Maths info={info} count={counts.Maths} />
      <Finder />
      <Beyond />
      <Liftoff stats={stats} />
    </>
  );
}
