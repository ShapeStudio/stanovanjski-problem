// Shared chart styling so every chart on the site matches the theme tokens in globals.css.
export const CHART = {
  accent: "hsl(var(--chart-1))",
  ink: "hsl(var(--chart-2))",
  amber: "hsl(var(--chart-3))",
  grey: "hsl(var(--chart-4))",
  light: "hsl(var(--chart-5))",
  grid: "hsl(var(--border))",
  axis: "hsl(var(--muted-foreground))",
} as const;

/** Ordered series palette for charts with several lines or bars. */
export const CHART_SERIES = [CHART.accent, CHART.ink, CHART.amber, CHART.grey, CHART.light];

export const tooltipStyle = {
  contentStyle: {
    borderRadius: 12,
    border: "1px solid hsl(var(--border))",
    boxShadow: "0 8px 24px rgba(16, 24, 32, 0.08)",
    fontSize: 13,
    padding: "8px 12px",
  },
  labelStyle: { fontWeight: 600, marginBottom: 2 },
  cursor: { stroke: "hsl(var(--border))" },
} as const;

export const axisTick = { fontSize: 12, fill: "hsl(var(--muted-foreground))" } as const;
