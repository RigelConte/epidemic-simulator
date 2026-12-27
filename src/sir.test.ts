import { describe, expect, it } from "vitest";
import { simulateSir, summarize } from "./sir";

const base = { population: 10000, initialInfected: 10, beta: 0.4, gamma: 0.1, days: 200 };

describe("modelo SIR", () => {
  it("conserva a população total", () => {
    for (const d of simulateSir(base)) {
      expect(d.S + d.I + d.R).toBeCloseTo(base.population, 4);
    }
  });

  it("calcula R0 = beta / gamma", () => {
    expect(summarize(base, simulateSir(base)).r0).toBeCloseTo(4);
  });

  it("não gera epidemia quando R0 < 1", () => {
    const p = { ...base, beta: 0.05 };
    const s = summarize(p, simulateSir(p));
    expect(s.attackRate).toBeLessThan(0.01);
  });

  it("infecta a maior parte da população quando R0 é alto", () => {
    expect(summarize(base, simulateSir(base)).attackRate).toBeGreaterThan(0.9);
  });
});

