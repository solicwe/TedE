import React from "react";
import { formatGpa } from "../../lib/grades.js";

// Line chart of GPA per term, 0 to 4, so a student can see whether grades go up or down.
export default function TermChart({ terms }) {
  if (!terms.length) return null;
  const W = 560, H = 220, L = 44, R = 36, T = 22, B = 40;
  const x = (i) => (terms.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (terms.length - 1));
  const y = (g) => T + ((4 - g) * (H - T - B)) / 4;
  const pts = terms.map((t, i) => `${x(i)},${y(t.gpa)}`).join(" ");
  const label = terms.map((t) => `${t.year}/${t.sem} ${formatGpa(t.gpa)}`).join(", ");

  return (
    <figure className="term-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`GPA รายเทอม: ${label}`}>
        {[0, 1, 2, 3, 4].map((g) => (
          <g key={g}>
            <line x1={L} x2={W - R} y1={y(g)} y2={y(g)} className="term-chart-grid" />
            <text x={L - 10} y={y(g) + 4} textAnchor="end" className="term-chart-axis">{g}</text>
          </g>
        ))}
        <polyline points={pts} className="term-chart-line" />
        {terms.map((t, i) => (
          <g key={`${t.year}_${t.sem}`}>
            <circle cx={x(i)} cy={y(t.gpa)} r="5" className="term-chart-dot" />
            <text x={x(i)} y={y(t.gpa) - 12} textAnchor="middle" className="term-chart-value">{formatGpa(t.gpa)}</text>
            <text x={x(i)} y={H - 14} textAnchor="middle" className="term-chart-axis">{`${t.year}/${t.sem}`}</text>
          </g>
        ))}
      </svg>
      <figcaption>GPA รายเทอม (ปีการศึกษา/เทอม)</figcaption>
    </figure>
  );
}
