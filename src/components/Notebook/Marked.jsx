/** A short text in which the words of the search are marked. */
export default function Marked({ text, words }) {
  const at = words ? text.toLowerCase().indexOf(words) : -1;
  if (at < 0) return text;
  const end = at + words.length;
  return <>{text.slice(0, at)}<mark>{text.slice(at, end)}</mark><Marked text={text.slice(end)} words={words} /></>;
}
