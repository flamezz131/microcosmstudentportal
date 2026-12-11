import { motion } from "motion/react";
import { easeOut } from "@/lib/motion";
import type { WeeklyChartPoint } from "../types";

/** Simple bar chart of hours worked per week. Has a text table for screen readers. */
export function WeeklyChart({ points }: { points: WeeklyChartPoint[] }) {
  const max = Math.max(4, ...points.map((p) => p.hours));
  const total = points.reduce((s, p) => s + p.hours, 0);
  return (
    <figure>
      <svg
        viewBox="0 0 300 140"
        className="w-full"
        role="img"
        aria-label={`Hours worked in the last ${points.length} weeks: ${total} in total`}
      >
        {[0, 0.5, 1].map((f) => (
          <line
            key={f}
            x1="24"
            x2="296"
            y1={110 - f * 90}
            y2={110 - f * 90}
            stroke="var(--color-line)"
            strokeWidth="1"
          />
        ))}
        <text x="0" y="114" fontSize="9" fill="var(--color-muted)">
          0
        </text>
        <text x="0" y="24" fontSize="9" fill="var(--color-muted)">
          {max}h
        </text>
        {points.map((p, i) => {
          const w = 28;
          const gap = (272 - points.length * w) / points.length;
          const x = 28 + i * (w + gap) + gap / 2;
          const h = (p.hours / max) * 90;
          return (
            <g key={p.label}>
              <motion.rect
                x={x}
                width={w}
                rx="4"
                fill="var(--color-gold)"
                initial={{ y: 110, height: 0 }}
                animate={{ y: 110 - h, height: h }}
                transition={{ duration: 0.7, ease: easeOut, delay: i * 0.06 }}
              />
              {p.hours > 0 && (
                <text
                  x={x + w / 2}
                  y={104 - h}
                  textAnchor="middle"
                  fontSize="9"
                  fill="var(--color-ink)"
                >
                  {p.hours}
                </text>
              )}
              <text
                x={x + w / 2}
                y="126"
                textAnchor="middle"
                fontSize="8.5"
                fill="var(--color-muted)"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">
        <table>
          <caption>Hours and finished tasks per week</caption>
          <thead>
            <tr>
              <th>Week of</th>
              <th>Hours</th>
              <th>Tasks finished</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.label}>
                <td>{p.label}</td>
                <td>{p.hours}</td>
                <td>{p.tasksDone}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}
