import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { amount } from "../../utils/admin";

const TICK = { fill: "var(--text-tertiary)", fontSize: 12 };
const COLORS = ["var(--brand-orange)", "color-mix(in srgb, var(--text-tertiary) 62%, var(--bg-secondary))"];

/** "2026-12-31" or "2026-12" as "31 Dec" or "Dec 2026". */
const dayOf = (date) => (date.length === 7 ? new Date(`${date}-01T00:00:00`).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" }));
const tickOf = (date) => (date.length === 7 ? new Date(`${date}-01T00:00:00`).toLocaleDateString("en-IN", { month: "short" }) : dayOf(date));
const short = (value) => (value >= 100000 ? `${value / 100000} L` : value >= 1000 ? `${value / 1000}k` : value);

function Tip({ active, payload, label, series, format }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="menu px-3 py-2 text-[13px] text-muted">
      {series.map(([key, name]) => <div key={key}><b className="text-ink">{format(payload[0].payload[key])}</b> {name.toLowerCase()}</div>)}
      <div>{dayOf(label)}</div>
    </div>
  );
}

/**
 * Columns over the days or months of `data`. `series` holds [key, name], one or two of them; two stand beside each other and are named above.
 * `tone(index)` gives a single column its own colour, and `legend` holds [colour, name] for them. `bare` leaves the card and the heading away.
 * The same numbers follow as a table for screen readers.
 */
export default function ActivityChart({ title, note, data, dateKey = "date", series, format = amount, tone, legend = series.length > 1 ? series.map(([, name], i) => [COLORS[i], name]) : null, bare = false, height = "h-52", className = "" }) {
  const names = legend && <p className="flex flex-wrap gap-x-4 text-[13.5px] text-faint">{legend.map(([color, name]) => <span key={name} className="inline-flex items-center gap-1.5"><i aria-hidden="true" className="w-2.5 h-2.5 rounded-[3px]" style={{ backgroundColor: color }} /> {name}</span>)}</p>;
  return (
    <section aria-label={title} className={`${bare ? "adm-bare" : "adm-card"} ${className}`}>
      {bare ? <div className="mb-3 flex justify-end">{names}</div> : <header><h2>{title}</h2>{names || (note && <p>{note}</p>)}</header>}
      <div className={height} aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 600, height: 208 }}>
          <BarChart data={data} barCategoryGap={series.length > 1 ? "22%" : 2} barGap={1} margin={{ left: -18, right: 0, top: 4, bottom: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--border-secondary)" />
            <XAxis dataKey={dateKey} tickFormatter={tickOf} interval="equidistantPreserveStart" minTickGap={data.length > 12 ? 28 : 6} axisLine={false} tickLine={false} tick={TICK} />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={TICK} tickFormatter={short} />
            <Tooltip cursor={{ fill: "var(--bg-tertiary)" }} content={<Tip series={series} format={format} />} />
            {series.map(([key], i) => <Bar key={key} dataKey={key} fill={COLORS[i]} radius={[4, 4, 0, 0]} maxBarSize={data.length > 12 ? 20 : 34} animationDuration={450}>{tone && data.map((row, at) => <Cell key={row[dateKey]} fill={tone(at)} />)}</Bar>)}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead><tr><th>Date</th>{series.map(([key, name]) => <th key={key}>{name}</th>)}</tr></thead>
        <tbody>{data.map((row) => <tr key={row[dateKey]}><td>{dayOf(row[dateKey])}</td>{series.map(([key]) => <td key={key}>{format(row[key])}</td>)}</tr>)}</tbody>
      </table>
    </section>
  );
}
