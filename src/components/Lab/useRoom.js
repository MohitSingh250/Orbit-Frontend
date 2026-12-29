import { createContext, useContext, useEffect } from "react";
import useSteps from "../../hooks/useSteps";

// What an experiment shares with the page around it: the speed of the time, everything that can be changed, and the large view.
export const RoomContext = createContext(null);
export const useRoom = () => useContext(RoomContext);

/** Like `useSteps`, but with the time of the experiment, which can be slowed down or stopped. */
export default function useTime(running, step) {
  const { speed, needsTime } = useRoom();
  useEffect(() => needsTime(), [needsTime]);
  useSteps(running && speed > 0, (passed) => step(passed * speed));
}

/** Makes a slider or a choice known by its name, so a reading, a link or a question can set it. */
export function useControl(name, control) {
  const { controls } = useRoom();
  useEffect(() => {
    if (name) controls.set(name, control);
  });
  useEffect(() => () => controls.delete(name), [controls, name]);
}
