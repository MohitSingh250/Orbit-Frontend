import Skeleton from "../ui/Skeleton";

/** The shape of a question while it loads. With `sides` the options stand on the right, as in the workspace. */
export default function QuestionSkeleton({ sides }) {
  const words = (
    <div role="status">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-3.5 w-48" />
      <Skeleton className="mt-4 h-7 w-3/5" />
      <Skeleton className="mt-8 h-4 w-full" />
      <Skeleton className="mt-3 h-4 w-4/5" />
    </div>
  );
  const options = <div className={`grid gap-2.5 ${sides ? "max-lg:mt-10" : "mt-12 sm:grid-cols-2"}`}>{[1, 2, 3, 4].map((n) => <Skeleton key={n} className="h-[58px] !rounded-xl" />)}</div>;
  if (!sides) return <>{words}{options}</>;
  return <><div className="workspace-card workspace-question"><div className="question-body">{words}</div></div><div className="workspace-card workspace-answer">{options}</div></>;
}
