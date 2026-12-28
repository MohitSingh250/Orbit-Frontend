import { useMemo, useRef, useState } from "react";
import useWidth from "../hooks/useWidth";
import { balancePath } from "../utils/coins";
import { shortDate } from "../utils/format";

const HEIGHT = 132;
const TOP = 14;
const SIDE = 9;

/** The balance over time as steps, with a planet where it is now. The mouse picks an entry and the line under it says what it was. */
export default function CoinPath({ balance, history, now }) {
  const box = useRef(null);
  const width = useWidth(box);
  const [near, setNear] = useState(null);
  const { points, start } = useMemo(() => balancePath(balance, history), [balance, history]);

  const first = points[0].at;
  const most = Math.max(start, ...points.map((p) => p.balance)) || 1;
  const x = (at) => SIDE + ((width - 2 * SIDE) * (at - first)) / Math.max(1, now - first);
  const y = (value) => HEIGHT - 2 - (HEIGHT - TOP - 2) * (value / most);
  const steps = points.map((p) => `H${x(p.at).toFixed(1)}V${y(p.balance).toFixed(1)}`).join("");
  const line = `M${SIDE} ${y(start).toFixed(1)}${steps}H${width - SIDE}`;
  const point = points[near];

  const pick = (e) => {
    const at = e.clientX - box.current.getBoundingClientRect().left;
    setNear(points.reduce((best, p, i) => (Math.abs(x(p.at) - at) <= Math.abs(x(points[best].at) - at) ? i : best), 0));
  };

  return (
    <div>
      <div ref={box} onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setNear(null)} style={{ height: HEIGHT }}>
        {width > 0 && (
          <svg width={width} height={HEIGHT} fill="none" role="img" aria-label={`Your balance since ${shortDate(first)}, from ${start} to ${balance} coins`}>
            <path d={`${line}V${HEIGHT}H${SIDE}Z`} fill="var(--color-medium)" opacity="0.1" className="animate-fade" />
            <path d={line} pathLength="1" stroke="var(--color-medium)" strokeWidth="2" strokeLinejoin="round" className="coin-path" />
            {point && <path d={`M${x(point.at)} ${TOP - 8}V${HEIGHT}`} stroke="var(--text-tertiary)" strokeDasharray="3 4" />}
            <circle cx={point ? x(point.at) : width - SIDE} cy={y(point ? point.balance : balance)} r="5.5" fill="var(--color-medium)" stroke="var(--bg-secondary)" strokeWidth="3" />
          </svg>
        )}
      </div>
      <p className="mt-2 pt-2.5 border-t border-line text-[13px] text-muted truncate">
        {point ? <><b className="font-semibold text-ink">{point.tx.type === "earn" ? "+" : "−"}{point.tx.amount.toLocaleString("en-IN")}</b> {point.tx.description}, {shortDate(point.at)}</> : `Since ${shortDate(first)}`}
      </p>
    </div>
  );
}
