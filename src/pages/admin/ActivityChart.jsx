import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const shortDay = (date) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const TICK = { fill: "var(--text-tertiary)", fontSize: 12 };

function DayTip({ active, payload, label, title }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="menu px-3 py-2 text-[13px] text-muted">
      <b className="text-ink">{payload[0].value.toLocaleString("en-IN")}</b> {title.toLowerCase()}
      <div>{shortDay(label)}</div>
    </div>
  );
}

/** One measure per day. Each measure gets its own chart, because their scales differ. */
export default function ActivityChart({ title, data, dataKey }) {
  const total = data.reduce((sum, day) => sum + day[dataKey], 0);
  return (
    <section className="card p-5 sm:p-6 min-w-0">
      <h2 className="text-lg">{title}</h2>
      <p className="mb-5 text-sm text-muted">{total.toLocaleString("en-IN")} in the last {data.length} days</p>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 300 }}>
          <BarChart data={data} barCategoryGap={2} margin={{ left: -20, right: 0, top: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border-secondary)" />
            <XAxis dataKey="date" tickFormatter={shortDay} minTickGap={32} axisLine={false} tickLine={false} tick={TICK} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={TICK} />
            <Tooltip cursor={{ fill: "var(--bg-tertiary)" }} content={<DayTip title={title} />} />
            <Bar dataKey={dataKey} fill="var(--brand-orange)" radius={[4, 4, 0, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
