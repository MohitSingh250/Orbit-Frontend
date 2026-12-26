export default function QueueHeader({ title, status, onStatus, statuses }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
      <h1 className="text-3xl font-bold text-white">{title}</h1>
      <div className="flex flex-wrap gap-2">
        {[...statuses, ""].map((value) => (
          <button
            key={value || "all"}
            onClick={() => onStatus(value)}
            aria-pressed={status === value}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize ${
              status === value ? "bg-[#FFA217] text-black" : "bg-[#282828] border border-[#3E3E3E] text-[#8A8A8A] hover:text-white"
            }`}
          >
            {value || "All"}
          </button>
        ))}
      </div>
    </div>
  );
}
