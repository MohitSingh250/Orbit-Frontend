import { useEffect, useState } from "react";

const files = import.meta.glob("./bank/*.jsx"); // One file for each chapter, loaded when a question of it is opened
const loaded = {}; // Chapter -> its drawings, by the second half of the code of their question

/**
 * The moving drawing of a question, a component that gets `done`. It is undefined while its file is loading, and null if the
 * question has none or the file cannot be loaded.
 */
export default function useDrawing(code) {
  const [chapter, slug] = (code || "").split("/");
  const open = files[`./bank/${chapter}.jsx`];
  const [missed, setMissed] = useState(null); // The chapter whose file could not be loaded
  const [, setReady] = useState(null);

  useEffect(() => {
    if (!open || loaded[chapter]) return;
    let here = true;
    open().then((file) => {
      loaded[chapter] = file.default;
      if (here) setReady(chapter);
    }, () => here && setMissed(chapter));
    return () => { here = false; };
  }, [chapter, open]);

  if (loaded[chapter]) return loaded[chapter][slug] ?? null;
  return open && missed !== chapter ? undefined : null;
}
