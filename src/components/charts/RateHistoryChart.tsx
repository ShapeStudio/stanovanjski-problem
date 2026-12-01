"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART, axisTick, tooltipStyle } from "@/lib/chart";
import { pct, period } from "@/lib/format";

export interface RateLine {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
}

interface Props {
  data: Array<Record<string, number | string>>;
  lines: RateLine[];
  height?: number;
}

/** Monthly interest-rate lines over time. */
export default function RateHistoryChart({ data, lines, height = 320 }: Props) {
  // One tick per year (January), so years never repeat on the axis.
  const yearTicks = data.map((d) => String(d.period)).filter((p) => p.endsWith("-01"));
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 8, top: 4 }}>
          <CartesianGrid stroke={CHART.grid} vertical={false} />
          <XAxis
            dataKey="period"
            ticks={yearTicks}
            tickLine={false}
            axisLine={{ stroke: CHART.grid }}
            tick={axisTick}
            minTickGap={48}
            tickFormatter={(p: string) => p.slice(0, 4)}
          />
          <YAxis
            width={48}
            tickLine={false}
            axisLine={false}
            tick={axisTick}
            tickFormatter={(v: number) => `${v.toLocaleString("sl-SI")} %`}
          />
          <Tooltip
            {...tooltipStyle}
            formatter={(v: number, name: string) => [pct(v), name]}
            labelFormatter={(p: string) => period(p, true)}
          />
          <Legend iconType="plainline" wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
          {lines.map((l) => (
            <Line
              key={l.key}
              isAnimationActive={false}
              type="monotone"
              dataKey={l.key}
              name={l.label}
              stroke={l.color}
              strokeWidth={2.25}
              strokeDasharray={l.dashed ? "5 4" : undefined}
              dot={false}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
