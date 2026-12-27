export interface SirParams {
  population: number;
  initialInfected: number;
  /** Taxa de contato efetivo (beta) por dia */
  beta: number;
  /** Taxa de recuperação (gamma) por dia */
  gamma: number;
  days: number;
}

export interface SirPoint {
  day: number;
  S: number;
  I: number;
  R: number;
}

export interface SirSummary {
  r0: number;
  peakDay: number;
  peakInfected: number;
  totalInfected: number;
  attackRate: number;
}

type State = [number, number, number];

function derivatives([S, I]: State, N: number, beta: number, gamma: number): State {
  const infections = (beta * S * I) / N;
  const recoveries = gamma * I;
  return [-infections, infections - recoveries, recoveries];
}

/** Integra o modelo SIR com Runge-Kutta de 4ª ordem (passo = 1/steps dia). */
export function simulateSir(p: SirParams, stepsPerDay = 10): SirPoint[] {
  const N = p.population;
  const h = 1 / stepsPerDay;
  let y: State = [N - p.initialInfected, p.initialInfected, 0];
  const out: SirPoint[] = [{ day: 0, S: y[0], I: y[1], R: y[2] }];

  const add = (a: State, b: State, k: number): State => [
    a[0] + b[0] * k,
    a[1] + b[1] * k,
    a[2] + b[2] * k,
  ];

  for (let day = 1; day <= p.days; day++) {
    for (let s = 0; s < stepsPerDay; s++) {
      const k1 = derivatives(y, N, p.beta, p.gamma);
      const k2 = derivatives(add(y, k1, h / 2), N, p.beta, p.gamma);
      const k3 = derivatives(add(y, k2, h / 2), N, p.beta, p.gamma);
      const k4 = derivatives(add(y, k3, h), N, p.beta, p.gamma);
      y = [
        y[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
        y[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
        y[2] + (h / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]),
      ];
    }
    out.push({ day, S: y[0], I: y[1], R: y[2] });
  }
  return out;
}

export function summarize(p: SirParams, data: SirPoint[]): SirSummary {
  let peak = data[0];
  for (const d of data) if (d.I > peak.I) peak = d;
  const last = data[data.length - 1];
  const totalInfected = p.population - last.S;
  return {
    r0: p.beta / p.gamma,
    peakDay: peak.day,
    peakInfected: peak.I,
    totalInfected,
    attackRate: totalInfected / p.population,
  };
}

export function toCsv(data: SirPoint[]): string {
  const rows = data.map((d) => [d.day, d.S, d.I, d.R].map((v) => v.toFixed(2)).join(","));
  return ["dia,suscetiveis,infectados,recuperados", ...rows].join("\n");
}

