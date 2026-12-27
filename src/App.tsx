import { useMemo, useState } from "react";
import EpidemicChart from "./components/EpidemicChart";
import ParameterPanel from "./components/ParameterPanel";
import StatCards from "./components/StatCards";
import { DEFAULT_PARAMS, PRESETS } from "./presets";
import { simulateSir, summarize, toCsv, type SirParams } from "./sir";

export default function App() {
  const [params, setParams] = useState<SirParams>(DEFAULT_PARAMS);
  const [baselineParams, setBaselineParams] = useState<SirParams | null>(null);

  const set = <K extends keyof SirParams>(k: K, v: SirParams[K]) =>
    setParams((p) => ({ ...p, [k]: v }));

  const data = useMemo(() => simulateSir(params), [params]);
  const summary = useMemo(() => summarize(params, data), [params, data]);

  const baselineData = useMemo(
    () => (baselineParams ? simulateSir(baselineParams) : null),
    [baselineParams],
  );
  const baselineSummary = useMemo(
    () => (baselineParams && baselineData ? summarize(baselineParams, baselineData) : null),
    [baselineParams, baselineData],
  );

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(data)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "sir-simulation.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Epidemic Simulator</h1>
          <p>
            Susceptible–Infected–Recovered (SIR) model. Pick a preset or tune the parameters and
            watch the epidemic unfold.
          </p>
        </div>
      </header>

      <main className="layout">
        <aside className="sidebar">
          <section className="panel">
            <h2>Presets</h2>
            <div className="presets">
              {PRESETS.map((p) => (
                <button key={p.id} className="preset" onClick={() => setParams(p.params)}>
                  <strong>{p.name}</strong>
                  <small>{p.description}</small>
                </button>
              ))}
            </div>
          </section>

          <ParameterPanel params={params} onChange={set}>
            <div className="actions">
              <button onClick={() => setParams(DEFAULT_PARAMS)}>Reset</button>
              <button onClick={exportCsv}>Export CSV</button>
            </div>
          </ParameterPanel>

          <section className="panel">
            <h2>Compare</h2>
            <p className="muted">
              Pin the current run as a baseline, then change parameters to see the difference.
            </p>
            <div className="actions">
              <button onClick={() => setBaselineParams(params)}>Pin baseline</button>
              <button disabled={!baselineParams} onClick={() => setBaselineParams(null)}>
                Clear
              </button>
            </div>
          </section>
        </aside>

        <div className="results">
          <StatCards summary={summary} baseline={baselineSummary} />
          <EpidemicChart data={data} baseline={baselineData} peakDay={summary.peakDay} />

          <details className="panel">
            <summary>How does the model work?</summary>
            <p className="formula">
              dS/dt = −β·S·I/N &nbsp;|&nbsp; dI/dt = β·S·I/N − γ·I &nbsp;|&nbsp; dR/dt = γ·I
            </p>
            <p>
              The basic reproduction number R₀ = β/γ is the average number of people one infected
              person infects in a fully susceptible population. If R₀ &gt; 1, an epidemic occurs.
              The numerical integration uses 4th-order Runge–Kutta. Presets are illustrative
              approximations, not forecasts.
            </p>
          </details>
        </div>
      </main>
    </div>
  );
}

