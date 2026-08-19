"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { cn } from "@/utils/cn";

const GREEN = "#1f6b45";
const GOLD = "#c9892b";
const BLUE = "#2563a8";
const AXIS = "#16321f";
const GRID = "rgba(31,107,69,0.12)";

type Point = { label: string; value: number; secondary?: number };

function ChartTooltip({
  active,
  payload,
  label,
  suffix = "",
}: {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string }>;
  label?: string;
  suffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/70 bg-white/95 px-3 py-2 text-xs shadow-[var(--prakruti-shadow)]">
      <p className="font-semibold text-[var(--foreground)]">{label}</p>
      {payload.map((item) => (
        <p key={item.name} style={{ color: item.color }} className="tabular-nums">
          {item.name}: {typeof item.value === "number" ? item.value.toLocaleString("en-IN") : item.value}
          {suffix}
        </p>
      ))}
    </div>
  );
}

export function PriceAreaChart({
  data,
  height = 260,
  color = GREEN,
  suffix = "/q",
}: {
  data: Point[];
  height?: number;
  color?: string;
  suffix?: string;
}) {
  if (data.length < 2) {
    return <p className="p-4 text-sm text-[var(--prakruti-grey-mid)]">Not enough prints for a chart yet.</p>;
  }
  const last = data[data.length - 1];
  const first = data[0];
  return (
    <div className="w-full">
      <p className="mb-1 text-sm font-bold text-[var(--foreground)]">
        {first.label} ₹{first.value.toLocaleString("en-IN")} → {last.label} ₹{last.value.toLocaleString("en-IN")}
        /q
      </p>
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`fill-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
            width={52}
            tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
          />
          <Tooltip content={<ChartTooltip suffix={suffix} />} />
          <Area
            type="monotone"
            dataKey="value"
            name="Price"
            stroke={color}
            strokeWidth={2.4}
            fill={`url(#fill-${color.replace("#", "")})`}
            dot={{ r: 3, strokeWidth: 0, fill: color }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
    </div>
  );
}

export function DualLineChart({
  data,
  height = 240,
  leftName = "Last",
  rightName = "MSP",
}: {
  data: Array<{ label: string; value: number; secondary?: number }>;
  height?: number;
  leftName?: string;
  rightName?: string;
}) {
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} width={52} />
          <Tooltip content={<ChartTooltip suffix="/q" />} />
          <Line type="monotone" dataKey="value" name={leftName} stroke={GREEN} strokeWidth={2.4} dot={false} />
          {data.some((d) => d.secondary != null) ? (
            <Line
              type="monotone"
              dataKey="secondary"
              name={rightName}
              stroke={GOLD}
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
            />
          ) : null}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeatherTempChart({
  data,
}: {
  data: Array<{ label: string; high: number; low: number; rain: number }>;
}) {
  if (!data.length) return null;
  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} width={36} unit="°" />
          <Tooltip content={<ChartTooltip suffix="°C" />} />
          <Line type="monotone" dataKey="high" name="High" stroke={GOLD} strokeWidth={2.4} />
          <Line type="monotone" dataKey="low" name="Low" stroke={BLUE} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RainBarChart({ data }: { data: Array<{ label: string; rain: number }> }) {
  if (!data.length) return null;
  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} width={28} />
          <Tooltip content={<ChartTooltip suffix="%" />} />
          <Bar dataKey="rain" name="Rain chance" fill={BLUE} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Sparkline({ data, positive }: { data: number[]; positive?: boolean }) {
  if (data.length < 2) return <span className="text-[10px] text-[var(--prakruti-grey-mid)]">—</span>;
  const chart = data.map((value, i) => ({ label: String(i + 1), value }));
  return (
    <div className="h-8 w-24">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chart} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <Area
            type="monotone"
            dataKey="value"
            stroke={positive === false ? "#c1440e" : GREEN}
            fill={positive === false ? "rgba(193,68,14,0.12)" : "rgba(31,107,69,0.12)"}
            strokeWidth={1.6}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ForecastComboChart({
  history,
  forecastPrice,
  lower,
  upper,
}: {
  history: number[];
  forecastPrice: number;
  lower: number;
  upper: number;
}) {
  const hist = history.map((value, i) => ({
    label: i === history.length - 1 ? "Today" : `T-${history.length - 1 - i}`,
    last: value,
    forecast: i === history.length - 1 ? value : undefined,
  }));
  const harvest = {
    label: "Harvest",
    last: undefined as number | undefined,
    forecast: forecastPrice,
    bandLow: lower,
    bandHigh: upper,
  };
  const data = [...hist, harvest];
  return (
    <div className="w-full">
      <p className="mb-1 text-sm font-bold text-[var(--foreground)]">
        Harvest window ₹{lower.toLocaleString("en-IN")}–₹{upper.toLocaleString("en-IN")} · mid ₹{forecastPrice.toLocaleString("en-IN")}
      </p>
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: AXIS, fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
            width={52}
            tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
          />
          <Tooltip content={<ChartTooltip suffix="/q" />} />
          <Line type="monotone" dataKey="last" name="Observed" stroke={GREEN} strokeWidth={2.4} connectNulls={false} />
          <Line
            type="monotone"
            dataKey="forecast"
            name="Harvest forecast"
            stroke={GOLD}
            strokeWidth={2.4}
            strokeDasharray="6 4"
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
    </div>
  );
}

export function BreadthDonut({
  advancing,
  declining,
}: {
  advancing: number;
  declining: number;
}) {
  const data = [
    { name: "Advancing", value: Math.max(advancing, 0) },
    { name: "Declining", value: Math.max(declining, 0) },
  ];
  return (
    <div className="flex items-center gap-4">
      <div className="h-36 w-36">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={38} outerRadius={58} paddingAngle={2}>
              <Cell fill={GREEN} />
              <Cell fill="#c1440e" />
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="text-sm">
        <p className="font-bold text-[var(--foreground)]">Board breadth</p>
        <p className="mt-1 font-semibold text-[var(--prakruti-green)]">{advancing} advancing</p>
        <p className="font-semibold text-[var(--prakruti-red)]">{declining} declining</p>
      </div>
    </div>
  );
}

export function HeatCell({
  label,
  change,
  onClick,
  selected,
}: {
  label: string;
  change: number;
  onClick?: () => void;
  selected?: boolean;
}) {
  const up = change > 0;
  const intensity = Math.min(Math.abs(change) / 4, 1);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("rounded-xl p-3 text-left transition", selected && "ring-2 ring-[var(--prakruti-green)]")}
      style={{
        backgroundColor: up
          ? `rgba(31,107,69,${0.12 + intensity * 0.28})`
          : `rgba(193,68,14,${0.12 + intensity * 0.28})`,
      }}
    >
      <p className="text-xs font-semibold capitalize">{label}</p>
      <p className={cn("text-sm font-bold tabular-nums", up ? "text-[var(--prakruti-green)]" : "text-[var(--prakruti-red)]")}>
        {up ? "+" : ""}
        {change.toFixed(1)}%
      </p>
    </button>
  );
}
