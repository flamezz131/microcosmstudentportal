import { useState } from "react";
import { formatDate } from "@/lib/utils";
import type { TrendPoint } from "../types";

const short = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const W = 560;
const H = 190;
const BASE = 158;
const TOP = 24;

/** Tasks due and tasks approved per week, side by side. Hover or focus a week for its figures; a table follows for screen readers. */
export function TrendChart({ points }: { points: TrendPoint[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(4, ...points.flatMap((p) => [p.due, p.approved]));
  const max = top + (top % 2); // even, so the middle line is a whole number
  const slot = (W - 30) / points.length;
  const bar = Math.min(18, slot / 3);
  const y = (v: number) => BASE - (v / max) * (BASE - TOP);
  const column = (x: number, v: number) => {
    const r = Math.min(4, BASE - y(v));
    return `M${x} ${BASE}V${y(v) + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${BASE}z`;
  };
  const p = active === null ? null : points[active];

  return (
    <figure className="max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <ul className="flex gap-4">
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[2px] bg-[var(--chart-2)]" aria-hidden /> Due
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[2px] bg-[var(--chart-1)]" aria-hidden /> Approved
          </li>
        </ul>
        <p aria-live="polite" className="min-h-4 tabular-nums">
          {p && `Week of ${formatDate(p.week)}: ${p.due} due, ${p.approved} approved`}
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" role="img" aria-label="Tasks due and approved in each of the last weeks" onMouseLeave={() => setActive(null)}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1="26" x2={W} y1={y(max * f)} y2={y(max * f)} stroke="var(--color-line)" />
            <text x="20" y={y(max * f) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted)">
              {max * f}
            </text>
          </g>
        ))}
        {points.map((q, i) => {
          const x = 28 + i * slot;
          const left = x + slot / 2 - bar - 1;
          return (
            <g key={q.week} onMouseEnter={() => setActive(i)}>
              <rect x={x} y={TOP - 14} width={slot} height={BASE - TOP + 14} fill={active === i ? "var(--color-frost)" : "transparent"} rx="4" opacity="0.6" />
              {q.due > 0 && <path d={column(left, q.due)} fill="var(--chart-2)" />}
              {q.approved > 0 && <path d={column(left + bar + 2, q.approved)} fill="var(--chart-1)" />}
              {q.due > 0 && (
                <text x={left + bar / 2} y={y(q.due) - 5} textAnchor="middle" fontSize="11" fill="var(--color-ink)">
                  {q.due}
                </text>
              )}
              {q.approved > 0 && (
                <text x={left + bar * 1.5 + 2} y={y(q.approved) - 5} textAnchor="middle" fontSize="11" fill="var(--color-ink)">
                  {q.approved}
                </text>
              )}
              <text x={x + slot / 2} y={BASE + 18} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
                {short(q.week)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="sr-only">
        <table>
          <caption>Tasks due and approved per week</caption>
          <thead>
            <tr>
              <th>Week of</th>
              <th>Due</th>
              <th>Approved</th>
            </tr>
          </thead>
          <tbody>
            {points.map((q) => (
              <tr key={q.week}>
                <td>{formatDate(q.week)}</td>
                <td>{q.due}</td>
                <td>{q.approved}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
