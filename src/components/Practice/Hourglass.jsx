import { useMemo } from "react";
import World from "../Quest/World";
import { MOST } from "../../utils/practice";

/**
 * The time of a practice set as an hourglass of dots, with one dot for each question on the ring around it. Questions after
 * `free` are golden, because they need Premium. With `running` all the sand falls down.
 */
export default function Hourglass({ size, free = MOST, color, running, className }) {
  const questions = useMemo(() => Array.from({ length: size }, (_, i) => ({ done: true, gift: i >= free })), [size, free]);
  return <World kind="hourglass" color={color} count={1500} share={running ? 0 : size / MOST} levels={questions} className={className} />;
}
