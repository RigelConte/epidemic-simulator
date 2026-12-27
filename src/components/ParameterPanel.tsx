import type { ReactNode } from "react";
import type { SirParams } from "../sir";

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
      <span className="field-label">
        {label}
        <strong>{value.toLocaleString("en-US")}</strong>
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

interface Props {
  children?: ReactNode;
  params: SirParams;
  onChange: <K extends keyof SirParams>(key: K, value: SirParams[K]) => void;
}

export default function ParameterPanel({ params, onChange, children }: Props) {
  return (
    <section className="panel">
      <h2>Parameters</h2>
      <Slider
        label="Population"
        value={params.population}
        min={1000}
        max={1000000}
        step={1000}
        onChange={(v) => onChange("population", v)}
      />
      <Slider
        label="Initial infected"
        value={params.initialInfected}
        min={1}
        max={1000}
        step={1}
        onChange={(v) => onChange("initialInfected", v)}
      />
      <Slider
        label="Transmission (β)"
        value={params.beta}
        min={0.05}
        max={1.5}
        step={0.01}
        onChange={(v) => onChange("beta", v)}
        hint="Effective contacts per person per day."
      />
      <Slider
        label="Recovery (γ)"
        value={params.gamma}
        min={0.02}
        max={1}
        step={0.01}
        onChange={(v) => onChange("gamma", v)}
        hint="1/γ = average infectious period in days."
      />
      <Slider
        label="Duration (days)"
        value={params.days}
        min={30}
        max={730}
        step={10}
        onChange={(v) => onChange("days", v)}
      />
      {children}
    </section>
  );
}



