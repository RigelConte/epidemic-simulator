import type { SirSummary } from "../sir";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

interface Props {
  summary: SirSummary;
  baseline?: SirSummary | null;
}

function delta(current: number, base: number | undefined, suffix = "") {
  if (base === undefined) return null;
  const diff = current - base;
  if (Math.abs(diff) < 0.005) return <small className="delta">same as baseline</small>;
  const sign = diff > 0 ? "+" : "−";
  return (
    <small className="delta">
      {sign}
      {Math.abs(diff).toLocaleString("en-US", { maximumFractionDigits: 2 })}
      {suffix} vs. baseline
    </small>
  );
}

export default function StatCards({ summary, baseline }: Props) {
  return (
    <div className="cards">
      <div className="card">
        <span>Basic reproduction number (R₀)</span>
        <strong className={summary.r0 > 1 ? "bad" : "good"}>{summary.r0.toFixed(2)}</strong>
        <small>{summary.r0 > 1 ? "Epidemic spreads" : "Epidemic dies out"}</small>
        {delta(summary.r0, baseline?.r0)}
      </div>
      <div className="card">
        <span>Peak infections</span>
        <strong>{fmt(summary.peakInfected)}</strong>
        <small>on day {summary.peakDay}</small>
        {delta(summary.peakInfected, baseline?.peakInfected)}
      </div>
      <div className="card">
        <span>Total infected</span>
        <strong>{fmt(summary.totalInfected)}</strong>
        <small>{(summary.attackRate * 100).toFixed(1)}% of the population</small>
        {delta(summary.attackRate * 100, baseline ? baseline.attackRate * 100 : undefined, " pp")}
      </div>
    </div>
  );
}

