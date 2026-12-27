import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SirPoint } from "../sir";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

interface Props {
  data: SirPoint[];
  baseline?: SirPoint[] | null;
  peakDay: number;
}

export default function EpidemicChart({ data, baseline, peakDay }: Props) {
  const merged = data.map((d) => {
    const b = baseline?.find((p) => p.day === d.day);
    return { ...d, baselineI: b?.I };
  });

  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={420}>
        <LineChart data={merged} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis
            dataKey="day"
            stroke="#94a3b8"
            label={{ value: "days", position: "insideBottom", offset: -4, fill: "#94a3b8" }}
          />
          <YAxis stroke="#94a3b8" tickFormatter={(v) => fmt(v as number)} />
          <Tooltip
            formatter={(v: number) => fmt(v)}
            labelFormatter={(d) => `Day ${d}`}
            contentStyle={{ background: "#0f172a", border: "1px solid #334155" }}
          />
          <Legend />
          <ReferenceLine
            x={peakDay}
            stroke="#f59e0b"
            strokeDasharray="4 4"
            label={{ value: "peak", fill: "#f59e0b" }}
          />
          <Line type="monotone" dataKey="S" name="Susceptible" stroke="#38bdf8" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="I" name="Infected" stroke="#f43f5e" dot={false} strokeWidth={2} />
          <Line type="monotone" dataKey="R" name="Recovered" stroke="#4ade80" dot={false} strokeWidth={2} />
          {baseline && (
            <Line
              type="monotone"
              dataKey="baselineI"
              name="Infected (baseline)"
              stroke="#f43f5e"
              strokeDasharray="6 4"
              strokeOpacity={0.6}
              dot={false}
              strokeWidth={2}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

