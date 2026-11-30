import { TrendingDown, TrendingUp } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type RegistrationLineChartProps = {
  data: { label: string; count: number }[];
};

const WIDTH = 720;
const HEIGHT = 260;
const PADDING = { top: 28, right: 16, bottom: 30, left: 36 };

type Point = { x: number; y: number; label: string; count: number };

function niceAxisMax(max: number) {
  const candidates = [
    4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 60, 80, 100, 120, 160, 200, 240, 320,
    400, 480, 600, 800, 1000,
  ];

  return candidates.find((candidate) => candidate >= max) ?? candidates[0];
}

function smoothPath(points: Point[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[index - 1] ?? points[index];
    const current = points[index];
    const next = points[index + 1];
    const after = points[index + 2] ?? next;
    const tension = 0.18;

    const controlOneX = current.x + (next.x - previous.x) * tension;
    const controlOneY = current.y + (next.y - previous.y) * tension;
    const controlTwoX = next.x - (after.x - current.x) * tension;
    const controlTwoY = next.y - (after.y - current.y) * tension;

    path += ` C ${controlOneX} ${controlOneY}, ${controlTwoX} ${controlTwoY}, ${next.x} ${next.y}`;
  }

  return path;
}

export function RegistrationLineChart({ data }: RegistrationLineChartProps) {
  const chartWidth = WIDTH - PADDING.left - PADDING.right;
  const chartHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const baseline = PADDING.top + chartHeight;
  const axisMax = niceAxisMax(Math.max(...data.map((item) => item.count), 1));
  const step = data.length > 1 ? chartWidth / (data.length - 1) : 0;

  const points: Point[] = data.map((item, index) => ({
    x:
      data.length === 1
        ? PADDING.left + chartWidth / 2
        : PADDING.left + index * step,
    y: PADDING.top + chartHeight * (1 - item.count / axisMax),
    label: item.label,
    count: item.count,
  }));

  const linePath = smoothPath(points);

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`
      : "";

  const gridLines = Array.from({ length: 5 }, (_, index) => ({
    y: PADDING.top + (chartHeight / 4) * index,
    value: Math.round(axisMax - (axisMax / 4) * index),
  }));

  const total = data.reduce((sum, item) => sum + item.count, 0);
  const latest = data.length > 0 ? data[data.length - 1].count : 0;
  const previous = data.length > 1 ? data[data.length - 2].count : 0;
  const delta = latest - previous;

  return (
    <Card className="h-full [--card-spacing:--spacing(5)]">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-sm font-semibold">
              User registrations
            </CardTitle>
            <CardDescription className="text-xs">
              New accounts created over the last {data.length || 6} months
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-lg leading-none font-semibold tracking-tight tabular-nums">
                {total.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                in period
              </p>
            </div>

            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium",
                delta >= 0
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
              )}
            >
              {delta >= 0 ? (
                <TrendingUp className="size-3" />
              ) : (
                <TrendingDown className="size-3" />
              )}
              {delta >= 0 ? "+" : ""}
              {delta}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {data.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            No registration data yet.
          </p>
        ) : (
          <>
            <div className="flex h-44 gap-3 sm:hidden">
              {data.map((item) => (
                <div
                  key={item.label}
                  className="flex min-w-0 flex-1 flex-col justify-end gap-1.5"
                >
                  <span className="text-center text-[11px] font-semibold text-foreground tabular-nums">
                    {item.count}
                  </span>

                  <div className="relative w-full flex-1 rounded-t-md bg-muted/40">
                    <div
                      className="absolute inset-x-0 bottom-0 rounded-t-md bg-brand"
                      style={{
                        height: `${Math.max((item.count / axisMax) * 100, 2)}%`,
                      }}
                      title={`${item.label}: ${item.count} registrations`}
                    />
                  </div>

                  <span className="truncate text-center text-[10px] text-muted-foreground">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="hidden sm:block">
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              role="img"
              aria-label="Line chart of new user registrations over the last months"
              className="h-auto w-full overflow-visible text-brand"
            >
            <defs>
              <linearGradient id="registration-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>

            {gridLines.map((line) => (
              <g key={line.y}>
                <line
                  x1={PADDING.left}
                  x2={WIDTH - PADDING.right}
                  y1={line.y}
                  y2={line.y}
                  stroke="var(--border)"
                  strokeDasharray="3 5"
                />
                <text
                  x={PADDING.left - 10}
                  y={line.y + 3.5}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--muted-foreground)"
                >
                  {line.value}
                </text>
              </g>
            ))}

            <path d={areaPath} fill="url(#registration-area)" />

            <path
              d={linePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {points.map((point, index) => {
              const isLast = index === points.length - 1;
              const isFirst = index === 0;
              const labelX = isFirst
                ? point.x + 12
                : isLast
                  ? point.x - 12
                  : point.x;

              return (
                <g key={`${point.label}-${index}`}>
                  <text
                    x={point.x}
                    y={HEIGHT - 10}
                    textAnchor="middle"
                    fontSize="12"
                    fill="var(--muted-foreground)"
                  >
                    {point.label}
                  </text>

                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={12}
                    fill="transparent"
                  >
                    <title>{`${point.label}: ${point.count} registrations`}</title>
                  </circle>

                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={isLast ? 5 : 3.5}
                    fill="var(--card)"
                    stroke="currentColor"
                    strokeWidth="2.25"
                  />

                  {isLast ? (
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={10}
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.25"
                      strokeWidth="1.5"
                    />
                  ) : null}

                  <text
                    x={labelX}
                    y={point.y - 16}
                    textAnchor={isFirst ? "start" : isLast ? "end" : "middle"}
                    fontSize="11"
                    fontWeight="600"
                    fill="currentColor"
                  >
                    {point.count}
                  </text>
                </g>
              );
            })}
            </svg>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
