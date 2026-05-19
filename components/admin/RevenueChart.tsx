"use client";

import type { RevenuePoint } from "@/lib/db";
import { formatEUR } from "@/lib/utils";

/**
 * Tiny dependency-free SVG bar chart for daily revenue.
 * Stays simple on purpose — recharts can be added later if needed.
 */
export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const width = 720;
  const height = 200;
  const padding = 24;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const max = Math.max(1, ...data.map((d) => d.revenue_cents));
  const barW = innerW / Math.max(1, data.length);

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-full" role="img">
        {/* axis baseline */}
        <line
          x1={padding}
          x2={width - padding}
          y1={height - padding}
          y2={height - padding}
          stroke="currentColor"
          strokeOpacity="0.15"
        />
        {data.map((d, i) => {
          const h = d.revenue_cents === 0 ? 0 : (d.revenue_cents / max) * innerH;
          const x = padding + i * barW + 4;
          const y = height - padding - h;
          return (
            <g key={d.day}>
              <rect
                x={x}
                y={y}
                width={Math.max(2, barW - 8)}
                height={h}
                rx="3"
                className="fill-amber-500"
              >
                <title>
                  {d.day}: {formatEUR(d.revenue_cents)} ({d.orders} pedidos)
                </title>
              </rect>
              {i % 2 === 0 && (
                <text
                  x={x + (barW - 8) / 2}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize="9"
                  className="fill-zinc-500"
                >
                  {d.day.slice(5)}
                </text>
              )}
            </g>
          );
        })}
        <text x={padding} y={padding - 4} fontSize="10" className="fill-zinc-500">
          max {formatEUR(max)}
        </text>
      </svg>
    </div>
  );
}
