import { useMemo, useState } from "react";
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
import { simulateSir, summarize, toCsv, type SirParams } from "./sir";

const DEFAULTS: SirParams = {
  population: 100000,
  initialInfected: 10,
  beta: 0.35,
  gamma: 0.1,
  days: 160,
};

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  hint?: string;
}

function Slider({ label, value, min, max, step, onChange, hint }: SliderProps) {
  return (
    <label className="field">
      <span>
        {label}: <strong>{value}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function App() {
  const [params, setParams] = useState<SirParams>(DEFAULTS);
  const set = <K extends keyof SirParams>(k: K, v: SirParams[K]) =>
    setParams((p) => ({ ...p, [k]: v }));

  const data = useMemo(() => simulateSir(params), [params]);
  const summary = useMemo(() => summarize(params, data), [params, data]);

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(data)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "sir-simulation.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main>
      <header>
        <h1>SIR Epidemic Simulator</h1>
        <p>
          Susceptible–Infected–Recovered compartmental model. Adjust the parameters and watch the
          epidemic unfold.
        </p>
      </header>

      <section className="layout">
        <aside className="panel">
          <h2>Parameters</h2>
          <Slider
            label="Population"
            value={params.population}
            min={1000}
            max={1000000}
            step={1000}
            onChange={(v) => set("population", v)}
          />
          <Slider
            label="Initial infected"
            value={params.initialInfected}
            min={1}
            max={1000}
            step={1}
            onChange={(v) => set("initialInfected", v)}
          />
          <Slider
            label="Transmission (β)"
            value={params.beta}
            min={0.05}
            max={1.5}
            step={0.01}
            onChange={(v) => set("beta", v)}
            hint="Effective contacts per person per day."
          />
          <Slider
            label="Recovery (γ)"
            value={params.gamma}
            min={0.02}
            max={1}
            step={0.01}
            onChange={(v) => set("gamma", v)}
            hint="1/γ = average infectious period in days."
          />
          <Slider
            label="Duration (days)"
            value={params.days}
            min={30}
            max={730}
            step={10}
            onChange={(v) => set("days", v)}
          />
          <div className="actions">
            <button onClick={() => setParams(DEFAULTS)}>Reset</button>
            <button onClick={exportCsv}>Export CSV</button>
          </div>
        </aside>

        <div className="results">
          <div className="cards">
            <div className="card">
              <span>R₀</span>
              <strong className={summary.r0 > 1 ? "bad" : "good"}>{summary.r0.toFixed(2)}</strong>
              <small>{summary.r0 > 1 ? "Epidemic spreads" : "Epidemic dies out"}</small>
            </div>
            <div className="card">
              <span>Peak infections</span>
              <strong>{fmt(summary.peakInfected)}</strong>
              <small>on day {summary.peakDay}</small>
            </div>
            <div className="card">
              <span>Total infected</span>
              <strong>{fmt(summary.totalInfected)}</strong>
              <small>{(summary.attackRate * 100).toFixed(1)}% of the population</small>
            </div>
          </div>

          <div className="chart">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={data} margin={{ top: 10, right: 20, left: 10, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#94a3b8" label={{ value: "days", position: "insideBottom", offset: -4, fill: "#94a3b8" }} />
                <YAxis stroke="#94a3b8" tickFormatter={(v) => fmt(v as number)} />
                <Tooltip
                  formatter={(v: number) => fmt(v)}
                  labelFormatter={(d) => `Day ${d}`}
                  contentStyle={{ background: "#0f172a", border: "1px solid #334155" }}
                />
                <Legend />
                <ReferenceLine x={summary.peakDay} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: "peak", fill: "#f59e0b" }} />
                <Line type="monotone" dataKey="S" name="Susceptible" stroke="#38bdf8" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="I" name="Infected" stroke="#f43f5e" dot={false} strokeWidth={2} />
                <Line type="monotone" dataKey="R" name="Recovered" stroke="#4ade80" dot={false} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <details className="panel">
            <summary>How does the model work?</summary>
            <p>
              dS/dt = −β·S·I/N &nbsp; | &nbsp; dI/dt = β·S·I/N − γ·I &nbsp; | &nbsp; dR/dt = γ·I
            </p>
            <p>
              The basic reproduction number R₀ = β/γ is the average number of people one infected
              person infects in a fully susceptible population. If R₀ &gt; 1, an epidemic occurs.
              The numerical integration uses 4th-order Runge–Kutta.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}

