import Mark from "./Mark";

/** The logo with its planet in flight. */
export default function Spinner({ className = "min-h-[60vh]", size = 34 }) {
  return (
    <div className={`w-full flex items-center justify-center ${className}`} role="status" aria-label="Loading">
      <Mark height={size} loop />
    </div>
  );
}
