import type { SirParams } from "./sir";

export interface Preset {
  id: string;
  name: string;
  description: string;
  params: SirParams;
}

export const DEFAULT_PARAMS: SirParams = {
  population: 100000,
  initialInfected: 10,
  beta: 0.35,
  gamma: 0.1,
  days: 160,
};

/** Illustrative presets only; values are rough textbook approximations, not forecasts. */
export const PRESETS: Preset[] = [
  {
    id: "flu",
    name: "Seasonal flu",
    description: "R₀ ≈ 1.3, ~4 day infectious period",
    params: { population: 100000, initialInfected: 10, beta: 0.33, gamma: 0.25, days: 200 },
  },
  {
    id: "covid",
    name: "COVID-19 (early)",
    description: "R₀ ≈ 2.5, ~7 day infectious period",
    params: { population: 100000, initialInfected: 10, beta: 0.36, gamma: 0.14, days: 250 },
  },
  {
    id: "measles",
    name: "Measles",
    description: "R₀ ≈ 12, ~8 day infectious period",
    params: { population: 100000, initialInfected: 10, beta: 1.5, gamma: 0.125, days: 120 },
  },
];

