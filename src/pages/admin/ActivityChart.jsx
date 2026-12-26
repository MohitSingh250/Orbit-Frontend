import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const shortDay = (date) => new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" });

/** One measure per day. Each measure gets its own chart, because their scales differ. */
export default function ActivityChart({ title, data, dataKey }) {
  const total = data.reduce((sum, day) => sum + day[dataKey], 0);
  return (
    <section className="bg-[#282828] border border-[#3E3E3E] rounded-2xl p-6 min-w-0">
      <h2 className="text-white font-bold">{title}</h2>
      <p className="text-sm text-[#8A8A8A] mb-4">{total.toLocaleString()} in the last {data.length} days</p>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 300 }}>
          <BarChart data={data} barCategoryGap={2} margin={{ left: -20, right: 0, top: 4, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#3E3E3E" />
            <XAxis dataKey="date" tickFormatter={shortDay} minTickGap={32} axisLine={false} tickLine={false} tick={{ fill: "#A8A8A8", fontSize: 11 }} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#A8A8A8", fontSize: 11 }} />
            <Tooltip
              cursor={{ fill: "#3E3E3E", opacity: 0.5 }}
              labelFormatter={shortDay}
              formatter={(value) => [value.toLocaleString(), title]}
              contentStyle={{ backgroundColor: "#1A1A1A", borderColor: "#3E3E3E", borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: "#FFFFFF" }}
              itemStyle={{ color: "#DAE0DE" }}
            />
            <Bar dataKey={dataKey} fill="#FFA217" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
