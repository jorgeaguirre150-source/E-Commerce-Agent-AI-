import { formatEUR } from "@/lib/utils";

/**
 * Dependency-free SVG sparkline + bars for daily revenue.
 * Each bar is an integer eurocent value; labels are short ISO dates (YYYY-MM-DD).
 */
export function Sparkline({
  points,
  labels,
}: {
  points: number[];
  labels: string[];
}) {
  const width = 720;
  const height = 200;
  const padding = 24;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;

  const max = Math.max(1, ...points);
  const barW = innerW / Math.max(1, points.length);

  // Build the smoothed line on top of the bars.
  const linePath = points
    .map((v, i) => {
      const x = padding + i * barW + barW / 2;
      const y = height - padding - (v / max) * innerH;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-full" role="img">
        <line
          x1={padding}
          x2={width - padding}
          y1={height - padding}
          y2={height - padding}
          stroke="currentColor"
          strokeOpacity="0.15"
        />
        {points.map((v, i) => {
          const h = v === 0 ? 0 : (v / max) * innerH;
          const x = padding + i * barW + 4;
          const y = height - padding - h;
          return (
            <g key={labels[i] ?? i}>
              <rect
                x={x}
                y={y}
                width={Math.max(2, barW - 8)}
                height={h}
                rx="3"
                className="fill-amber-200 dark:fill-amber-900"
              >
                <title>
                  {labels[i]}: {formatEUR(v)}
                </title>
              </rect>
              {i % 2 === 0 && labels[i] && (
                <text
                  x={x + (barW - 8) / 2}
                  y={height - 6}
                  textAnchor="middle"
                  fontSize="9"
                  className="fill-zinc-500"
                >
                  {labels[i].slice(5)}
                </text>
              )}
            </g>
          );
        })}
        {points.some((v) => v > 0) && (
          <path d={linePath} fill="none" stroke="#d97706" strokeWidth="2" />
        )}
        <text x={padding} y={padding - 4} fontSize="10" className="fill-zinc-500">
          máx {formatEUR(max)}
        </text>
      </svg>
    </div>
  );
}
